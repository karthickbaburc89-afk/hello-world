import { defineConfig } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'https://www.testmuai.com/selenium-playground/';

export default defineConfig({
    testDir: './src/tests',
    fullyParallel: true,
    timeout: 60_000,

    use: {
        baseURL,
        headless: true,
        screenshot: 'on',
        video: 'on',
        trace: 'on',
        viewport: {
            width: parseInt(process.env.VIEWPORT_WIDTH || '1280'),
            height: parseInt(process.env.VIEWPORT_HEIGHT || '720'),
        },
    },

    projects: [
        {
            name: 'Windows Chrome',
            use: { browserName: 'chromium' },
        },
        {
            name: 'macOS Firefox',
            use: { browserName: 'firefox' },
        },
    ],
});
