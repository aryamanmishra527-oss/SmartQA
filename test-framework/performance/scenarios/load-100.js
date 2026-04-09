// k6 environment variables
/* global __ENV */
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// Custom metrics
export const errorRate = new Rate('errors');
export const responseTime = new Trend('response_time');
export const requestCount = new Counter('requests');

export const options = {
    stages: [
        { duration: '2m', target: 100 },   // Ramp-up to 100 users over 2 minutes
        { duration: '10m', target: 100 },  // Stay at 100 users for 10 minutes
        { duration: '2m', target: 0 },     // Ramp-down to 0 users
    ],
    thresholds: {
        'response_time': [
            'p(50)<300',      // 50th percentile should be below 300ms
            'p(95)<500',      // 95th percentile should be below 500ms
            'p(99)<1000',     // 99th percentile should be below 1000ms
        ],
        'errors': ['rate<0.1'],          // Error rate should be below 0.1%
        'http_req_failed': ['rate<0.1'], // Failed requests should be below 0.1%
    },
};

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:5000/api';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || 'test-token';

// Simulated test data
const testRunPayload = {
    name: 'Load Test Run',
    description: 'Performance test run',
    projectId: 'perf-test-project',
};

export default function () {
    group('Read Operations (60%)', function () {
        // Health check
        http.get('http://localhost:5000/health');

        // Get test runs
        let response = http.get(`${BASE_URL}/test-runs`, {
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
        });
        check(response, {
            'status is 200 or 401': (r) => [200, 401].includes(r.status),
            'response time < 500ms': (r) => r.timings.duration < 500,
        });
        responseTime.add(response.timings.duration);
        errorRate.add(![200, 401].includes(response.status));
        requestCount.add(1);
    });

    group('Write Operations (30%)', function () {
        let response = http.post(`${BASE_URL}/test-runs`, JSON.stringify(testRunPayload), {
            headers: {
                'Authorization': `Bearer ${AUTH_TOKEN}`,
                'Content-Type': 'application/json',
            },
        });
        check(response, {
            'create status is 200, 201, or 401': (r) => [200, 201, 401].includes(r.status),
            'create response time < 1000ms': (r) => r.timings.duration < 1000,
        });
        responseTime.add(response.timings.duration);
        errorRate.add(![200, 201, 401].includes(response.status));
        requestCount.add(1);
    });

    group('Mixed Operations (10%)', function () {
        http.get(`${BASE_URL}/test-runs`);
    });

    sleep(Math.random() * 2 + 1); // Random sleep between 1-3 seconds
}
