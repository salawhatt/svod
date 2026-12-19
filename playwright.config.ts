import { defineConfig } from '@playwright/test';

const localURL = 'http://127.0.0.1:4201/';
const deployedURL = process.env['DEMO_URL'];

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: deployedURL ?? localURL, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: deployedURL
    ? undefined
    : {
        command: 'pnpm exec ng serve --host 127.0.0.1 --port 4201',
        url: localURL,
        timeout: 90000,
      },
});
