import { Page } from '@playwright/test';

export class BasePage {
    constructor(protected page: Page) {}

    async navigate(path = ''): Promise<void> {
        const base = (process.env.BASE_URL || 'https://www.testmuai.com/selenium-playground/').replace(/\/$/, '');
        await this.page.goto(path ? `${base}/${path}` : `${base}/`);
        await this.page.waitForLoadState('networkidle');
    }
}
