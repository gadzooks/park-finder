// @ts-check
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { day, clock, readPhoto, findPark, trips, hikes, plan, readAll } from '../public/photos.js';
import { points } from '../public/line.js';
import { parkId } from '../scripts/bounds.js';
import { jpeg } from './jpeg.js';

const read = (/** @type {string} */ f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
/** @type {import('../public/photos.js').Bounds} */
const bounds = JSON.parse(read('public/bounds.json'));

test('day keeps the camera’s own date and skips unset clocks', () => {
  assert.equal(day('2019:07:12 14:03:11'), '2019-07-12');
  assert.equal(day('2019-07-12T14:03:11'), '2019-07-12');
  assert.equal(day('0000:00:00 00:00:00'), null);
  assert.equal(day('2019:00:00 00:00:00'), null);
  assert.equal(day(''), null);
  assert.equal(day(undefined), null);
});

test('readPhoto reads the date and place from a JPEG', async () => {
  const p = await readPhoto(jpeg({ taken: '2019:07:12 14:03:11', lat: 44.4605, lon: -110.8281 }));
  assert.equal(p.taken, '2019-07-12');
  assert.ok(Math.abs((p.lat ?? 0) - 44.4605) < 1e-4 && Math.abs((p.lon ?? 0) + 110.8281) < 1e-4, `got ${p.lat}, ${p.lon}`);
});

test('readPhoto handles the southern and eastern hemispheres', async () => {
  const p = await readPhoto(jpeg({ taken: '2024:01:02 08:00:00', lat: -14.25, lon: 170.68 }));
  assert.ok(Math.abs((p.lat ?? 0) + 14.25) < 1e-4 && Math.abs((p.lon ?? 0) - 170.68) < 1e-4, `got ${p.lat}, ${p.lon}`);
});

test('readPhoto copes with photos that have no place, or aren’t photos', async () => {
  assert.deepEqual(await readPhoto(jpeg({ taken: '2019:07:12 14:03:11' })), { taken: '2019-07-12', at: 843, lat: null, lon: null });
  assert.deepEqual(await readPhoto(new Uint8Array([1, 2, 3, 4])), { taken: null, at: null, lat: null, lon: null });
});

test('the vendored exifr is the installed version', () => {
  assert.equal(read('public/vendor/exifr.js'), read('node_modules/exifr/dist/lite.esm.mjs'), 'Run: npm run vendor');
});

test('the vendored Leaflet is the installed version', () => {
  for (const f of ['leaflet.js', 'leaflet.css']) assert.equal(read('public/vendor/' + f), read('node_modules/leaflet/dist/' + f), 'Run: npm run vendor');
});

test('every park has an outline', () => {
  const list = read('public/app.js').match(/const PARKS=`([^`]+)`/)?.[1] ?? '';
  const ids = list.split('\n').map(l => l.split('|')[0]).filter(n => n !== 'Cahokia Mounds').map(parkId);
  assert.ok(ids.length >= 63, `only found ${ids.length} parks in app.js`);
  for (const id of ids) {
    assert.ok(bounds[id]?.length, `${id} has no outline`);
    for (const r of bounds[id]) assert.ok(r.length >= 8 && r.length % 2 === 0, `${id} has a broken ring`);
  }
});

test('findPark finds famous places', () => {
  const places = [
    ['Old Faithful', 44.4605, -110.8281, 'yellowstone'],
    ['Half Dome', 37.7459, -119.5332, 'yosemite'],
    ['General Sherman tree', 36.5816, -118.7513, 'sequoia'],
    ['General Grant tree', 36.7466, -118.9725, 'kings-canyon'],
    ['Delicate Arch', 38.7436, -109.4993, 'arches'],
    ['Mesa Arch', 38.3893, -109.8681, 'canyonlands'],
    ['Gateway Arch', 38.6247, -90.1848, 'gateway-arch'],
    ['Kīlauea caldera', 19.4069, -155.2834, 'hawaii-volcanoes'],
    ['Wonder Lake', 63.4590, -150.8700, 'denali'],
    ['Flamingo', 25.1414, -80.9245, 'everglades'],
    ['Angels Landing', 37.2692, -112.9469, 'zion'],
  ];
  for (const [name, lat, lon, id] of places) assert.equal(findPark(+lat, +lon, bounds), id, String(name));
});

test('findPark finds nothing away from parks', () => {
  assert.equal(findPark(40.758, -73.9855, bounds), null, 'Times Square');
  assert.equal(findPark(40.7608, -111.891, bounds), null, 'Salt Lake City');
  assert.equal(findPark(0, -140, bounds), null, 'the Pacific');
});

test('findPark counts photos just outside the edge, and not holes', () => {
  // A 10 km-ish square at the equator, with a hole in the middle
  const square = [0, 0, 100, 0, 100, 100, 0, 100], hole = [40, 40, 60, 40, 60, 60, 40, 60];
  const b = { test: [square, hole] };
  assert.equal(findPark(0.02, 0.02, b), 'test', 'inside');
  assert.equal(findPark(0.05, 0.05, b), null, 'in the hole');
  assert.equal(findPark(0.05, 0.104, b), 'test', 'about 450 m outside');
  assert.equal(findPark(0.05, 0.13, b), null, 'about 3 km outside');
});

test('trips join nearby days in one park and split long gaps', () => {
  const shots = [
    { park: 'zion', taken: '2024-03-16' },
    { park: 'zion', taken: '2024-03-14' },
    { park: 'bryce-canyon', taken: '2024-03-15' },
    { park: 'zion', taken: '2024-03-14' },
    { park: 'zion', taken: '2024-03-19' }, // two days with no photos: same trip
    { park: 'zion', taken: '2024-03-23' }, // three days: a new trip
  ];
  assert.deepEqual(trips(shots), [
    { park: 'zion', from: '2024-03-14', to: '2024-03-19', photos: 4, pts: [] },
    { park: 'bryce-canyon', from: '2024-03-15', to: '2024-03-15', photos: 1, pts: [] },
    { park: 'zion', from: '2024-03-23', to: '2024-03-23', photos: 1, pts: [] },
  ]);
  assert.deepEqual(trips([]), []);
});

test('plan spots trips already logged, and replaces rough dates', () => {
  const t = (/** @type {string} */ park, /** @type {string} */ from, to = from) => ({ park, from, to, photos: 1, pts: [] });
  const visits = ['zion/2024-03-17', 'yosemite/2019', 'yosemite/2019~2', 'olympic/2010s', 'acadia/unsure', 'glacier/2023-08-10'];
  const out = plan([
    t('zion', '2024-03-14', '2024-03-15'), // logged two days later
    t('yosemite', '2019-05-01'), t('yosemite', '2019-09-01'), t('yosemite', '2019-12-01'),
    t('olympic', '2015-07-04'),
    t('acadia', '2001-10-10'),
    t('glacier', '2023-07-01'), // logged, but on another trip
    t('arches', '2022-04-01'),
  ], visits);
  assert.deepEqual(out.map(p => [p.park, p.state, p.old ?? p.at]), [
    ['zion', 'logged', '2024-03-17'],
    ['yosemite', 'replace', '2019'],
    ['yosemite', 'replace', '2019~2'],
    ['yosemite', 'new', undefined],
    ['olympic', 'replace', '2010s'],
    ['acadia', 'replace', 'unsure'],
    ['glacier', 'new', undefined],
    ['arches', 'new', undefined],
  ]);
});

test('plan doesn’t mix up parks whose ids start the same way', () => {
  const [p] = plan([{ park: 'glacier', from: '2020-06-01', to: '2020-06-01', photos: 1, pts: [] }], ['glacier-bay/2020']);
  assert.equal(p.state, 'new');
});

test('readAll sorts photos into parks, outside and missing details', async () => {
  /** @type {import('../public/photos.js').Photo[]} */
  const photos = [
    { taken: '2024-03-14', at: 600, lat: 37.2692, lon: -112.9469 }, // Zion
    { taken: '2024-03-15', at: 540, lat: 37.2592, lon: -112.9507 },
    { taken: '2024-03-15', at: 1200, lat: 40.758, lon: -73.9855 }, // New York
    { taken: null, at: null, lat: 37.2692, lon: -112.9469 }, // Zion, no date
    { taken: '2024-03-15', at: 700, lat: null, lon: null },
    { taken: null, at: null, lat: null, lon: null },
  ];
  const files = photos.map(() => new Blob());
  /** @type {number[]} */
  const seen = [];
  const found = await readAll(files, bounds, n => seen.push(n), async f => photos[files.indexOf(f)]);
  assert.deepEqual(found, {
    trips: [{ park: 'zion', from: '2024-03-14', to: '2024-03-15', photos: 2, pts: [372692, -1129469, 600, 372592, -1129507, 1980] }],
    hikes: [{ park: 'other', from: '2024-03-15', to: '2024-03-15', photos: 1, pts: [407580, -739855, 1200] }],
    photos: 6, inParks: 2, outside: 1, noPlace: 2, noDate: 1,
  });
  assert.deepEqual(seen, [1, 2, 3, 4, 5, 6]);
});

test('clock reads the time of day', () => {
  assert.equal(clock('2019:07:12 14:03:11'), 14 * 60 + 3);
  assert.equal(clock('2019-07-12T00:00:00'), 0);
  assert.equal(clock('0000:00:00 00:00:00'), null);
  assert.equal(clock('2019:07:12'), null);
  assert.equal(clock(undefined), null);
});

test('readPhoto reads the time of day', async () => {
  assert.equal((await readPhoto(jpeg({ taken: '2024:05:12 09:10:00', lat: 37.27, lon: -112.95 }))).at, 550);
});

test('a trip’s route is in time order, across days, and leaves out photos with no place', () => {
  const zion = (/** @type {string} */ taken, /** @type {number} */ at, lat = 37.26, lon = -112.95) => ({ park: 'zion', taken, at, lat, lon });
  const [t] = trips([zion('2024-03-15', 600, 37.27), zion('2024-03-14', 900), zion('2024-03-14', 480, 37.25), { park: 'zion', taken: '2024-03-14' }]);
  assert.equal(t.photos, 4);
  assert.deepEqual(points(t.pts).map(p => [p.lat, p.at]), [[37.25, 480], [37.26, 900], [37.27, 1440 + 600]]);
});

test('hikes outside parks split on long gaps in time or distance', () => {
  const at = (/** @type {string} */ taken, /** @type {number} */ lat, /** @type {number} */ lon) => ({ park: 'other', taken, at: 600, lat, lon });
  const out = hikes([
    at('2024-06-01', 47.5, -121.7), at('2024-06-02', 47.55, -121.75), // two days, nearby: one hike
    at('2024-06-02', 48.5, -121.0), // over 100 km away: another
    at('2024-06-10', 48.5, -121.0), // a week later: another
  ]);
  assert.deepEqual(out.map(h => [h.from, h.to, h.photos]), [['2024-06-01', '2024-06-02', 2], ['2024-06-02', '2024-06-02', 1], ['2024-06-10', '2024-06-10', 1]]);
});
