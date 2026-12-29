// @ts-check
// Builds a tiny JPEG holding only EXIF metadata: a date taken and, optionally, a GPS position.
// Enough for exifr to read, so the tests need no photo files.

/**
 * @param {{taken?: string, lat?: number, lon?: number}} o taken is EXIF style, "2019:07:12 14:03:11"
 * @returns {Uint8Array}
 */
export function jpeg({ taken, lat, lon }) {
  const gps = lat !== undefined && lon !== undefined;
  /** @type {number[]} */
  const b = [];
  const u16 = (/** @type {number} */ n) => b.push(n & 255, n >> 8 & 255);
  const u32 = (/** @type {number} */ n) => { u16(n & 0xffff); u16(n >>> 16) };
  /** One 12-byte IFD entry. Values of 4 bytes or less sit in the entry itself. */
  const entry = (/** @type {number} */ tag, /** @type {number} */ type, /** @type {number} */ count, /** @type {number[]} */ value) => {
    u16(tag); u16(type); u32(count);
    for (let i = 0; i < 4; i++) b.push(value[i] ?? 0);
  };
  const le32 = (/** @type {number} */ n) => [n & 255, n >> 8 & 255, n >> 16 & 255, n >>> 24];
  const ascii = (/** @type {string} */ s) => [...Buffer.from(s + '\0', 'latin1')];
  /** degrees as three rationals: d/1, m/1, s*100/100 */
  const dms = (/** @type {number} */ v) => {
    v = Math.abs(v);
    const d = Math.floor(v), m = Math.floor((v - d) * 60), s = Math.round(((v - d) * 60 - m) * 60 * 100);
    return [d, 1, m, 1, s, 100].flatMap(le32);
  };

  // TIFF header, then IFD0 at 8: pointers to the Exif and GPS IFDs
  b.push(0x49, 0x49, 0x2a, 0); u32(8);
  const ifd0 = 8, exif = ifd0 + 2 + 12 * 2 + 4, date = exif + 2 + 12 + 4, gpsAt = date + 20;
  const latAt = gpsAt + 2 + 12 * 4 + 4, lonAt = latAt + 24;
  u16(2);
  entry(0x8769, 4, 1, le32(exif));
  entry(0x8825, 4, 1, le32(gps ? gpsAt : 0));
  u32(0);
  u16(1);
  entry(0x9003, 2, 20, le32(date));
  u32(0);
  b.push(...ascii(taken ?? '0000:00:00 00:00:00').slice(0, 20));
  if (gps) {
    u16(4);
    entry(1, 2, 2, ascii(lat < 0 ? 'S' : 'N'));
    entry(2, 5, 3, le32(latAt));
    entry(3, 2, 2, ascii(lon < 0 ? 'W' : 'E'));
    entry(4, 5, 3, le32(lonAt));
    u32(0);
    b.push(...dms(lat), ...dms(lon));
  }

  const app1 = [...Buffer.from('Exif\0\0', 'latin1'), ...b];
  const len = app1.length + 2;
  return Uint8Array.from([0xff, 0xd8, 0xff, 0xe1, len >> 8, len & 255, ...app1, 0xff, 0xd9]);
}
