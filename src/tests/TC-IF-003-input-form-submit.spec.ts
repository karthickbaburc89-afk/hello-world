import { test, expect } from '../fixtures';
import { InputFormPage } from '../pages/InputFormPage';

test.describe('Input Form Submit', () => {
    test('TC-IF-003: Input Form validation and submit', async ({ page }) => {
        const formPage = new InputFormPage(page);

        // 1. Open playground and navigate to Input Form Submit
        await formPage.navigate();
        await formPage.clickInputFormSubmit();

        // 2. Submit without filling any fields — expect browser native validation error
        await formPage.submitEmpty();
        const error = await formPage.getValidationError();
        expect(error).toContain('Please fill out this field');

        // 3. Fill all fields
        await formPage.fillForm({
            name:     'John Doe',
            email:    'john.doe@example.com',
            password: 'TestPassword123',
            company:  'Acme Corp',
            website:  'https://example.com',
            city:     'New York',
            address1: '123 Main Street',
            address2: 'Apt 4B',
            state:    'NY',
            zip:      '10001',
        });

        // 4. Select country by visible text
        await formPage.selectCountry('United States');

        // 5. Submit and validate success message
        await formPage.submit();
        const success = await formPage.getSuccessMessage();
        expect(success).toContain('Thanks for contacting us');
    });
});
