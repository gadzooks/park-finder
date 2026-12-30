// @ts-check
// Smoke tests for the page, in a phone-sized Chromium. They need no server: e2e/site.js answers every
// request from public/ and turns on preview mode (pretend accounts) in the copy it serves.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, baseURL: 'https://park.test' },
});
