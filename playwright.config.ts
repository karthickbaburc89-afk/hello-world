import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './src',

    fullyParallel: true,

    use: {
        headless: true,
        screenshot: 'on',
        video: 'on',
        trace: 'on-first-retry'
    },

    projects: [
        {
            name: 'chromium',
            use: {
                browserName: 'chromium'
            }
        },
        {
            name: 'firefox',
            use: {
                browserName: 'firefox'
            }
        }
    ]
});