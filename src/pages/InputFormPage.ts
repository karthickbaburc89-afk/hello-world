import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

// Note: live page has password/company/address1/address2 fields, not phone/comment as originally specced
interface InputFormData {
    name:     string;
    email:    string;
    password: string;
    company:  string;
    website:  string;
    city:     string;
    address1: string;
    address2: string;
    state:    string;
    zip:      string;
}

export class InputFormPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    async clickInputFormSubmit(): Promise<void> {
        // Locator type 1: getByRole link with exact match
        await this.page.getByRole('link', { name: 'Input Form Submit', exact: true }).click();
        await this.page.waitForLoadState('networkidle');
    }

    async submitEmpty(): Promise<void> {
        // Locator type 5: CSS class selector targeting the selenium playground submit button
        // (avoids matching the chatbot overlay "Schedule Demo" button)
        await this.page.locator('button.selenium_btn').click();
    }

    async getValidationError(): Promise<string> {
        // The form uses HTML5 native validation (required attributes, no novalidate).
        // When an empty submit fires, the browser marks inputs as :invalid synchronously.
        // Wait for the :invalid state to be attached before reading validationMessage.
        await this.page.locator('#seleniumform input:invalid').first().waitFor({ state: 'attached', timeout: 5_000 });
        return this.page.evaluate(() => {
            const el = document.querySelector('#seleniumform input:invalid') as HTMLInputElement | null;
            return el ? el.validationMessage : '';
        });
    }

    async fillForm(data: InputFormData): Promise<void> {
        // Locator type 3: CSS id selectors — matched against the live page DOM
        await this.page.locator('#name').fill(data.name);
        await this.page.locator('#inputEmail4').fill(data.email);
        await this.page.locator('#inputPassword4').fill(data.password);
        await this.page.locator('#company').fill(data.company);
        await this.page.locator('#websitename').fill(data.website);

        // Locator type 2: getByPlaceholder for city, address, state, zip
        await this.page.getByPlaceholder('City').fill(data.city);
        await this.page.getByPlaceholder('Address 1').fill(data.address1);
        await this.page.getByPlaceholder('Address 2').fill(data.address2);
        await this.page.getByPlaceholder('State').fill(data.state);

        // Locator type 3: CSS id selector for zip (placeholder is "Zip code" lowercase-c)
        await this.page.locator('#inputZip').fill(data.zip);
    }

    async selectCountry(countryName: string): Promise<void> {
        // Locator type 4: CSS attribute selector for select element
        // Country options use 2-letter value codes (e.g. "US") but label is "United States"
        await this.page.locator('select[name="country"]').selectOption({ label: countryName });
    }

    async submit(): Promise<void> {
        // Locator type 5: CSS class selector — same targeted button used in submitEmpty
        await this.page.locator('button.selenium_btn').click();
    }

    async getSuccessMessage(): Promise<string> {
        // The success message paragraph uses class "success-msg hidden" initially.
        // After submit the JS sets display:block via jQuery — waitFor visible handles this.
        const successLocator = this.page.locator('.success-msg');
        await successLocator.waitFor({ state: 'visible', timeout: 10_000 });
        return successLocator.innerText();
    }
}
