const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/Playwright_API',
  timeout: 30000,
  retries: 1,
  reporter: [
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['list']
  ],
  use: {
    baseURL: 'https://restful-booker.herokuapp.com',
    extraHTTPHeaders: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    ignoreHTTPSErrors: true,
  },
});
