# Playwright 101 Assignment — Design Spec

**Date:** 2026-06-08  
**Project:** playwright-101  
**Scope:** Implement 3 automated test scenarios for TestMu AI's Selenium Playground, running in parallel on 2 cloud browser/OS combinations.

---

## 1. Requirements Summary

| Requirement | Detail |
|---|---|
| Test Scenarios | TC-SF-001 (Simple Form Demo), TC-SS-002 (Drag & Drop Sliders), TC-IF-003 (Input Form Submit) |
| Target URL | https://www.testmuai.com/selenium-playground/ |
| Execution | Parallel on TestMu AI cloud grid |
| Browser matrix | Windows 10 + Chrome, macOS Catalina + Firefox |
| Locators | Minimum 3 distinct locator strategies |
| Artifacts | Network logs, video, screenshot, console logs enabled |
| Pattern | Page Object Model (POM) with BasePage |

---

## 2. Architecture

### Cloud Integration Strategy
A custom Playwright fixture (`src/fixtures/index.ts`) exports a `test` object that overrides the `browser` fixture. When `TESTMU_USERNAME` is set in the environment, the fixture connects to TestMu AI's WebSocket endpoint; otherwise it launches a local browser. All test files import `{ test, expect }` from the fixture, so tests are identical for local and cloud runs.

```
TESTMU_USERNAME set?
  YES → chromium/firefox.connect(wsEndpoint)   ← TestMu AI cloud
  NO  → default Playwright local launch
```

### Directory Structure
```
src/
├── fixtures/
│   └── index.ts          # custom test object; cloud vs local browser
├── pages/
│   ├── BasePage.ts        # navigate(path), waitForLoad() shared helpers
│   ├── SimpleFormPage.ts  # clickSimpleFormDemo(), enterMessage(), getDisplayedMessage()
│   ├── SliderPage.ts      # clickDragDropSliders(), dragSliderTo(value), getSliderValue()
│   └── InputFormPage.ts   # clickInputFormSubmit(), submitEmpty(), fillForm(), getError(), getSuccess()
└── tests/
    ├── TC-SF-001-simple-form-demo.spec.ts
    ├── TC-SS-002-drag-drop-sliders.spec.ts
    └── TC-IF-003-input-form-submit.spec.ts

playwright.config.ts   — testDir: ./src/tests, 2 projects, artifacts on
.env                   — TESTMU_USERNAME, TESTMU_ACCESS_KEY, BASE_URL
package.json           — "test": "npx playwright test"
```

---

## 3. Playwright Config

**`playwright.config.ts`** defines two projects:

| Project name | OS | Browser | Caps |
|---|---|---|---|
| `Windows Chrome` | Windows 10 | chrome (latest) | network, video, screenshot, console |
| `macOS Firefox` | macOS Catalina | firefox (latest) | network, video, screenshot, console |

Global `use` block:
- `screenshot: 'on'` — captures screenshot for every test
- `video: 'on'` — records video for every test
- `trace: 'on'` — captures trace for every test
- `baseURL` from `BASE_URL` env var

The wsEndpoint is built in `playwright.config.ts` as:
```
wss://${TESTMU_USERNAME}:${TESTMU_ACCESS_KEY}@hub.testmuai.com/playwright?caps=<base64(capabilities)>
```
Each project passes its capability JSON (OS + browser + artifact flags) base64-encoded as a query param.

---

## 4. Page Objects

### BasePage
- `constructor(page: Page)`
- `navigate(path = '')` — navigates to `BASE_URL + path`; called with no args to go to the playground root
- `waitForLoad()` — waits for `networkidle`

### SimpleFormPage extends BasePage
Methods:
- `clickSimpleFormDemo()` — clicks the "Simple Form Demo" link on the playground
- `enterMessage(text: string)` — types into the "Enter Message" input
- `clickGetCheckedValue()` — clicks the "Get Checked Value" button
- `getDisplayedMessage()` — returns text from the "Your Message:" output panel

### SliderPage extends BasePage
Methods:
- `clickDragDropSliders()` — clicks the "Drag & Drop Sliders" link
- `dragDefaultSliderTo(targetValue: number)` — locates the "Default value 15" slider and drags it to `targetValue` using mouse events
- `getSliderValue()` — reads the current value from the range output element

### InputFormPage extends BasePage
Methods:
- `clickInputFormSubmit()` — clicks the "Input Form Submit" link
- `submitEmpty()` — clicks the Submit button without filling any field
- `getValidationError()` — returns the validation error message text
- `fillForm(data: FormData)` — fills Name, Email, Website, Comment; selects Country
- `selectCountry(name: string)` — selects from the Country dropdown by visible text
- `submit()` — clicks the Submit button
- `getSuccessMessage()` — returns the success banner text

---

## 5. Test Scenarios

### TC-SF-001 — Simple Form Demo
```
1. Open BASE_URL
2. Click "Simple Form Demo"
3. Assert page.url() contains "simple-form-demo"
4. const message = "Welcome to TestMu AI"
5. enterMessage(message)
6. clickGetCheckedValue()
7. Assert getDisplayedMessage() === message
```

### TC-SS-002 — Drag & Drop Sliders
```
1. Open BASE_URL
2. Click "Drag & Drop Sliders"
3. dragDefaultSliderTo(95)
4. Assert getSliderValue() === "95"
```

Slider drag implementation: get bounding box of the `<input type="range">` with initial value 15, compute pixel offset for value 95 based on min/max/width, use `page.mouse` down→move→up.

### TC-IF-003 — Input Form Submit
```
1. Open BASE_URL
2. Click "Input Form Submit"
3. submitEmpty()
4. Assert getValidationError() contains "Please fill in the fields"
5. fillForm({ name, email, phone, city, address, state, zip, website, description })
6. selectCountry("United States")
7. submit()
8. Assert getSuccessMessage() contains "Thanks for contacting us"
```

---

## 6. Locator Strategy (≥3 required)

| Locator type | Used where |
|---|---|
| `page.getByRole('link', { name })` | Playground navigation links |
| `page.getByPlaceholder(text)` | Text inputs (Enter Message, Name, Email, etc.) |
| `page.locator('input[type="range"]')` | Slider element |
| `page.locator('select#country')` | Country dropdown |
| `page.getByRole('button', { name })` | Get Checked Value, Submit buttons |
| `page.getByText(text)` | Success / error message assertions |

---

## 7. Environment Variables

```env
# TestMu AI cloud credentials
TESTMU_USERNAME=<your-testmuai-username>
TESTMU_ACCESS_KEY=<your-testmuai-access-key>

# Test target
BASE_URL=https://www.testmuai.com/selenium-playground/

# Viewport
VIEWPORT_WIDTH=1280
VIEWPORT_HEIGHT=720
```

`TESTMU_USERNAME` and `TESTMU_ACCESS_KEY` are placeholders — the user fills these in before running on cloud.

---

## 8. Artifacts

All artifact settings are in the global `use` block of `playwright.config.ts`. The TestMu AI capabilities object also includes `network: true`, `video: true`, `screenshot: true`, `console: true` to ensure the platform captures them server-side as well.

---

## 9. package.json Script Fix

```json
"scripts": {
  "test": "npx playwright test",
  "test:report": "npx playwright show-report"
}
```

---

## 10. Out of Scope

- No application code — this is test automation only
- No CI/CD pipeline configuration
- No retry logic beyond Playwright's built-in `retries` config
