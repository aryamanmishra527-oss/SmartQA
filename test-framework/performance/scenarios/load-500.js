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
        { duration: '3m', target: 500 },   // Ramp-up to 500 users over 3 minutes
        { duration: '15m', target: 500 },  // Stay at 500 users for 15 minutes
        { duration: '2m', target: 0 },     // Ramp-down to 0 users
    ],
    thresholds: {
        'response_time': [
            'p(50)<400',
            'p(95)<700',      // Expect higher response times with 500 users
            'p(99)<1500',
        ],
        'errors': ['rate<0.1'],
        'http_req_failed': ['rate<0.1'],
    },
};

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:5000/api';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || 'test-token';

const testRunPayload = {
    name: 'High Load Test Run',
    description: 'Performance test with 500 concurrent users',
    projectId: 'perf-test-project-500',
};

const resultPayload = {
    status: 'passed',
    duration: 1234,
    testRunId: 'test-run-id',
};

export default function () {
    group('Health & Status', function () {
        http.get('http://localhost:5000/health');

        let response = http.get(`${BASE_URL}`, {
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
        });
        check(response, {
            'api status ok': (r) => [200, 401].includes(r.status),
        });
    });

    group('Read Test Runs (40%)', function () {
        let response = http.get(`${BASE_URL}/test-runs?page=1&limit=50`, {
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
        });
        check(response, {
            'get test-runs status ok': (r) => [200, 401].includes(r.status),
            'response time < 800ms': (r) => r.timings.duration < 800,
        });
        responseTime.add(response.timings.duration);
        errorRate.add(![200, 401].includes(response.status));
        requestCount.add(1);
    });

    group('Read Results (25%)', function () {
        let response = http.get(`${BASE_URL}/results?page=1&limit=50`, {
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
        });
        check(response, {
            'get results status ok': (r) => [200, 401].includes(r.status),
            'response time < 800ms': (r) => r.timings.duration < 800,
        });
        responseTime.add(response.timings.duration);
        errorRate.add(![200, 401].includes(response.status));
        requestCount.add(1);
    });

    group('Create Test Runs (20%)', function () {
        let response = http.post(`${BASE_URL}/test-runs`, JSON.stringify(testRunPayload), {
            headers: {
                'Authorization': `Bearer ${AUTH_TOKEN}`,
                'Content-Type': 'application/json',
            },
        });
        check(response, {
            'create status ok': (r) => [200, 201, 401].includes(r.status),
            'response time < 1500ms': (r) => r.timings.duration < 1500,
        });
        responseTime.add(response.timings.duration);
        errorRate.add(![200, 201, 401].includes(response.status));
        requestCount.add(1);
    });

    group('Create Results (15%)', function () {
        let response = http.post(`${BASE_URL}/results`, JSON.stringify(resultPayload), {
            headers: {
                'Authorization': `Bearer ${AUTH_TOKEN}`,
                'Content-Type': 'application/json',
            },
        });
        check(response, {
            'create result status ok': (r) => [200, 201, 401].includes(r.status),
            'response time < 1500ms': (r) => r.timings.duration < 1500,
        });
        responseTime.add(response.timings.duration);
        errorRate.add(![200, 201, 401].includes(response.status));
        requestCount.add(1);
    });

    sleep(Math.random() * 3 + 1);
}
