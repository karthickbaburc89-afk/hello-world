import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SimpleFormPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    async clickSimpleFormDemo(): Promise<void> {
        // Locator type 1: getByRole link
        await this.page.getByRole('link', { name: 'Simple Form Demo' }).click();
        await this.page.waitForLoadState('networkidle');
    }

    async enterMessage(text: string): Promise<void> {
        // Locator type 2: getByPlaceholder
        await this.page.getByPlaceholder('Please enter your Message').fill(text);
    }

    async clickGetCheckedValue(): Promise<void> {
        // Locator type 1: getByRole button
        await this.page.getByRole('button', { name: 'Get Checked Value' }).click();
    }

    async getDisplayedMessage(): Promise<string> {
        // Locator type 3: CSS id selector
        const el = this.page.locator('#message');
        await el.waitFor({ state: 'visible' });
        return el.innerText();
    }
}
