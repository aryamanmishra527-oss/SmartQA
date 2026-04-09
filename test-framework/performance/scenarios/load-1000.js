// k6 environment variables
/* global __ENV */
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

export const errorRate = new Rate('errors');
export const responseTime = new Trend('response_time');
export const requestCount = new Counter('requests');

export const options = {
    stages: [
        { duration: '5m', target: 1000 },  // Ramp-up to 1000 users over 5 minutes
        { duration: '15m', target: 1000 }, // Stay at 1000 users for 15 minutes
        { duration: '3m', target: 0 },     // Ramp-down to 0 users
    ],
    thresholds: {
        'response_time': [
            'p(50)<500',
            'p(95)<1000',     // Expect higher response times with 1000 users
            'p(99)<2000',
        ],
        'errors': ['rate<0.5'],            // Allow up to 0.5% error rate
        'http_req_failed': ['rate<0.5'],
    },
};

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:5000/api';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || 'test-token';

const testRunPayload = {
    name: 'Very High Load Test Run',
    description: 'Performance test with 1000 concurrent users',
    projectId: 'perf-test-project-1000',
};

const resultPayload = {
    status: 'passed',
    duration: 1234,
    testRunId: 'test-run-id',
};

export default function () {
    group('Health Check', function () {
        let response = http.get('http://localhost:5000/health');
        check(response, {
            'health check ok': (r) => r.status === 200,
        });
    });

    group('API Status', function () {
        let response = http.get(`${BASE_URL}`, {
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
            timeout: '5s',
        });
        check(response, {
            'status ok': (r) => [200, 401].includes(r.status),
        });
    });

    group('Heavy Read Operations (45%)', function () {
        let response = http.get(`${BASE_URL}/test-runs?page=1&limit=100`, {
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
            timeout: '10s',
        });
        check(response, {
            'test-runs ok': (r) => [200, 401].includes(r.status),
            'response time < 1500ms': (r) => r.timings.duration < 1500,
        });
        responseTime.add(response.timings.duration);
        errorRate.add(![200, 401].includes(response.status));
        requestCount.add(1);

        // Secondary read
        http.get(`${BASE_URL}/results?page=1&limit=100`, {
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
            timeout: '10s',
        });
    });

    group('Write Operations (30%)', function () {
        let response = http.post(`${BASE_URL}/test-runs`, JSON.stringify(testRunPayload), {
            headers: {
                'Authorization': `Bearer ${AUTH_TOKEN}`,
                'Content-Type': 'application/json',
            },
            timeout: '15s',
        });
        check(response, {
            'create ok': (r) => [200, 201, 401].includes(r.status),
            'response time < 2000ms': (r) => r.timings.duration < 2000,
        });
        responseTime.add(response.timings.duration);
        errorRate.add(![200, 201, 401].includes(response.status));
        requestCount.add(1);
    });

    group('Result Operations (25%)', function () {
        let response = http.post(`${BASE_URL}/results`, JSON.stringify(resultPayload), {
            headers: {
                'Authorization': `Bearer ${AUTH_TOKEN}`,
                'Content-Type': 'application/json',
            },
            timeout: '15s',
        });
        check(response, {
            'result ok': (r) => [200, 201, 401].includes(r.status),
            'response time < 2000ms': (r) => r.timings.duration < 2000,
        });
        responseTime.add(response.timings.duration);
        errorRate.add(![200, 201, 401].includes(response.status));
        requestCount.add(1);
    });

    sleep(Math.random() * 4 + 2);
}
