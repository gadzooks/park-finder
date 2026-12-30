// @ts-check
// Routes: where and when each photo of a trip was taken, and the paths walked between them.
// Shared by the page, photos.js and the Worker, so it imports nothing.
//
// A route, as saved in R2 (users/<user>/trails/<park or other>/<date>) and in the browser:
//   day      the trip's first day, YYYY-MM-DD. Times count from its midnight
//   pts      flat [lat * 1e4, lon * 1e4, minutes, ...], oldest first. 1e4 is about 11 m
//   legs     one per pair of neighbouring photos: an encoded polyline (precision 5) along a path,
//            null for a straight line (no path found, or driven), '' for no line (overnight)
//   name     the trail most of it was on, or null
//   matched  false until the legs have been snapped to paths, so it can be tried again

/** @typedef {{lat: number, lon: number, at: number}} Point  at is minutes after midnight of the first day */
/** @typedef {{v: 1, day: string, pts: number[], legs: (string | null)[], name: string | null, matched: boolean}} Route */

export const SCALE = 1e4;
export const MAX_PTS = 1000; // photos on one route
export const MAX_BYTES = 128 * 1024; // one saved route
const SAME_KM = 0.02; // photos this close to the one before add nothing to the line
const SNAP_KM = 0.1; // a path has to start and end this close to the photos
const DRIVE_KMH = 8, DRIVE_KM = 1.5; // faster and further than this between photos is not on foot

/** Great-circle distance in km. */
export function km(/** @type {{lat: number, lon: number}} */ a, /** @type {{lat: number, lon: number}} */ b) {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Google's encoded polyline. Precision 5 is about 1 m. */
export function encode(/** @type {{lat: number, lon: number}[]} */ list, precision = 5) {
  const f = 10 ** precision;
  let out = '', lat = 0, lon = 0;
  const num = (/** @type {number} */ n) => {
    let v = n < 0 ? ~(n << 1) : n << 1;
    while (v >= 0x20) { out += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>>= 5 }
    out += String.fromCharCode(v + 63);
  };
  for (const p of list) {
    const y = Math.round(p.lat * f), x = Math.round(p.lon * f);
    if (out && y === lat && x === lon) continue;
    num(y - lat); num(x - lon); lat = y; lon = x;
  }
  return out;
}

/** @returns {{lat: number, lon: number}[]} */
export function decode(/** @type {string} */ s, precision = 5) {
  const f = 10 ** precision, out = [];
  let i = 0, lat = 0, lon = 0;
  const num = () => {
    let v = 0, shift = 0, b;
    do { b = s.charCodeAt(i++) - 63; v |= (b & 0x1f) << shift; shift += 5 } while (b >= 0x20 && i < s.length);
    return v & 1 ? ~(v >> 1) : v >> 1;
  };
  while (i < s.length) { lat += num(); lon += num(); out.push({ lat: lat / f, lon: lon / f }) }
  return out;
}

/** The photo points of a route. */
export function points(/** @type {number[]} */ pts) {
  /** @type {Point[]} */
  const out = [];
  for (let i = 0; i + 2 < pts.length; i += 3) out.push({ lat: pts[i] / SCALE, lon: pts[i + 1] / SCALE, at: pts[i + 2] });
  return out;
}

/** Packs photo points (oldest first) for saving: rounded, without repeats in one spot, at most MAX_PTS. */
export function pack(/** @type {Point[]} */ list) {
  /** @type {Point[]} */
  let kept = [];
  for (const p of list) {
    const q = { lat: Math.round(p.lat * SCALE) / SCALE, lon: Math.round(p.lon * SCALE) / SCALE, at: Math.round(p.at) };
    const last = kept.at(-1);
    if (last && Math.floor(last.at / 1440) === Math.floor(q.at / 1440) && km(last, q) < SAME_KM) continue;
    kept.push(q);
  }
  if (kept.length > MAX_PTS) kept = Array.from({ length: MAX_PTS }, (_, i) => kept[Math.round(i * (kept.length - 1) / (MAX_PTS - 1))]);
  return kept.flatMap(p => [Math.round(p.lat * SCALE), Math.round(p.lon * SCALE), p.at]);
}

/**
 * What each leg needs before any path is found: '' between days, null if it was driven, 'near' if it is
 * too short for a path to matter, 'walk' if a path should be looked for.
 * @returns {('' | null | 'near' | 'walk')[]}
 */
export function kinds(/** @type {number[]} */ pts) {
  const ps = points(pts);
  return ps.slice(1).map((b, i) => {
    const a = ps[i], d = km(a, b), hours = (b.at - a.at) / 60;
    if (Math.floor(a.at / 1440) !== Math.floor(b.at / 1440)) return '';
    if (d < SAME_KM * 1.5) return 'near';
    if (d > DRIVE_KM && (hours <= 0 || d / hours > DRIVE_KMH)) return null;
    return 'walk';
  });
}

/** Legs with straight lines everywhere a path would go: for when no path can be looked for. */
export const straight = (/** @type {number[]} */ pts) => kinds(pts).map(k => k === '' ? '' : null);

/** A found path is kept only if it starts and ends near the photos and isn't a long way round. */
export function fits(/** @type {Point} */ a, /** @type {Point} */ b, /** @type {{lat: number, lon: number}[]} */ path) {
  if (path.length < 2) return false;
  return km(a, path[0]) <= SNAP_KM && km(b, path[path.length - 1]) <= SNAP_KM && length(path) <= 3 * km(a, b) + 0.5;
}

const length = (/** @type {{lat: number, lon: number}[]} */ path) => path.slice(1).reduce((s, p, i) => s + km(path[i], p), 0);

/** Every line of a route, in order, with whether it follows a path. Overnight gaps are left out. */
export function lines(/** @type {Route} */ r) {
  const ps = points(r.pts);
  return r.legs.flatMap((leg, i) => leg === '' ? [] : [{ path: leg ? decode(leg) : [ps[i], ps[i + 1]], walked: !!leg, day: Math.floor(ps[i].at / 1440) }]);
}

/** Total length in miles, along the paths where there are paths. */
export const miles = (/** @type {Route} */ r) => lines(r).reduce((s, l) => s + length(l.path), 0) / 1.609344;

/** The route as a GPX 1.1 file: the line as a track, one segment a day, and each photo spot as a waypoint. */
export function gpx(/** @type {Route} */ r, /** @type {string} */ title) {
  const esc = (/** @type {string} */ s) => s.replace(/[<>&"]/g, c => `&#${c.charCodeAt(0)};`);
  const base = Date.UTC(+r.day.slice(0, 4), +r.day.slice(5, 7) - 1, +r.day.slice(8, 10));
  // Cameras keep local time with no zone, so times are written without one too
  const time = (/** @type {number} */ at) => new Date(base + at * 60000).toISOString().slice(0, 19);
  const pt = (/** @type {string} */ tag, /** @type {{lat: number, lon: number}} */ p, /** @type {string} */ inner = '') => `<${tag} lat="${p.lat.toFixed(6)}" lon="${p.lon.toFixed(6)}">${inner}</${tag}>`;
  /** @type {Map<number, string[]>} */
  const days = new Map();
  for (const l of lines(r)) {
    const seg = days.get(l.day) ?? [];
    for (const p of seg.length ? l.path.slice(1) : l.path) seg.push(pt('trkpt', p));
    days.set(l.day, seg);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="National park finder" xmlns="http://www.topografix.com/GPX/1/1">
<metadata><name>${esc(title)}</name></metadata>
${points(r.pts).map((p, i) => pt('wpt', p, `<time>${time(p.at)}</time><name>Photo ${i + 1}</name>`)).join('\n')}
<trk><name>${esc(title)}</name>${[...days.values()].map(s => `<trkseg>${s.join('')}</trkseg>`).join('')}</trk>
</gpx>
`;
}

/** Checks a route sent to the server. Returns it, cleaned, or null. */
export function valid(/** @type {unknown} */ v) {
  const r = /** @type {Partial<Route> | null} */ (v && typeof v === 'object' ? v : null);
  if (!r || r.v !== 1 || typeof r.day !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(r.day)) return null;
  const pts = r.pts, legs = r.legs;
  if (!Array.isArray(pts) || !pts.length || pts.length % 3 || pts.length > MAX_PTS * 3) return null;
  if (!pts.every((n, i) => Number.isInteger(n) && (i % 3 === 0 ? Math.abs(n) <= 90 * SCALE : i % 3 === 1 ? Math.abs(n) <= 180 * SCALE : n >= 0 && n < 1440 * 60))) return null;
  if (!Array.isArray(legs) || legs.length !== pts.length / 3 - 1) return null;
  if (!legs.every(l => l === null || (typeof l === 'string' && l.length <= 60000 && /^[\x3f-\x7e]*$/.test(l)))) return null;
  const name = typeof r.name === 'string' ? r.name.slice(0, 80) : null;
  return /** @type {Route} */ ({ v: 1, day: r.day, pts, legs, name, matched: r.matched === true });
}

/**
 * Snaps the legs of a route to paths, a run of neighbouring legs at a time. route(stops) asks a Valhalla
 * server for a walking route through the stops, one leg between each, and throws if there is none.
 * A run that fails is tried again a leg at a time, while the budget of requests lasts.
 * @param {number[]} pts
 * @param {(stops: Point[]) => Promise<{shape: string, names: [string, number][]}[]>} route  shape is precision 6
 * @returns {Promise<{legs: (string | null)[], name: string | null}>}
 */
export async function snap(pts, route, budget = 12, run = 20) {
  const ps = points(pts), kind = kinds(pts);
  /** @type {(string | null)[]} */
  // A short leg is its own path: a few metres either way don't need looking up
  const legs = kind.map((k, i) => k === '' ? '' : k === 'near' ? encode([ps[i], ps[i + 1]]) : null);
  /** @type {Map<string, number>} */
  const named = new Map();
  /** Legs i to j - 1 in one request. */
  const ask = async (/** @type {number} */ i, /** @type {number} */ j) => {
    if (budget-- <= 0) return false;
    try {
      const got = await route(ps.slice(i, j + 1));
      got.forEach((g, k) => {
        const path = decode(g.shape, 6);
        if (got.length !== j - i || !fits(ps[i + k], ps[i + k + 1], path)) return;
        legs[i + k] = encode(path);
        for (const [n, len] of g.names) named.set(n, (named.get(n) ?? 0) + len);
      });
      return true;
    } catch { return false }
  };
  for (let i = 0; i < kind.length; i++) {
    if (kind[i] !== 'walk') continue;
    let j = i;
    while (j < kind.length && kind[j] === 'walk' && j - i < run) j++;
    if (!(await ask(i, j)) && j - i > 1) for (let k = i; k < j; k++) await ask(k, k + 1);
    i = j - 1;
  }
  const top = [...named].filter(([n]) => /trail|path|loop|overlook|walk|hike/i.test(n)).sort((a, b) => b[1] - a[1])[0];
  return { legs, name: top?.[0] ?? null };
}
