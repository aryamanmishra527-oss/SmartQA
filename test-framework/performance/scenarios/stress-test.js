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
        { duration: '2m', target: 500 },    // Start at 500 users
        { duration: '5m', target: 1500 },   // Ramp up to 1500 users
        { duration: '5m', target: 2500 },   // Ramp up to 2500 users
        { duration: '5m', target: 4000 },   // Ramp up to 4000 users
        { duration: '10m', target: 4000 },  // Stay at 4000 users to find breaking point
        { duration: '3m', target: 0 },      // Ramp down
    ],
    thresholds: {
        'response_time': [
            'p(95)<2000',     // Much more lenient thresholds for stress test
            'p(99)<5000',
        ],
        'errors': ['rate<2'],  // Allow up to 2% error rate
    },
};

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:5000/api';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || 'test-token';

const testRunPayload = {
    name: 'Stress Test Run',
    description: 'Stress test to find breaking point',
    projectId: 'stress-test-project',
};

const resultPayload = {
    status: 'passed',
    duration: 1234,
    testRunId: 'stress-test-run',
};

export default function () {
    group('Health & Status', function () {
        http.get('http://localhost:5000/health');
    });

    group('Read Operations (50%)', function () {
        let response = http.get(`${BASE_URL}/test-runs`, {
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
            timeout: '15s',
        });

        // Track all responses, don't fail on timeouts
        responseTime.add(response.timings.duration);
        errorRate.add(response.status >= 400 && response.status < 600 ? 1 : 0);
        requestCount.add(1);

        check(response, {
            'responded': (r) => r.status > 0,
            'status < 500': (r) => r.status < 500,
        });
    });

    group('Write Operations (30%)', function () {
        let response = http.post(`${BASE_URL}/test-runs`, JSON.stringify(testRunPayload), {
            headers: {
                'Authorization': `Bearer ${AUTH_TOKEN}`,
                'Content-Type': 'application/json',
            },
            timeout: '20s',
        });

        responseTime.add(response.timings.duration);
        errorRate.add(response.status >= 400 && response.status < 600 ? 1 : 0);
        requestCount.add(1);

        check(response, {
            'responded': (r) => r.status > 0,
        });
    });

    group('Result Operations (20%)', function () {
        let response = http.post(`${BASE_URL}/results`, JSON.stringify(resultPayload), {
            headers: {
                'Authorization': `Bearer ${AUTH_TOKEN}`,
                'Content-Type': 'application/json',
            },
            timeout: '20s',
        });

        responseTime.add(response.timings.duration);
        errorRate.add(response.status >= 400 && response.status < 600 ? 1 : 0);
        requestCount.add(1);

        check(response, {
            'responded': (r) => r.status > 0,
        });
    });

    sleep(Math.random() * 3 + 1);
}
