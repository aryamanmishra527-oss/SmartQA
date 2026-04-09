import { chromium } from 'playwright'
import * as fs from 'fs'
import * as path from 'path'

/**
 * SmartQA Global Setup
 *
 * Executed before all tests
 * Handles:
 * - Database initialization
 * - Test user creation
 * - Authentication token generation
 * - Environment setup
 * - Browser state storage
 */

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000'
const STORAGE_STATE_FILE = path.join(process.cwd(), 'test-framework', 'state.json')

export async function globalSetup() {


    try {
        // Step 1: Wait for API to be ready

        await waitForAPI()


        // Step 2: Initialize database

        await initializeDatabase()


        // Step 3: Create test users

        const users = await createTestUsers()


        // Step 4: Generate authentication tokens

        const tokens = await generateAuthTokens(users)


        // Step 5: Setup browser state

        await setupBrowserAuthState(tokens.admin)


        // Step 6: Create test projects

        const projects = await createTestProjects()


        // Step 7: Setup test data

        await setupTestData(projects, users)


        // Step 8: Store setup metadata

        await storeSetupMetadata({
            timestamp: new Date().toISOString(),
            apiUrl: API_BASE_URL,
            users: users.map((u) => (u as { id: string }).id),
            projects: projects.map((p) => (p as { id: string }).id),
            tokens,
        })



    } catch (error) {
        console.error('❌ Global Setup Failed:', error)
        throw error
    }
}

/**
 * Wait for API server to be ready
 */
async function waitForAPI(maxRetries: number = 30): Promise<void> {
    for (let i = 0; i < maxRetries; i++) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/health`)
            if (response.ok) {
                return
            }
        } catch (error) {
            // Server not ready yet
        }

        if (i < maxRetries - 1) {
            await new Promise((resolve) => setTimeout(resolve, 1000))
        }
    }

    throw new Error(`API server at ${API_BASE_URL} did not become ready in time`)
}

/**
 * Initialize database
 */
async function initializeDatabase(): Promise<void> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/admin/db/init`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        })

        if (!response.ok) {
            throw new Error(`Database initialization failed: ${response.statusText}`)
        }
    } catch (error) {
        console.warn('Database initialization skipped (endpoint may not exist):', (error as Error).message)
    }
}

/**
 * Create test users
 */
async function createTestUsers(): Promise<unknown[]> {
    const testUsers = [
        {
            username: 'admin_test',
            email: 'admin@test.com',
            password: 'AdminPassword123!',
            role: 'admin',
        },
        {
            username: 'user_test',
            email: 'user@test.com',
            password: 'UserPassword123!',
            role: 'user',
        },
        {
            username: 'guest_test',
            email: 'guest@test.com',
            password: 'GuestPassword123!',
            role: 'guest',
        },
    ]

    const createdUsers: unknown[] = []

    for (const user of testUsers) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(user),
            })

            if (response.ok) {
                const createdUser = await response.json()
                createdUsers.push(createdUser)
            }
        } catch (error) {
            console.warn(`Failed to create user ${user.username}:`, (error as Error).message)
        }
    }

    return createdUsers
}

/**
 * Generate authentication tokens
 */
async function generateAuthTokens(users: unknown[]): Promise<Record<string, string>> {
    const tokens: Record<string, string> = {}

    for (const user of users) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: (user as { email: string }).email,
                    password: (user as { password: string }).password,
                }),
            })

            if (response.ok) {
                const data = await response.json()
                tokens[(user as { role: string }).role] = data.token
            }
        } catch (error) {
            console.warn(`Failed to generate token for ${(user as { email: string }).email}:`, (error as Error).message)
        }
    }

    return tokens
}

/**
 * Setup browser authentication state
 */
async function setupBrowserAuthState(_adminToken: string): Promise<void> {
    const browser = await chromium.launch()
    const context = await browser.newContext()
    const page = await context.newPage()

    try {
        // Navigate to login page
        await page.goto('http://localhost:5173/login')

        // Fill login form
        await page.fill('input[name="email"]', 'admin@test.com')
        await page.fill('input[name="password"]', 'AdminPassword123!')

        // Submit form
        await page.click('button[type="submit"]')

        // Wait for navigation
        await page.waitForURL('http://localhost:5173/dashboard', { timeout: 10000 })

        // Save storage state
        await context.storageState({ path: STORAGE_STATE_FILE })
    } catch (error) {
        console.warn('Browser authentication state setup skipped:', (error as Error).message)
    } finally {
        await browser.close()
    }
}

/**
 * Create test projects
 */
async function createTestProjects(): Promise<unknown[]> {
    const projects = [
        {
            name: 'SmartQA Test Project',
            description: 'Main test project for SmartQA framework',
            key: 'SQA',
        },
        {
            name: 'E2E Testing',
            description: 'End-to-end testing project',
            key: 'E2E',
        },
        {
            name: 'API Testing',
            description: 'API testing project',
            key: 'API',
        },
    ]

    const createdProjects: unknown[] = []

    for (const project of projects) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/projects`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${process.env.ADMIN_TOKEN || ''}`,
                },
                body: JSON.stringify(project),
            })

            if (response.ok) {
                const createdProject = await response.json()
                createdProjects.push(createdProject)
            }
        } catch (error) {
            console.warn(`Failed to create project ${project.name}:`, (error as Error).message)
        }
    }

    return createdProjects
}

/**
 * Setup test data (test suites, tests, etc.)
 */
async function setupTestData(projects: unknown[], _users: unknown[]): Promise<void> {
    for (const project of projects) {
        try {
            // Create test suites
            await fetch(`${API_BASE_URL}/api/projects/${(project as { id: string }).id}/suites`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${process.env.ADMIN_TOKEN || ''}`,
                },
                body: JSON.stringify({
                    name: 'Authentication Tests',
                    description: 'Tests for authentication functionality',
                }),
            })

            // Create test cases
            await fetch(`${API_BASE_URL}/api/projects/${(project as { id: string }).id}/tests`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${process.env.ADMIN_TOKEN || ''}`,
                },
                body: JSON.stringify({
                    name: 'Login with valid credentials',
                    description: 'Test login with valid email and password',
                    suiteId: 1, // Example suite ID
                }),
            })
        } catch (error) {
            console.warn(`Failed to setup test data for project ${(project as { id: string }).id}:`, (error as Error).message)
        }
    }
}

/**
 * Store setup metadata
 */
async function storeSetupMetadata(metadata: Record<string, unknown>): Promise<void> {
    const setupDir = path.join(process.cwd(), 'test-framework', '.setup')

    if (!fs.existsSync(setupDir)) {
        fs.mkdirSync(setupDir, { recursive: true })
    }

    const metadataFile = path.join(setupDir, 'metadata.json')
    fs.writeFileSync(metadataFile, JSON.stringify(metadata, null, 2))

    // Also store individual pieces for easy access
    const tokensFile = path.join(setupDir, 'tokens.json')
    fs.writeFileSync(tokensFile, JSON.stringify(metadata.tokens, null, 2))

    const usersFile = path.join(setupDir, 'users.json')
    fs.writeFileSync(usersFile, JSON.stringify(metadata.users, null, 2))

    const projectsFile = path.join(setupDir, 'projects.json')
    fs.writeFileSync(projectsFile, JSON.stringify(metadata.projects, null, 2))
}

export default globalSetup
