import { test as base, chromium, firefox } from '@playwright/test';
import type { Browser } from '@playwright/test';

function buildWsEndpoint(projectName: string): string {
    const username = process.env.TESTMU_USERNAME!;
    const accessKey = process.env.TESTMU_ACCESS_KEY!;
    const isFirefox = projectName.toLowerCase().includes('firefox');
    const caps = {
        os: isFirefox ? 'macOS Catalina' : 'Windows 10',
        browser: isFirefox ? 'firefox' : 'chrome',
        browser_version: 'latest',
        name: `Playwright 101 - ${projectName}`,
        network: true,
        video: true,
        screenshot: true,
        console: true,
    };
    const encoded = Buffer.from(JSON.stringify(caps)).toString('base64');
    return `wss://${username}:${accessKey}@hub.testmuai.com/playwright?caps=${encoded}`;
}

export const test = base.extend<{}, { browser: Browser }>({
    browser: [
        async ({ browserName }, use, workerInfo) => {
            const bt = browserName === 'firefox' ? firefox : chromium;
            if (!process.env.TESTMU_USERNAME) {
                const browser = await bt.launch({ headless: true });
                await use(browser);
                await browser.close();
                return;
            }
            const browser = await bt.connect(buildWsEndpoint(workerInfo.project.name));
            await use(browser);
            await browser.close();
        },
        { scope: 'worker' },
    ],
});

export { expect } from '@playwright/test';
