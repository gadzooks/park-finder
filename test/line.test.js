// @ts-check
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { km, encode, decode, points, pack, kinds, walks, straight, fits, lines, miles, gpx, valid, snap, headsNear, MAX_PTS } from '../public/line.js';

const P = (/** @type {number} */ lat, /** @type {number} */ lon, at = 0) => ({ lat, lon, at });

test('km measures the earth', () => {
  assert.ok(Math.abs(km(P(0, 0), P(1, 0)) - 111.19) < 0.01);
  assert.equal(km(P(37, -112), P(37, -112)), 0);
});

test('encode and decode are Google’s polyline', () => {
  const line = [P(38.5, -120.2), P(40.7, -120.95), P(43.252, -126.453)];
  assert.equal(encode(line), '_p~iF~ps|U_ulLnnqC_mqNvxq`@');
  assert.deepEqual(decode('_p~iF~ps|U_ulLnnqC_mqNvxq`@'), line.map(({ lat, lon }) => ({ lat, lon })));
  assert.deepEqual(decode(encode(line, 6), 6), line.map(({ lat, lon }) => ({ lat, lon })));
  assert.equal(encode([P(1, 1), P(1, 1), P(2, 2)]), encode([P(1, 1), P(2, 2)]), 'repeats are dropped');
});

test('pack rounds, drops repeats in one spot on the same day, and caps the count', () => {
  const pts = pack([P(37.26001, -112.95, 480), P(37.26005, -112.95002, 490), P(37.27, -112.95, 500), P(37.27, -112.95, 1440 + 60)]);
  assert.deepEqual(pts, [372600, -1129500, 480, 372700, -1129500, 500, 372700, -1129500, 1500]);
  const many = pack(Array.from({ length: 3000 }, (_, i) => P(37 + i / 1000, -112, i % 1440)));
  assert.equal(many.length, MAX_PTS * 3);
  assert.deepEqual(points(many)[0], P(37, -112, 0));
});

test('kinds: overnight, driven and walkable legs', () => {
  const pts = pack([P(37.25, -112.95, 480), P(37.26, -112.95, 540), P(37.2602, -112.95, 545), P(37.5, -112.95, 560), P(37.51, -112.95, 1440 + 480)]);
  assert.deepEqual(kinds(pts), ['walk', 'near', null, '']);
  assert.deepEqual(straight(pts), [null, null, null, '']);
  assert.deepEqual(walks(pts), [[0, 2], [3, 3], [4, 4]], 'the drive and the night split the walks');
  assert.deepEqual(walks([]), []);
});

test('fits keeps paths that start and end near the photos', () => {
  const a = P(37.25, -112.95), b = P(37.26, -112.95);
  assert.ok(fits(a, b, [P(37.2501, -112.95), P(37.255, -112.951), P(37.2599, -112.95)]));
  assert.ok(!fits(a, b, [P(37.252, -112.95), P(37.26, -112.95)]), 'starts 220 m away');
  assert.ok(!fits(a, b, [a, P(37.25, -112.85), b]), 'a long way round');
});

test('lines, miles and GPX follow the paths', () => {
  const pts = pack([P(37.25, -112.95, 480), P(37.26, -112.95, 540), P(37.27, -112.95, 600), P(37.28, -112.95, 1440 + 480)]);
  const bend = encode([P(37.25, -112.95), P(37.255, -112.96), P(37.26, -112.95)]);
  /** @type {import('../public/line.js').Route} */
  const r = { v: 1, day: '2024-05-12', pts, legs: [bend, null, ''], name: 'Test <Trail>', matched: true };
  assert.deepEqual(lines(r).map(l => [l.path.length, l.walked, l.day]), [[3, true, 0], [2, false, 0]]);
  assert.ok(Math.abs(miles(r) - (km(P(37.25, -112.95), P(37.255, -112.96)) * 2 + km(P(37.26, -112.95), P(37.27, -112.95))) / 1.609344) < 0.01);
  const g = gpx(r, r.name ?? '');
  assert.match(g, /<name>Test &#60;Trail&#62;<\/name>/);
  assert.equal(g.match(/<wpt /g)?.length, 4);
  assert.equal(g.match(/<trkpt /g)?.length, 4, 'the bend, then the straight leg without repeating its start');
  assert.match(g, /<time>2024-05-13T08:00:00<\/time>/);
});

test('valid accepts routes and refuses anything else', () => {
  const r = { v: 1, day: '2024-05-12', pts: [372500, -1129500, 480, 372600, -1129500, 540], legs: ['abc'], name: 'Trail', matched: true };
  assert.deepEqual(valid(r), r);
  assert.deepEqual(valid({ ...r, name: 5, matched: 'yes' }), { ...r, name: null, matched: false });
  assert.deepEqual(valid({ ...r, ends: ['abc', ''] }), { ...r, ends: ['abc', ''] });
  for (const ends of [['abc'], ['a b', ''], [5, ''], 'abc']) assert.deepEqual(valid({ ...r, ends }), r, 'trailhead paths that don’t fit are dropped');
  for (const bad of [null, 'x', { ...r, v: 2 }, { ...r, day: '2024-5-12' }, { ...r, pts: [1, 2] }, { ...r, pts: [372500, -1129500, 480.5, 0, 0, 0] },
    { ...r, pts: [910000, 0, 0, 0, 0, 0] }, { ...r, legs: [] }, { ...r, legs: ['a b'] }, { ...r, legs: [5] }]) assert.equal(valid(bad), null, JSON.stringify(bad));
});

test('snap asks for walkable runs, checks each path, and names the trail', async () => {
  const pts = pack([P(37.25, -112.95, 480), P(37.26, -112.95, 540), P(37.27, -112.95, 600), P(37.6, -112.95, 610), P(37.61, -112.95, 640)]);
  /** @type {number[]} */
  const asked = [];
  const out = await snap(pts, async stops => {
    asked.push(stops.length);
    return stops.slice(1).map((b, i) => ({ shape: encode([stops[i], b], 6), names: /** @type {[string, number][]} */ ([['Main Road', 5], ['Angels Landing Trail', 1]]) }));
  });
  assert.deepEqual(asked, [3, 2], 'one run of two legs, the drive skipped, then one more');
  assert.equal(out.legs[2], null);
  assert.equal(out.legs.filter(l => l).length, 3);
  const near = await snap(pack([P(37.25, -112.95, 480), P(37.2502, -112.95, 490)]), async () => { throw Error('not asked') });
  assert.deepEqual(near.legs.map(l => typeof l), ['string'], 'a short leg needs no request');
  assert.equal(out.name, 'Angels Landing Trail', 'roads are not trail names');
});

test('snap tries a failed run a leg at a time, and keeps to its budget', async () => {
  const pts = pack([P(37.25, -112.95, 480), P(37.26, -112.95, 540), P(37.27, -112.95, 600)]);
  let calls = 0;
  const out = await snap(pts, async stops => {
    calls++;
    if (stops.length > 2 || stops[0].lat > 37.255) throw Error('no path');
    return [{ shape: encode(stops, 6), names: [] }];
  });
  assert.equal(calls, 3);
  assert.equal(typeof out.legs[0], 'string');
  assert.equal(out.legs[1], null);
  assert.equal((await snap(pts, async () => { throw Error('down') }, null, 1)).legs.every(l => l === null), true);
});

// A morning walk out and back from a trailhead 1 km south, a drive, and a stop by the road
const HEAD = P(37.24, -112.95), FAR = P(37.30, -112.95);
const OUTING = () => pack([P(37.25, -112.95, 480), P(37.26, -112.95, 540), P(37.252, -112.95, 600), P(37.6, -112.95, 610), P(37.6001, -112.95, 615)]);
const along = async (/** @type {{lat: number, lon: number}[]} */ stops) => stops.slice(1).map((b, i) => ({ shape: encode([stops[i], b], 6), names: /** @type {[string, number][]} */ ([['Trailhead Path', 1]]) }));

test('snap adds paths from and back to the nearest trailhead', async () => {
  const pts = OUTING();
  /** @type {{lat: number, lon: number}[][]} */
  const looked = [];
  const out = await snap(pts, along, async spots => { looked.push(spots); return [HEAD, FAR, P(37.6, -112.951)] });
  assert.equal(looked.length, 1, 'one lookup for the whole route');
  assert.equal(looked[0].length, 2, 'the stop by the road gets no trailhead');
  assert.equal(out.ends?.length, 4);
  const [from, back, stop1, stop2] = (out.ends ?? []).map(e => e && decode(e));
  assert.ok(from && km(from[0], HEAD) < 0.01 && km(from.at(-1) ?? HEAD, P(37.25, -112.95)) < 0.01, 'from the trailhead to the first photo');
  assert.ok(back && km(back.at(-1) ?? FAR, HEAD) < 0.01, 'back to the same trailhead, not a nearer other one');
  assert.equal(stop1, '');
  assert.equal(stop2, '');
  const r = { v: /** @type {1} */ (1), day: '2024-05-12', pts, legs: out.legs, name: out.name, matched: true, ends: out.ends ?? [] };
  assert.deepEqual(lines(r).map(l => [l.walked, l.walk]), [[true, 0], [true, 0], [true, 0], [true, 0], [false, -1]]);
  assert.ok(miles(r) > km(HEAD, P(37.26, -112.95)) * 2 / 1.609344 - 0.01, 'miles count the way to and from the trailhead');
  assert.equal(gpx(r, 'x').match(/<trkseg>/g)?.length, 1, 'one segment for the walk, none for the drive');
  assert.deepEqual(valid(r)?.ends, r.ends);
});

test('snap leaves out trailheads that are far, already there, or have no path, and says when it couldn’t look', async () => {
  const pts = OUTING();
  const ends = async (/** @type {{lat: number, lon: number}[]} */ heads, route = along) => (await snap(pts, route, async () => heads)).ends;
  assert.deepEqual(await ends([P(37.1, -112.95)]), ['', '', '', ''], 'more than 2.5 km away');
  assert.equal((await ends([P(37.2502, -112.95)]))?.[0], '', 'the first photo is at the trailhead');
  assert.deepEqual(await ends([HEAD], async stops => stops.length === 2 && km(stops[0], HEAD) < 0.01 ? [{ shape: encode([P(37.24, -112.8), stops[1]], 6), names: [] }] : along(stops)),
    ['', (await ends([HEAD]))?.[1], '', ''], 'a path that starts far from the trailhead is dropped');
  assert.equal((await snap(pts, along, async () => { throw Error('down') })).ends, null);
  assert.equal((await snap(pts, along)).ends, null);
});

test('headsNear finds the trailheads within 2.5 km, and the list is sorted', () => {
  /** @type {number[]} */
  const list = JSON.parse(readFileSync(new URL('../data/trailheads.json', import.meta.url), 'utf8'));
  assert.ok(list.length > 20000 && list.length % 2 === 0);
  for (let i = 2; i < list.length; i += 2) assert.ok(list[i] >= list[i - 2], 'sorted by latitude');
  const sinawava = P(37.2853, -112.9478); // Riverside Walk, Zion
  const near = headsNear(list, [P(37.2902, -112.9474)]);
  assert.ok(near.some(h => km(h, sinawava) < 0.05), 'the Temple of Sinawava trailhead');
  assert.ok(near.every(h => km(h, P(37.2902, -112.9474)) <= 2.5));
  assert.deepEqual(headsNear(list, [P(0, -150)]), [], 'none in the middle of the Pacific');
  const tiny = [372000, -1129000, 372400, -1129500, 372410, -1129500, 380000, -1129500];
  assert.deepEqual(headsNear(tiny, [P(37.24, -112.95)]), [P(37.24, -112.95), P(37.241, -112.95)].map(({ lat, lon }) => ({ lat, lon })));
});
