import { test, expect } from '../fixtures';
import { SimpleFormPage } from '../pages/SimpleFormPage';

test.describe('Simple Form Demo', () => {
    test('TC-SF-001: validates URL and message display', async ({ page }) => {
        const formPage = new SimpleFormPage(page);

        // 1. Open playground and navigate to Simple Form Demo
        await formPage.navigate();
        await formPage.clickSimpleFormDemo();

        // 2. Validate URL contains "simple-form-demo"
        await expect(page).toHaveURL(/simple-form-demo/);

        // 3. Enter message and validate output
        const message = 'Welcome to TestMu AI';
        await formPage.enterMessage(message);
        await formPage.clickGetCheckedValue();

        // 4. Validate the same text appears in "Your Message:" panel
        const displayed = await formPage.getDisplayedMessage();
        expect(displayed).toBe(message);
    });
});
