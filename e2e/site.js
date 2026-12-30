// @ts-check
// Serves public/ to the browser from disk, as https://park.test, with <html data-preview> added so
// accounts are pretend and nothing needs the Worker. Other sites (fonts, map tiles) are blocked.
import { test as base, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const ROOT = new URL('../public/', import.meta.url).pathname;
/** @type {Record<string, string>} */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = /** @type {string[]} */ ([]);
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.host !== 'park.test') return route.abort();
      const path = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
      try {
        let body = await readFile(join(ROOT, path));
        if (path === 'index.html') body = Buffer.from(body.toString().replace('<html lang="en">', '<html lang="en" data-preview>'));
        await route.fulfill({ body, contentType: TYPES[extname(path)] ?? 'application/octet-stream' });
      } catch {
        await route.fulfill({ status: 404, body: 'Not found' });
      }
    });
    await use(page);
    expect(errors, 'errors on the page').toEqual([]);
  },
});
export { expect };

/** No sideways scroll: the page is no wider than the screen. */
export async function fits(/** @type {import('@playwright/test').Page} */ page) {
  const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(scroll, 'page width').toBeLessThanOrEqual(client);
}
