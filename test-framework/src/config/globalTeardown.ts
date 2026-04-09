import * as fs from 'fs'
import * as path from 'path'

/**
 * SmartQA Global Teardown
 *
 * Executed after all tests
 * Handles:
 * - Test data cleanup
 * - Resource cleanup
 * - Report generation
 * - Artifacts archival
 * - Test result aggregation
 */

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000'
const SETUP_DIR = path.join(process.cwd(), 'test-framework', '.setup')
const RESULTS_DIR = path.join(process.cwd(), 'test-framework', 'test-results')

export async function globalTeardown() {


    try {
        // Step 1: Archive test results

        await archiveTestResults()


        // Step 2: Generate summary report

        await generateSummaryReport()


        // Step 3: Cleanup test data

        await cleanupTestData()


        // Step 4: Delete test projects

        await deleteTestProjects()


        // Step 5: Delete test users

        await deleteTestUsers()


        // Step 6: Cleanup temporary files

        await cleanupTemporaryFiles()


        // Step 7: Generate final report

        await generateFinalReport()



    } catch (error) {
        console.error('⚠️  Global Teardown Warning:', error)
        // Don't throw here - teardown should not fail the test suite
    }
}

/**
 * Archive test results
 */
async function archiveTestResults(): Promise<void> {
    try {
        if (!fs.existsSync(RESULTS_DIR)) {

            return
        }

        const archiveDir = path.join(process.cwd(), 'test-framework', '.archives')
        if (!fs.existsSync(archiveDir)) {
            fs.mkdirSync(archiveDir, { recursive: true })
        }

        const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0]
        const archivePath = path.join(archiveDir, `results-${timestamp}`)

        // Create backup of results
        if (fs.existsSync(path.join(RESULTS_DIR, 'results.json'))) {
            if (!fs.existsSync(archivePath)) {
                fs.mkdirSync(archivePath, { recursive: true })
            }

            fs.copyFileSync(
                path.join(RESULTS_DIR, 'results.json'),
                path.join(archivePath, 'results.json')
            )
        }


    } catch (error) {
        console.warn('Failed to archive test results:', (error as Error).message)
    }
}

/**
 * Generate summary report
 */
async function generateSummaryReport(): Promise<void> {
    try {
        const resultsFile = path.join(RESULTS_DIR, 'results.json')

        if (!fs.existsSync(resultsFile)) {

            return
        }

        const results = JSON.parse(fs.readFileSync(resultsFile, 'utf-8'))

        const summary = {
            timestamp: new Date().toISOString(),
            totalTests: results.stats?.expected || 0,
            passedTests: (results.stats?.expected || 0) - (results.stats?.unexpected || 0),
            failedTests: results.stats?.unexpected || 0,
            skippedTests: results.stats?.skipped || 0,
            duration: results.stats?.duration || 0,
            passRate:
                ((((results.stats?.expected || 0) - (results.stats?.unexpected || 0)) / (results.stats?.expected || 1)) * 100).toFixed(2) + '%',
        }

        const summaryFile = path.join(RESULTS_DIR, 'summary.json')
        fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2))



    } catch (error) {
        console.warn('Failed to generate summary report:', (error as Error).message)
    }
}

/**
 * Cleanup test data
 */
async function cleanupTestData(): Promise<void> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/admin/cleanup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        })

        if (!response.ok) {
            console.warn(`Cleanup endpoint returned status: ${response.status}`)
        }
    } catch (error) {
        console.warn('Failed to cleanup test data:', (error as Error).message)
    }
}

/**
 * Delete test projects
 */
async function deleteTestProjects(): Promise<void> {
    try {
        const projectsFile = path.join(SETUP_DIR, 'projects.json')

        if (!fs.existsSync(projectsFile)) {
            return
        }

        const projects = JSON.parse(fs.readFileSync(projectsFile, 'utf-8'))

        for (const projectId of projects) {
            try {
                await fetch(`${API_BASE_URL}/api/projects/${projectId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${process.env.ADMIN_TOKEN || ''}`,
                    },
                })
            } catch (error) {
                console.warn(`Failed to delete project ${projectId}:`, (error as Error).message)
            }
        }
    } catch (error) {
        console.warn('Failed to delete test projects:', (error as Error).message)
    }
}

/**
 * Delete test users
 */
async function deleteTestUsers(): Promise<void> {
    try {
        const usersFile = path.join(SETUP_DIR, 'users.json')

        if (!fs.existsSync(usersFile)) {
            return
        }

        const users = JSON.parse(fs.readFileSync(usersFile, 'utf-8'))

        for (const userId of users) {
            try {
                await fetch(`${API_BASE_URL}/api/users/${userId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${process.env.ADMIN_TOKEN || ''}`,
                    },
                })
            } catch (error) {
                console.warn(`Failed to delete user ${userId}:`, (error as Error).message)
            }
        }
    } catch (error) {
        console.warn('Failed to delete test users:', (error as Error).message)
    }
}

/**
 * Cleanup temporary files
 */
async function cleanupTemporaryFiles(): Promise<void> {
    try {
        const tempPaths = [
            path.join(process.cwd(), 'test-framework', 'state.json'),
            path.join(process.cwd(), 'test-framework', '.test-cache'),
        ]

        for (const tempPath of tempPaths) {
            if (fs.existsSync(tempPath)) {
                if (fs.statSync(tempPath).isDirectory()) {
                    fs.rmSync(tempPath, { recursive: true })
                } else {
                    fs.unlinkSync(tempPath)
                }
            }
        }


    } catch (error) {
        console.warn('Failed to cleanup temporary files:', (error as Error).message)
    }
}

/**
 * Generate final report
 */
async function generateFinalReport(): Promise<void> {
    try {
        const reportDir = path.join(process.cwd(), 'test-framework', 'reports')

        if (!fs.existsSync(reportDir)) {
            fs.mkdirSync(reportDir, { recursive: true })
        }

        const timestamp = new Date().toISOString()
        const reportFile = path.join(reportDir, `teardown-report-${timestamp.split('T')[0]}.json`)

        const report = {
            timestamp,
            status: 'completed',
            actions: [
                'archived_results',
                'generated_summary',
                'cleaned_test_data',
                'deleted_projects',
                'deleted_users',
                'cleaned_temp_files',
            ],
        }

        fs.writeFileSync(reportFile, JSON.stringify(report, null, 2))


    } catch (error) {
        console.warn('Failed to generate final report:', (error as Error).message)
    }
}

export default globalTeardown
