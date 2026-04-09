import { defineConfig, devices } from '@playwright/test'

/**
 * SmartQA Playwright Configuration
 * Supports parallel execution, retries, and Allure reporting
 */
export default defineConfig({
    testDir: './tests/ui',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : 4,
    reporter: [
        ['html', { outputFolder: 'playwright-report' }],
        ['allure-playwright'],
        ['json', { outputFile: 'test-results/results.json' }],
    ],
    use: {
        baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
        },
        {
            name: 'webkit',
            use: { ...devices['Desktop Safari'] },
        },
    ],

    // webServer: {
    //   command: 'npm run dev --workspace=frontend',
    //   url: 'http://localhost:5173',
    //   reuseExistingServer: !process.env.CI,
    // },

    timeout: 30000,
    expect: {
        timeout: 5000,
    },
})
