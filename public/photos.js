// @ts-check
// Turns photos into park visits, all on this device: read when and where each photo was taken,
// find the park it was taken in, group photos into trips, then compare with visits already logged.
// Each trip keeps where and when its photos were taken, for its route (see line.js).
// The page loads this file only when someone opens "Add from photos".
import { parse } from './vendor/exifr.js';
import { pack, km } from './line.js';

/** @typedef {{taken: string | null, at: number | null, lat: number | null, lon: number | null}} Photo  taken is YYYY-MM-DD and at is minutes after midnight, both the camera's own local time */
/** @typedef {Record<string, number[][]>} Bounds  park id to rings of [lon, lat, ...] in thousandths of a degree (see scripts/bounds.js) */
/** @typedef {{park: string, taken: string, at?: number | null, lat?: number, lon?: number}} Shot  a photo with a date, in a park or (park 'other') not */
/** @typedef {{park: string, from: string, to: string, photos: number, pts: number[]}} Trip  park is 'other' for a hike outside parks. pts as in line.js */
/** @typedef {Trip & {state: 'new' | 'logged' | 'replace', old?: string, at?: string}} Plan  old is the rough visit a trip replaces, at the logged visit it matches */
/** @typedef {{trips: Trip[], hikes: Trip[], photos: number, inParks: number, outside: number, noPlace: number, noDate: number}} Found  hikes are outside parks. noPlace has no location, noDate has no date */

// Only the date and position, as the camera wrote them: no time zone guessing
const OPTIONS = {
  exif: { pick: ['DateTimeOriginal', 'CreateDate'] }, gps: { pick: ['GPSLatitude', 'GPSLongitude', 'GPSLatitudeRef', 'GPSLongitudeRef'] },
  ifd1: false, interop: false, xmp: false, icc: false, iptc: false, jfif: false, ihdr: false, reviveValues: false,
};
const NEAR_KM = 1; // photos this close to a park's edge count, for entrance signs and visitor centres
const TRIP_GAP = 2; // days without photos that still count as the same trip
const HIKE_GAP = 1, HIKE_KM = 15; // outside parks: photos this close in days and distance make one hike
const SAME_DAYS = 2; // a logged date this close to a trip is the same visit

/** "2019:07:12 14:03:11" to "2019-07-12". Cameras with no clock set write zeros. */
export function day(/** @type {unknown} */ v) {
  const m = typeof v === 'string' ? v.match(/^(\d{4})[:-](\d{2})[:-](\d{2})/) : null;
  return m && +m[1] > 1900 && +m[2] && +m[3] ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

/** "2019:07:12 14:03:11" to 843, minutes after midnight. */
export function clock(/** @type {unknown} */ v) {
  const m = typeof v === 'string' ? v.match(/^\d{4}[:-]\d\d[:-]\d\d[ T](\d\d):(\d\d)/) : null;
  return m && day(v) && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null;
}

/** Reads only the metadata, so even large photos take a moment. Never throws: unreadable photos come back empty. */
export async function readPhoto(/** @type {Blob | Uint8Array} */ file) {
  try {
    const x = /** @type {Record<string, unknown> | undefined} */ (await parse(file, OPTIONS)) ?? {};
    const lat = x.latitude, lon = x.longitude;
    const placed = typeof lat === 'number' && typeof lon === 'number' && isFinite(lat) && isFinite(lon) && (lat !== 0 || lon !== 0);
    const when = day(x.DateTimeOriginal) ? x.DateTimeOriginal : x.CreateDate;
    return { taken: day(when), at: clock(when), lat: placed ? lat : null, lon: placed ? lon : null };
  } catch {
    return { taken: null, at: null, lat: null, lon: null };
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

const byTime = (/** @type {Shot} */ a, /** @type {Shot} */ b) => a.taken.localeCompare(b.taken) || (a.at ?? 1440) - (b.at ?? 1440);

/** Groups photos into trips, oldest first. Each trip's route has the photos with a time and a place. */
function group(/** @type {Shot[]} */ sorted, /** @type {(t: Trip, last: Shot, s: Shot) => boolean} */ same) {
  /** @type {[Trip, Shot[]][]} */
  const out = [];
  for (const s of sorted) {
    const t = out.at(-1);
    if (t && same(t[0], /** @type {Shot} */ (t[1].at(-1)), s)) t[0].to = s.taken, t[0].photos++, t[1].push(s);
    else out.push([{ park: s.park, from: s.taken, to: s.taken, photos: 1, pts: [] }, [s]]);
  }
  for (const [t, list] of out) {
    const start = days(t.from);
    t.pts = pack(list.flatMap(s => s.at == null || s.lat == null || s.lon == null ? [] : [{ lat: s.lat, lon: s.lon, at: (days(s.taken) - start) * 1440 + s.at }]));
  }
  return out.map(x => x[0]).sort((a, b) => a.from.localeCompare(b.from) || a.park.localeCompare(b.park));
}

/** Photos in the same park with no more than TRIP_GAP days between them make one trip. Oldest first. */
export function trips(/** @type {Shot[]} */ shots) {
  const sorted = [...shots].sort((a, b) => a.park.localeCompare(b.park) || byTime(a, b));
  return group(sorted, (t, _, s) => t.park === s.park && days(s.taken) - days(t.to) <= TRIP_GAP + 1);
}

/** Outside parks, photos in time order make one hike while each is within HIKE_GAP days and HIKE_KM of the one before. */
export function hikes(/** @type {Shot[]} */ shots) {
  const near = (/** @type {Shot} */ a, /** @type {Shot} */ b) => a.lat == null || a.lon == null || b.lat == null || b.lon == null || km({ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }) <= HIKE_KM;
  return group([...shots].sort(byTime), (_, last, s) => days(s.taken) - days(last.taken) <= HIKE_GAP && near(last, s));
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
    const at = mine.find(w => /^\d{4}-\d\d-\d\d$/.test(w) && days(w) >= days(t.from) - SAME_DAYS && days(w) <= days(t.to) + SAME_DAYS);
    if (at) return { ...t, state: 'logged', at };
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
  /** @type {Shot[]} */
  const shots = [];
  /** @type {Shot[]} */
  const away = [];
  let next = 0, done = 0, outside = 0, noPlace = 0, noDate = 0;
  const worker = async () => {
    while (next < list.length) {
      const p = await read(list[next++]);
      progress(++done);
      if (p.lat === null || p.lon === null) { noPlace++; continue }
      const park = findPark(p.lat, p.lon, bounds);
      if (!park) outside++;
      if (!p.taken) noDate++;
      else (park ? shots : away).push({ park: park ?? 'other', taken: p.taken, at: p.at, lat: p.lat, lon: p.lon });
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, list.length) }, worker));
  return { trips: trips(shots), hikes: hikes(away), photos: list.length, inParks: shots.length, outside, noPlace, noDate };
}
