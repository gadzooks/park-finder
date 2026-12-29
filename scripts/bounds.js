// @ts-check
// Builds public/bounds.json, the outline of each park, from the Park Service's public boundary data.
//   node scripts/bounds.js
// Outlines are simplified to about 200 m and rounded to 0.001° (about 100 m), which is plenty for
// matching photo locations. Each park is a list of rings, each ring a flat list of [lon, lat, ...]
// in thousandths of a degree. Parks that are also a preserve include both parts.
import { readFileSync, writeFileSync } from 'node:fs';

const SERVICE = 'https://services1.arcgis.com/fBc8EJBxQRMcHlei/arcgis/rest/services/NPS_Land_Resources_Division_Boundary_and_Tract_Data_Service/FeatureServer/2/query';
// guide.js gives Sequoia and Kings Canyon one code, but the boundary data keeps them apart
/** @type {Record<string, string>} */
const SPLIT = { Sequoia: 'SEQU', 'Kings Canyon': 'KICA' };

/** The page's park id: the name folded to plain lower-case letters and hyphens. */
export const parkId = (/** @type {string} */ name) =>
  name.normalize('NFD').replace(/[\u0300-\u036fʻ]/g, '').toLowerCase().replace(/[^a-z]+/g, '-');

/** @param {number[][]} ring */
function quantize(ring) {
  /** @type {number[]} */
  const out = [];
  for (const [lon, lat] of ring) {
    const x = Math.round(lon * 1000), y = Math.round(lat * 1000);
    if (out.length && out.at(-2) === x && out.at(-1) === y) continue;
    out.push(x, y);
  }
  return out.length >= 8 ? out : null; // a ring needs at least 4 points to have any area
}

/** @param {string} code */
async function rings(code) {
  const q = new URLSearchParams({ where: `UNIT_CODE='${code}'`, outFields: 'UNIT_CODE', outSR: '4326', maxAllowableOffset: '0.002', geometryPrecision: '4', f: 'geojson' });
  const r = await fetch(`${SERVICE}?${q}`);
  if (!r.ok) throw Error(`${code}: ${r.status}`);
  /** @type {{features: {geometry: {type: string, coordinates: any}}[]}} */
  const d = await r.json();
  if (!d.features.length) throw Error(`${code}: no boundary found`);
  return d.features.flatMap(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates))
    .flat().map(quantize).filter(r => r !== null);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const guide = readFileSync(new URL('../public/guide.js', import.meta.url), 'utf8');
  const parks = [...guide.matchAll(/(?:^|`)([^|`\n]+)\|([a-z]{4})\|/gm)].map(([, name, code]) => [name, SPLIT[name] ?? code.toUpperCase()]);
  /** @type {Record<string, number[][]>} */
  const out = {};
  for (const [name, code] of parks) {
    out[parkId(name)] = await rings(code);
    console.log(`${name}: ${out[parkId(name)].length} rings`);
  }
  // One park per line keeps diffs readable
  const json = '{\n' + Object.entries(out).map(([id, r]) => `${JSON.stringify(id)}:${JSON.stringify(r)}`).join(',\n') + '\n}\n';
  writeFileSync(new URL('../public/bounds.json', import.meta.url), json);
  console.log(`Wrote ${parks.length} parks, ${(json.length / 1024).toFixed(0)} KB`);
}
