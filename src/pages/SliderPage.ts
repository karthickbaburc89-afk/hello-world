import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SliderPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    async clickDragDropSliders(): Promise<void> {
        // Locator type 6: getByRole link with exact match
        await this.page.getByRole('link', { name: 'Drag & Drop Sliders', exact: true }).click();
        await this.page.waitForLoadState('networkidle');
    }

    private getContainer() {
        // Scope all slider interactions to the "Default value 15" section
        return this.page
            .locator('h4')
            .filter({ hasText: 'Default value 15' })
            .locator('..');
    }

    async dragDefaultSliderTo(targetValue: number): Promise<void> {
        // Locator type 4: attribute CSS selector — the Default value 15 range input
        const slider = this.getContainer().locator('input[type="range"]').first();

        await slider.scrollIntoViewIfNeeded();

        const box = await slider.boundingBox();
        if (!box) throw new Error('Slider element not found or not visible');

        // Single evaluate call to read min, max, and current value
        const { min, max, currentValue } = await slider.evaluate((el: HTMLInputElement) => ({
            min:          Number.isNaN(parseFloat(el.min))   ? 0   : parseFloat(el.min),
            max:          Number.isNaN(parseFloat(el.max))   ? 100 : parseFloat(el.max),
            currentValue: parseFloat(el.value),
        }));

        const currentRatio = (currentValue - min) / (max - min);
        const targetRatio  = (targetValue  - min) / (max - min);

        const currentX = box.x + currentRatio * box.width;
        const targetX  = box.x + targetRatio  * box.width;
        const centerY  = box.y + box.height / 2;

        await this.page.mouse.move(currentX, centerY);
        await this.page.mouse.down();
        await this.page.mouse.move(targetX, centerY, { steps: 50 });
        await this.page.mouse.up();

        // Keyboard correction: read actual value after drag and nudge with arrow keys if needed
        const actual = await slider.evaluate((el: HTMLInputElement) => parseFloat(el.value));
        const diff = targetValue - actual;
        if (diff !== 0) {
            await slider.focus();
            const key = diff > 0 ? 'ArrowRight' : 'ArrowLeft';
            for (let i = 0; i < Math.abs(diff); i++) {
                await this.page.keyboard.press(key);
            }
        }
    }

    async getSliderValue(): Promise<string> {
        const container = this.getContainer();

        // Locator type 5: semantic HTML output element for the displayed range value
        const statusEl = container.locator('output').first();
        const count = await statusEl.count();
        if (count === 0) {
            throw new Error(
                'Slider value display element not found. ' +
                'Inspect the page to find the correct selector for the displayed value.'
            );
        }

        await statusEl.waitFor({ state: 'visible' });
        return statusEl.innerText();
    }
}
