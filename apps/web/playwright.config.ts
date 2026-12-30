import { defineConfig, devices } from '@playwright/test';

const port = 3100;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/start-test-api.ts',
  forbidOnly: !!process.env.CI,
  use: { baseURL },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // The 3D tests need the graphics card, and on Windows that takes these flags.
        launchOptions: {
          args:
            process.platform === 'win32'
              ? ['--use-angle=d3d11', '--ignore-gpu-blocklist']
              : [],
        },
      },
    },
  ],
  // Serves the built site, so run "npm run build" first.
  webServer: {
    command: `npx next start --port ${port}`,
    url: baseURL,
  },
});
