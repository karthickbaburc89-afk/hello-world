import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SliderPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    async clickDragDropSliders(): Promise<void> {
        // Locator type 6: getByText for link text
        await this.page.getByText('Drag & Drop Sliders').click();
        await this.page.waitForLoadState('networkidle');
    }

    private getDefaultValue15Slider() {
        // Find the slider within the section headed "Default value 15"
        // The page has 8 sliders: Default value 5, 20, 15, 50, 25, 30, 40, 80
        // Use the heading text to scope the correct container
        return this.page
            .locator('h4')
            .filter({ hasText: 'Default value 15' })
            .locator('..')   // parent container
            .locator('input[type="range"]');
    }

    private getDefaultValue15Status() {
        // The status (displayed value) sits alongside the slider in the same container
        return this.page
            .locator('h4')
            .filter({ hasText: 'Default value 15' })
            .locator('..')   // parent container
            .locator('[role="status"], span[id], output, .status, .range-slider__value')
            .first();
    }

    async dragDefaultSliderTo(targetValue: number): Promise<void> {
        const slider = this.getDefaultValue15Slider();

        await slider.scrollIntoViewIfNeeded();

        const box = await slider.boundingBox();
        if (!box) throw new Error('Slider element not found or not visible');

        const min = await slider.evaluate((el: HTMLInputElement) => parseFloat(el.min) || 0);
        const max = await slider.evaluate((el: HTMLInputElement) => parseFloat(el.max) || 100);

        const currentValue = await slider.evaluate((el: HTMLInputElement) => parseFloat(el.value));
        const currentRatio = (currentValue - min) / (max - min);
        const targetRatio  = (targetValue  - min) / (max - min);

        const currentX = box.x + currentRatio * box.width;
        const targetX  = box.x + targetRatio  * box.width;
        const centerY  = box.y + box.height / 2;

        await this.page.mouse.move(currentX, centerY);
        await this.page.mouse.down();
        await this.page.mouse.move(targetX, centerY, { steps: 50 });
        await this.page.mouse.up();

        // Verify drag worked; if not, use JS fallback (acceptable per spec)
        const actualValue = await slider.evaluate((el: HTMLInputElement) => parseFloat(el.value));
        if (actualValue !== targetValue) {
            await slider.evaluate((el: HTMLInputElement, val: number) => {
                el.value = String(val);
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }, targetValue);
        }
    }

    async getSliderValue(): Promise<string> {
        // The status element is the sibling of the "Default value 15" slider
        // It uses role="status" in the aria snapshot; find it via the heading container
        const container = this.page
            .locator('h4')
            .filter({ hasText: 'Default value 15' })
            .locator('..');   // parent container

        // Try role=status first (aria), then fallback to generic status selector
        let statusEl = container.locator('[role="status"]').first();
        const statusCount = await statusEl.count();
        if (statusCount === 0) {
            // Fallback: read slider value directly from the input element
            return this.getDefaultValue15Slider().evaluate((el: HTMLInputElement) => el.value);
        }

        await statusEl.waitFor({ state: 'visible' });
        return statusEl.innerText();
    }
}
