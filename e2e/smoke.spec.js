// @ts-check
// The checks CLAUDE.md asks for before a push, in preview mode at 390px: the quiz, search, a park page,
// sign-up and sign-in, a rough date, packing, adding visits from photos, the passport and the themes.
import { test, expect, fits } from './site.js';
import { jpeg } from '../test/jpeg.js';

test('the quiz narrows to a park and opens its page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#quiz h2')).toHaveText('Do you want to visit a national park?');
  await page.getByRole('button', { name: /^Yes/ }).click();
  await expect(page.locator('#quiz h2')).toHaveText('Do you want to drive there from the lower 48?');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.locator('#quiz h2')).toHaveText('Do you want to visit a national park?');
  await fits(page);
  await page.goto('/#zion');
  await expect(page.locator('#park-name')).toHaveText('Zion');
  await expect(page.locator('.times li')).toHaveCount(4);
  await fits(page);
});

test('search finds parks by scenery', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-view="find"]').click();
  await page.locator('#search').fill('caves');
  await expect(page.locator('#grid [data-open="mammoth-cave"]')).toBeVisible();
  await expect(page.locator('#grid [data-open="zion"]')).toHaveCount(0);
});

test('logging a rough date asks for an account, then saves it', async ({ page }) => {
  await page.goto('/#arches');
  await page.getByText('Year', { exact: true }).click();
  await page.locator('#year').fill('2019');
  await page.getByRole('button', { name: 'Add visit' }).click();
  await expect(page.locator('#account')).toBeVisible();
  await page.locator('#name').fill('Robin');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.locator('#dates')).toContainText('2019');
  await expect(page.locator('#who-name')).toHaveText('Robin');
  // A second trip in the same year becomes trip 2
  await page.locator('#year').fill('2019');
  await page.getByRole('button', { name: 'Add visit' }).click();
  await expect(page.locator('#dates')).toContainText('2019 (trip 2)');
});

test('signing in, packing and the backpack', async ({ page }) => {
  await page.goto('/');
  await page.locator('#who-button').click();
  await page.locator('#account-button').click();
  await page.getByRole('button', { name: 'I already have an account' }).click();
  await expect(page.locator('#who-name')).toHaveText('Explorer');
  await page.goto('/#denali');
  await page.locator('#park-pack [data-pack]').click();
  await expect(page.locator('#pack-count')).toHaveText('1');
  await page.locator('#who-button').click();
  await page.locator('#open-pack').click();
  await expect(page.locator('#patches [data-open="denali"]')).toBeVisible();
});

test('photos from a park become a visit', async ({ page }) => {
  await page.goto('/#photos');
  await expect(page.locator('#photos-name')).toHaveText('Turn photos into visits');
  // The picker sits above the fold, clear of the dock
  const pick = await page.locator('.pickfile').boundingBox();
  const dock = await page.locator('.dock').boundingBox();
  expect(pick && dock && pick.y + pick.height < dock.y).toBe(true);
  const zion = { lat: 37.2717, lon: -112.9507 };
  await page.locator('#photo-files').setInputFiles([
    { name: 'a.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(jpeg({ taken: '2024:05:12 09:10:00', ...zion })) },
    { name: 'b.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(jpeg({ taken: '2024:05:13 15:40:00', ...zion })) },
    { name: 'c.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(jpeg({ taken: '2024:05:13 16:00:00' })) },
  ]);
  await expect(page.locator('#photo-found')).toContainText('Found 1 trip');
  await expect(page.locator('#photo-trips')).toContainText('Zion');
  await page.locator('#photo-add').click();
  await page.locator('#name').fill('Robin');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/#passport$/);
  await expect(page.locator('#book')).toContainText('Zion');
  await fits(page);
});

test('a step number freezes the photos scene on that step', async ({ page }) => {
  await page.goto('/#photos');
  await page.waitForTimeout(1500); // the scene has been running a while
  await page.locator('[data-flow="2"]').click();
  await expect(page.locator('#flow-play')).toHaveText('Play');
  const shown = () => page.$$eval('.flowcap li', l => l.map(e => getComputedStyle(e).opacity));
  await expect.poll(shown).toEqual(['0', '0', '1', '0', '0']);
  await page.waitForTimeout(1500);
  expect(await shown()).toEqual(['0', '0', '1', '0', '0']);
});

test('every theme and passport look fits the screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/#passport/sample');
  for (const look of ['trail', 'night', 'desert', 'glacier']) {
    await page.evaluate(l => { document.documentElement.dataset.look = l }, look);
    for (const book of ['trail', 'stamps', 'years']) {
      await page.locator(`[data-book="${book}"]`).click();
      await fits(page);
    }
  }
  for (const hash of ['', '#zion', '#photos']) {
    await page.goto('/' + hash);
    await fits(page);
  }
});

test('the about page fits the screen in every theme and leads into the app', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/about.html');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Find your next national park');
  for (const look of ['Trailhead', 'Night sky', 'Desert dusk', 'Glacier']) {
    await page.getByRole('button', { name: look }).click();
    await expect(page.getByRole('button', { name: look })).toHaveAttribute('aria-pressed', 'true');
    await fits(page);
  }
  await page.getByRole('link', { name: 'Start the quiz' }).first().click();
  await expect(page.locator('#quiz h2')).toHaveText('Do you want to visit a national park?');
});

test('the start page fits the screen in every theme, with its button above the fold', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/start.html');
  for (const look of ['trail', 'night', 'desert', 'glacier']) { // no theme buttons here: it follows the app's choice
    await page.evaluate(l => localStorage.setItem('parks.look', JSON.stringify(l)), look);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-look', look);
    await fits(page);
  }
  await page.setViewportSize({ width: 375, height: 667 });
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
  const start = page.getByRole('link', { name: 'Start the quiz' }).first();
  await expect(start).toBeInViewport({ ratio: 1 });
  await start.click();
  await expect(page.locator('#quiz h2')).toHaveText('Do you want to visit a national park?');
});

test('a first visit signed out starts on the about page, once per tab', async ({ page }) => {
  await page.goto('/#zion'); // a link to a park goes straight in
  await expect(page.locator('#park-name')).toHaveText('Zion');
  await page.evaluate(() => sessionStorage.removeItem('parks.about'));
  await page.goto('/');
  await expect(page).toHaveURL(/\/about$/);
  await page.getByRole('link', { name: 'Start the quiz' }).first().click();
  await expect(page.locator('#quiz h2')).toHaveText('Do you want to visit a national park?');
  await page.reload();
  await expect(page.locator('#quiz h2')).toHaveText('Do you want to visit a national park?');
});

test('signed in, the address opens the app', async ({ page }) => {
  await page.addInitScript(() => { sessionStorage.removeItem('parks.about'); localStorage.setItem('parks.me', JSON.stringify({ id: 'u1', name: 'Robin' })) });
  await page.goto('/');
  await expect(page.locator('#quiz h2')).toHaveText('Do you want to visit a national park?');
});
