// @ts-check
// Turns photos into park visits, all on this device: read when and where each photo was taken,
// find the park it was taken in, group photos into trips, then compare with visits already logged.
// The page loads this file only when someone opens "Add from photos".
import { parse } from './vendor/exifr.js';

/** @typedef {{taken: string | null, lat: number | null, lon: number | null}} Photo  taken is YYYY-MM-DD, the camera's own local date */
/** @typedef {Record<string, number[][]>} Bounds  park id to rings of [lon, lat, ...] in thousandths of a degree (see scripts/bounds.js) */
/** @typedef {{park: string, from: string, to: string, photos: number}} Trip */
/** @typedef {Trip & {state: 'new' | 'logged' | 'replace', old?: string}} Plan  old is the rough visit a trip replaces */
/** @typedef {{trips: Trip[], photos: number, inParks: number, outside: number, noPlace: number, noDate: number}} Found  noPlace has no location, noDate is in a park with no date */

// Only the date and position, as the camera wrote them: no time zone guessing
const OPTIONS = {
  exif: { pick: ['DateTimeOriginal', 'CreateDate'] }, gps: { pick: ['GPSLatitude', 'GPSLongitude', 'GPSLatitudeRef', 'GPSLongitudeRef'] },
  ifd1: false, interop: false, xmp: false, icc: false, iptc: false, jfif: false, ihdr: false, reviveValues: false,
};
const NEAR_KM = 1; // photos this close to a park's edge count, for entrance signs and visitor centres
const TRIP_GAP = 2; // days without photos that still count as the same trip
const SAME_DAYS = 2; // a logged date this close to a trip is the same visit

/** "2019:07:12 14:03:11" to "2019-07-12". Cameras with no clock set write zeros. */
export function day(/** @type {unknown} */ v) {
  const m = typeof v === 'string' ? v.match(/^(\d{4})[:-](\d{2})[:-](\d{2})/) : null;
  return m && +m[1] > 1900 && +m[2] && +m[3] ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

/** Reads only the metadata, so even large photos take a moment. Never throws: unreadable photos come back empty. */
export async function readPhoto(/** @type {Blob | Uint8Array} */ file) {
  try {
    const x = /** @type {Record<string, unknown> | undefined} */ (await parse(file, OPTIONS)) ?? {};
    const lat = x.latitude, lon = x.longitude;
    const placed = typeof lat === 'number' && typeof lon === 'number' && isFinite(lat) && isFinite(lon) && (lat !== 0 || lon !== 0);
    return { taken: day(x.DateTimeOriginal) ?? day(x.CreateDate), lat: placed ? lat : null, lon: placed ? lon : null };
  } catch {
    return { taken: null, lat: null, lon: null };
  }
}

/** @type {WeakMap<number[][], number[]>} each park's bounding box: [west, south, east, north] */
const boxes = new WeakMap();
function box(/** @type {number[][]} */ rings) {
  let b = boxes.get(rings);
  if (!b) {
    b = [Infinity, Infinity, -Infinity, -Infinity];
    for (const r of rings) for (let i = 0; i < r.length; i += 2) {
      b[0] = Math.min(b[0], r[i]); b[1] = Math.min(b[1], r[i + 1]); b[2] = Math.max(b[2], r[i]); b[3] = Math.max(b[3], r[i + 1]);
    }
    boxes.set(rings, b);
  }
  return b;
}

/** Even-odd rule over all of a park's rings, so holes and separate pieces both work. */
function inside(/** @type {number} */ x, /** @type {number} */ y, /** @type {number[][]} */ rings) {
  let on = false;
  for (const r of rings) {
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) on = !on;
    }
  }
  return on;
}

/** Distance in km from a point to the nearest edge, on a flat map scaled for this latitude. */
function edgeKm(/** @type {number} */ x, /** @type {number} */ y, /** @type {number[][]} */ rings) {
  const kx = 0.11132 * Math.cos(y / 1000 * Math.PI / 180), ky = 0.11057; // km per thousandth of a degree
  let best = Infinity;
  for (const r of rings) {
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const ax = r[j] * kx, ay = r[j + 1] * ky, bx = r[i] * kx, by = r[i + 1] * ky, px = x * kx, py = y * ky;
      const dx = bx - ax, dy = by - ay, t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0;
      best = Math.min(best, Math.hypot(px - ax - t * dx, py - ay - t * dy));
    }
  }
  return best;
}

/** The park a place is in, or just outside, or null. */
export function findPark(/** @type {number} */ lat, /** @type {number} */ lon, /** @type {Bounds} */ bounds) {
  const x = lon * 1000, y = lat * 1000, pad = NEAR_KM * 10; // about 1 km in thousandths of a degree, generous away from the equator
  /** @type {[string, number[][]][]} */
  const close = [];
  for (const [id, rings] of Object.entries(bounds)) {
    const [w, s, e, n] = box(rings);
    if (y < s - pad || y > n + pad || x < w - pad * 3 || x > e + pad * 3) continue;
    if (inside(x, y, rings)) return id;
    close.push([id, rings]);
  }
  let best = null, km = NEAR_KM;
  for (const [id, rings] of close) {
    const d = edgeKm(x, y, rings);
    if (d <= km) best = id, km = d;
  }
  return best;
}

const days = (/** @type {string} */ d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 864e5;

/** Photos in the same park with no more than TRIP_GAP days between them make one trip. Oldest first. */
export function trips(/** @type {{park: string, taken: string}[]} */ shots) {
  const sorted = [...shots].sort((a, b) => a.park.localeCompare(b.park) || a.taken.localeCompare(b.taken));
  /** @type {Trip[]} */
  const out = [];
  for (const s of sorted) {
    const t = out.at(-1);
    if (t && t.park === s.park && days(s.taken) - days(t.to) <= TRIP_GAP + 1) t.to = s.taken, t.photos++;
    else out.push({ park: s.park, from: s.taken, to: s.taken, photos: 1 });
  }
  return out.sort((a, b) => a.from.localeCompare(b.from) || a.park.localeCompare(b.park));
}

/**
 * Compares trips with visits already logged ("park/when" keys, as the page stores them). A trip is
 * already logged if an exact date falls on or near it. Otherwise it can replace a rough visit to the
 * same park: the same year first, then the decade, then "not sure". Each rough visit is used once.
 */
export function plan(/** @type {Trip[]} */ list, /** @type {Iterable<string>} */ visits) {
  const keys = [...visits], used = new Set();
  return list.map(/** @returns {Plan} */ t => {
    const mine = keys.filter(k => k.startsWith(t.park + '/')).map(k => k.slice(t.park.length + 1));
    if (mine.some(w => /^\d{4}-\d\d-\d\d$/.test(w) && days(w) >= days(t.from) - SAME_DAYS && days(w) <= days(t.to) + SAME_DAYS)) return { ...t, state: 'logged' };
    const base = (/** @type {string} */ w) => w.split('~')[0], year = t.from.slice(0, 4), decade = year.slice(0, 3) + '0s';
    for (const want of [year, decade, 'unsure']) {
      const old = mine.find(w => base(w) === want && !used.has(w));
      if (old) { used.add(old); return { ...t, state: 'replace', old } }
    }
    return { ...t, state: 'new' };
  });
}

/**
 * Reads photos a few at a time and sums up what was found.
 * @param {ArrayLike<Blob>} files
 * @param {Bounds} bounds
 * @param {(done: number) => void} [progress]
 * @param {(file: Blob) => Promise<Photo>} [read]
 * @returns {Promise<Found>}
 */
export async function readAll(files, bounds, progress = () => {}, read = readPhoto) {
  const list = Array.from(files);
  /** @type {{park: string, taken: string}[]} */
  const shots = [];
  let next = 0, done = 0, outside = 0, noPlace = 0, noDate = 0;
  const worker = async () => {
    while (next < list.length) {
      const p = await read(list[next++]);
      progress(++done);
      if (p.lat === null || p.lon === null) { noPlace++; continue }
      const park = findPark(p.lat, p.lon, bounds);
      if (!park) outside++;
      else if (!p.taken) noDate++;
      else shots.push({ park, taken: p.taken });
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, list.length) }, worker));
  return { trips: trips(shots), photos: list.length, inParks: shots.length, outside, noPlace, noDate };
}
