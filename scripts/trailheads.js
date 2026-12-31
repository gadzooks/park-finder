// @ts-check
// Builds data/trailheads.json, the trailheads the Worker joins routes to, from OpenStreetMap.
//   node scripts/trailheads.js
// A trailhead is a node tagged highway=trailhead, or a car park with "trail" in its name, in the US and
// its territories. The file is one flat list of [lat, lon, ...] in ten-thousandths of a degree (about
// 11 m), sorted by latitude so the Worker can find the ones near a spot quickly. GitHub runs it monthly
// (.github/workflows/trailheads.yml), since trails get added to the map. The public Overpass server won't answer Cloudflare, so the Worker
// can't ask it itself.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const SERVICE = 'https://overpass-api.de/api/interpreter';
const QUERY = `[out:json][timeout:300];
(area["ISO3166-1"="US"][admin_level=2];area["ISO3166-1"~"^(PR|VI|GU|AS|MP)$"];)->.us;
(node[highway=trailhead](area.us);nwr[amenity=parking][name~"trail",i](area.us););
out center;`;

const res = await fetch(SERVICE, {
  method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'park-finder trailheads build' },
  body: new URLSearchParams({ data: QUERY }),
});
if (!res.ok) throw Error(`Overpass ${res.status}: ${(await res.text()).slice(0, 200)}`);
/** @type {{elements: {lat?: number, lon?: number, center?: {lat: number, lon: number}}[]}} */
const { elements } = await res.json();

/** @type {Map<string, [number, number]>} */
const seen = new Map(); // a trailhead and its car park often share a spot: keep one
for (const e of elements) {
  const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
  if (lat == null || lon == null) continue;
  const p = /** @type {[number, number]} */ ([Math.round(lat * 1e4), Math.round(lon * 1e4)]);
  seen.set(p.join(), p);
}
const pts = [...seen.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
// A half answer from Overpass shouldn't replace a good list: the map only grows by a little each month
const FILE = new URL('../data/trailheads.json', import.meta.url);
const before = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')).length / 2 : 0;
if (pts.length < Math.max(5000, before * 0.9)) throw Error(`Only ${pts.length} trailheads, down from ${before}: the query probably failed`);
writeFileSync(FILE, JSON.stringify(pts.flat()) + '\n');
console.log(`${pts.length} trailheads, ${before} before`);
