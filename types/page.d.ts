// Globals the page script (public/app.js) uses from public/guide.js, a classic script that runs first.
type Season = { best: boolean, text: string };
type Guide = { code: string, special: string, months: string[], seasons: Season[], et: string, more: string[][] };
declare const GUIDE: Record<string, Guide>;

// Leaflet 1.9, loaded as a plain script from /vendor/leaflet.js when a route opens
interface Window { L: any }
