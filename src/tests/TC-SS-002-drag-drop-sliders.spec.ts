import { test, expect } from '../fixtures';
import { SliderPage } from '../pages/SliderPage';

test.describe('Drag & Drop Sliders', () => {
    test('TC-SS-002: drag Default value 15 slider to 95', async ({ page }) => {
        const sliderPage = new SliderPage(page);

        // 1. Open playground and navigate to Drag & Drop Sliders
        await sliderPage.navigate();
        await sliderPage.clickDragDropSliders();

        // 2. Drag the "Default value 15" slider to 95
        await sliderPage.dragDefaultSliderTo(95);

        // 3. Validate the range value shows 95
        const value = await sliderPage.getSliderValue();
        expect(value).toBe('95');
    });
});
