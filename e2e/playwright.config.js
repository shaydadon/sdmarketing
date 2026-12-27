// End-to-end tests for the SDmarketing site. Run from this folder: npm test
const { defineConfig, devices } = require('@playwright/test');
const path = require('path');

const PORT = 8790;
const PHP = process.env.PHP_BIN || 'C:/xampp/php/php.exe';
const serve = (port) => `"${PHP}" -S localhost:${port} -t "${path.resolve(__dirname, '..')}" "${path.resolve(__dirname, 'router.php')}"`;

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'he-IL',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      // router.php mirrors the clean-URL rules in /.htaccess, which the PHP dev server does not read.
      command: serve(PORT),
      url: `http://localhost:${PORT}/`,
      reuseExistingServer: true,
      stdout: 'ignore',
      stderr: 'ignore',
    },
    {
      // The same site with a sample article approved in the hub (includes/hub-articles.php).
      command: serve(PORT + 1),
      env: { HUB_ARTICLES_DIR: path.resolve(__dirname, 'fixtures', 'hub-articles') },
      url: `http://localhost:${PORT + 1}/`,
      reuseExistingServer: true,
      stdout: 'ignore',
      stderr: 'ignore',
    },
  ],
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
