// @ts-check
// Routes from photos, in preview mode: no server, so routes stay straight from photo to photo, and the
// map pictures are blocked. Checks the lists, the map pop-up, saving, the passport and removing.
import { test, expect, fits } from './site.js';
import { jpeg } from '../test/jpeg.js';

const photo = (/** @type {string} */ name, /** @type {string} */ taken, /** @type {number} */ lat, /** @type {number} */ lon) =>
  ({ name, mimeType: 'image/jpeg', buffer: Buffer.from(jpeg({ taken, lat, lon })) });
const PHOTOS = [
  photo('z1.jpg', '2024:05:12 09:10:00', 37.2591, -112.9511), // Zion, along a morning walk
  photo('z2.jpg', '2024:05:12 10:05:00', 37.2622, -112.9530),
  photo('z3.jpg', '2024:05:12 11:40:00', 37.2668, -112.9512),
  photo('h1.jpg', '2024:06:01 08:00:00', 47.4880, -121.7230), // a hike outside parks
  photo('h2.jpg', '2024:06:01 10:30:00', 47.5000, -121.7400),
];

test('routes from photos: see, save, find again and remove', async ({ page }) => {
  await page.goto('/#photos');
  await page.locator('#photo-files').setInputFiles(PHOTOS);
  await expect(page.locator('#photo-found')).toHaveText('Found 1 trip to national parks. 1 hike outside parks.');
  await expect(page.locator('#photo-trips svg.sketch')).toHaveCount(1);
  await expect(page.locator('#photo-hikes svg.sketch')).toHaveCount(1);
  await expect(page.locator('#photo-routes')).toBeChecked();
  await expect(page.locator('#photo-add')).toHaveText('Add 1 visit');
  await fits(page);

  // The map pop-up, with Leaflet, a summary and a GPX file
  await page.locator('#photo-trips [data-trip-route]').click();
  await expect(page.locator('#route')).toBeVisible();
  await expect(page.locator('#route-name')).toHaveText(/^Zion, /);
  await expect(page.locator('#route-map.leaflet-container')).toBeVisible();
  await expect(page.locator('#route-sum')).toContainText('mi');
  await expect(page.locator('#route-sum')).toContainText('3 spots');
  await expect(page.locator('#route-map path.route-line')).toHaveCount(2);
  await expect(page.locator('#route-gpx')).toHaveAttribute('download', /^zion-.*\.gpx$/);
  const gpx = await page.locator('#route-gpx').evaluate(a => fetch(/** @type {HTMLAnchorElement} */ (a).href).then(r => r.text()));
  expect(gpx.match(/<wpt /g)?.length).toBe(3);
  await expect(page.locator('#route-drop')).toBeHidden();
  await fits(page);
  await page.locator('#route [data-close]').click();

  // Save the visit, its route and the hike
  await page.locator('[data-hike="0"]').check();
  await expect(page.locator('#photo-add')).toHaveText('Add 1 visit and 1 hike');
  await page.locator('#photo-add').click();
  await page.locator('#name').fill('Robin');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/#passport$/);
  await expect(page.locator('#hikes')).toContainText('Other hikes');
  await expect(page.locator('#hikes')).toContainText('2024');
  await expect(page.locator('#hikes svg.sketch')).toHaveCount(1);
  await fits(page);

  // The hike opens from the passport
  await page.locator('#hikes [data-route]').click();
  await expect(page.locator('#route-name')).toHaveText(/^Hike, /);
  await expect(page.locator('#route-drop')).toBeVisible();
  await page.locator('#route [data-close]').click();

  // The park page has the route on its visit, and removing the visit removes the route
  await page.goto('/#zion');
  await page.locator('#dates [data-route]').click();
  await expect(page.locator('#route-map.leaflet-container')).toBeVisible();
  await page.locator('#route [data-close]').click();
  await page.locator('#dates [data-remove]').click();
  await expect(page.locator('#dates [data-route]')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('parks.trails') ?? '[]'))).toEqual(['other/2024-06-01']);

  // Removing a hike from its map
  await page.goto('/#passport');
  await page.locator('#hikes [data-route]').click();
  await page.locator('#route-drop').click();
  await expect(page.locator('#hikes')).toBeEmpty();
});

test('the routes choice leaves routes off', async ({ page }) => {
  await page.goto('/#photos');
  await page.locator('#photo-files').setInputFiles(PHOTOS.slice(0, 3));
  await page.locator('#photo-routes').uncheck();
  await page.locator('#photo-add').click();
  await page.locator('#name').fill('Robin');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/#passport$/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('parks.visits') ?? '[]'))).toEqual(['zion/2024-05-12']);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('parks.trails') ?? '[]'))).toEqual([]);
});
