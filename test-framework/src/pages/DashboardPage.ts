import { Page, Locator } from '@playwright/test'
import { BasePage } from './BasePage'

/**
 * DashboardPage - Page Object for SmartQA Dashboard
 *
 * Handles dashboard interactions:
 * - Viewing test results
 * - Filtering tests
 * - Accessing reports
 * - Navigation
 */
export class DashboardPage extends BasePage {
    // Top Navigation
    readonly pageHeading: Locator
    readonly userMenu: Locator
    readonly logoutButton: Locator
    readonly settingsButton: Locator

    // Dashboard Content
    readonly statsContainer: Locator
    readonly totalTestsCard: Locator
    readonly passRateCard: Locator
    readonly flakyTestsCard: Locator
    readonly executionTimeCard: Locator

    // Test Results Table
    readonly resultsTable: Locator
    readonly tableRows: Locator
    readonly tableHeader: Locator
    readonly paginationContainer: Locator

    // Filters & Actions
    readonly filterButton: Locator
    readonly searchInput: Locator
    readonly dateRangePicker: Locator
    readonly environmentFilter: Locator
    readonly statusFilter: Locator
    readonly triggerTestButton: Locator

    // Charts & Analytics
    readonly flakyTestsChart: Locator
    readonly trendChart: Locator
    readonly analyticsContainer: Locator

    // Empty States
    readonly emptyState: Locator
    readonly loadingSpinner: Locator

    constructor(page: Page) {
        super(page)

        // Navigation
        this.pageHeading = page.locator('h1')
        this.userMenu = page.locator('[data-testid="user-menu"]')
        this.logoutButton = page.locator('button:has-text("Logout")')
        this.settingsButton = page.locator('button[aria-label="Settings"]')

        // Stats
        this.statsContainer = page.locator('[data-testid="stats-container"]')
        this.totalTestsCard = page.locator('[data-testid="total-tests-card"]')
        this.passRateCard = page.locator('[data-testid="pass-rate-card"]')
        this.flakyTestsCard = page.locator('[data-testid="flaky-tests-card"]')
        this.executionTimeCard = page.locator('[data-testid="execution-time-card"]')

        // Results Table
        this.resultsTable = page.locator('[role="table"]')
        this.tableRows = page.locator('[role="row"]')
        this.tableHeader = page.locator('[role="columnheader"]')
        this.paginationContainer = page.locator('[data-testid="pagination"]')

        // Filters
        this.filterButton = page.locator('button:has-text("Filter")')
        this.searchInput = page.locator('input[placeholder*="Search"]')
        this.dateRangePicker = page.locator('[data-testid="date-range-picker"]')
        this.environmentFilter = page.locator('[data-testid="environment-filter"]')
        this.statusFilter = page.locator('[data-testid="status-filter"]')
        this.triggerTestButton = page.locator('button:has-text("Trigger Test")')

        // Charts
        this.flakyTestsChart = page.locator('[data-testid="flaky-tests-chart"]')
        this.trendChart = page.locator('[data-testid="trend-chart"]')
        this.analyticsContainer = page.locator('[data-testid="analytics-container"]')

        // States
        this.emptyState = page.locator('[data-testid="empty-state"]')
        this.loadingSpinner = page.locator('[role="progressbar"]')
    }

    /**
     * Navigate to dashboard
     */
    async goto(): Promise<void> {
        await super.goto('/dashboard')
        await this.waitForElement(this.pageHeading)
    }

    /**
     * Verify dashboard is loaded
     */
    async isLoaded(): Promise<boolean> {
        return this.isVisible(this.statsContainer)
    }

    /**
     * Wait for dashboard to fully load
     */
    async waitForLoadComplete(): Promise<void> {
        await this.waitForElement(this.statsContainer)
        await this.waitForElementHidden(this.loadingSpinner)
    }

    /**
     * Get dashboard title
     */
    async getPageTitle(): Promise<string> {
        return this.getText(this.pageHeading)
    }

    /**
     * Click trigger test button
     */
    async clickTriggerTest(): Promise<void> {
        await this.click(this.triggerTestButton)
    }

    /**
     * Open user menu
     */
    async openUserMenu(): Promise<void> {
        await this.click(this.userMenu)
    }

    /**
     * Logout from dashboard
     */
    async logout(): Promise<void> {
        await this.openUserMenu()
        await this.click(this.logoutButton)
        await this.page.waitForURL('**/login')
    }

    /**
     * Open settings
     */
    async openSettings(): Promise<void> {
        await this.click(this.settingsButton)
    }

    /**
     * Get total tests count from card
     */
    async getTotalTestsCount(): Promise<string> {
        return this.getText(this.totalTestsCard)
    }

    /**
     * Get pass rate percentage
     */
    async getPassRate(): Promise<string> {
        return this.getText(this.passRateCard)
    }

    /**
     * Get flaky tests count
     */
    async getFlakyTestsCount(): Promise<string> {
        return this.getText(this.flakyTestsCard)
    }

    /**
     * Get execution time
     */
    async getExecutionTime(): Promise<string> {
        return this.getText(this.executionTimeCard)
    }

    /**
     * Verify all stat cards are visible
     */
    async areStatCardsVisible(): Promise<boolean> {
        const total = await this.isVisible(this.totalTestsCard)
        const rate = await this.isVisible(this.passRateCard)
        const flaky = await this.isVisible(this.flakyTestsCard)
        const time = await this.isVisible(this.executionTimeCard)

        return total && rate && flaky && time
    }

    /**
     * Get number of test results in table
     */
    async getTestResultsCount(): Promise<number> {
        return this.countElements(this.tableRows)
    }

    /**
     * Search for test
     */
    async searchForTest(testName: string): Promise<void> {
        await this.fill(this.searchInput, testName)
        await this.page.waitForLoadState('networkidle')
    }

    /**
     * Filter by environment
     */
    async filterByEnvironment(environment: string): Promise<void> {
        await this.click(this.environmentFilter)
        await this.click(this.page.locator(`text="${environment}"`))
        await this.page.waitForLoadState('networkidle')
    }

    /**
     * Filter by status
     */
    async filterByStatus(status: string): Promise<void> {
        await this.click(this.statusFilter)
        await this.click(this.page.locator(`text="${status}"`))
        await this.page.waitForLoadState('networkidle')
    }

    /**
     * Click on filter button
     */
    async openFilters(): Promise<void> {
        await this.click(this.filterButton)
    }

    /**
     * Verify flaky tests chart is visible
     */
    async isFlakyTestsChartVisible(): Promise<boolean> {
        return this.isVisible(this.flakyTestsChart)
    }

    /**
     * Verify trend chart is visible
     */
    async isTrendChartVisible(): Promise<boolean> {
        return this.isVisible(this.trendChart)
    }

    /**
     * Verify analytics section is visible
     */
    async isAnalyticsVisible(): Promise<boolean> {
        return this.isVisible(this.analyticsContainer)
    }

    /**
     * Verify empty state is shown
     */
    async isEmptyStateShown(): Promise<boolean> {
        return this.isVisible(this.emptyState)
    }

    /**
     * Get pagination info
     */
    async getPaginationInfo(): Promise<string> {
        return this.getText(this.paginationContainer)
    }

    /**
     * Click next page button
     */
    async goToNextPage(): Promise<void> {
        const nextButton = this.page.locator('button:has-text("Next")')
        await this.click(nextButton)
        await this.page.waitForLoadState('networkidle')
    }

    /**
     * Click previous page button
     */
    async goToPreviousPage(): Promise<void> {
        const prevButton = this.page.locator('button:has-text("Previous")')
        await this.click(prevButton)
        await this.page.waitForLoadState('networkidle')
    }

    /**
     * Click on test result row
     */
    async clickTestResult(testName: string): Promise<void> {
        const testRow = this.page.locator(`[data-testid="test-row-${testName}"]`)
        await this.click(testRow)
    }

    /**
     * Get column header names
     */
    async getColumnHeaders(): Promise<string[]> {
        const headers = await this.page.locator('[role="columnheader"]').allTextContents()
        return headers
    }

    /**
     * Verify dashboard is loaded with all key elements
     */
    async verifyDashboardLayout(): Promise<boolean> {
        const hasStats = await this.areStatCardsVisible()
        const hasTable = await this.isVisible(this.resultsTable)
        const hasCharts = await this.isAnalyticsVisible()

        return hasStats && hasTable && hasCharts
    }

    /**
     * Complete login and navigate to dashboard
     */
    async navigateFromLogin(): Promise<void> {
        await this.page.waitForURL('**/dashboard', { timeout: 10000 })
        await this.waitForLoadComplete()
    }

    /**
     * Refresh dashboard data
     */
    async refreshData(): Promise<void> {
        const refreshButton = this.page.locator('button[aria-label="Refresh"]')
        await this.click(refreshButton)
        await this.waitForLoadComplete()
    }

    /**
     * Wait for table to load with data
     */
    async waitForTableToLoad(): Promise<void> {
        await this.waitForElement(this.resultsTable)
        await this.waitForElementHidden(this.loadingSpinner)
    }
}
