// k6 environment variables
/* global __ENV */
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend, Counter, Gauge } from 'k6/metrics';

// Custom metrics
export const errorRate = new Rate('errors');
export const responseTime = new Trend('response_time');
export const requestCount = new Counter('requests');
export const activeConnections = new Gauge('active_connections');

// Configuration
export const options = {
    stages: [
        { duration: '1m', target: 10 },    // Ramp-up to 10 users
        { duration: '5m', target: 10 },    // Stay at 10 users
        { duration: '1m', target: 0 },     // Ramp-down
    ],
    thresholds: {
        'response_time': ['p(95)<500', 'p(99)<1000'],
        'errors': ['rate<0.1'],
        'http_req_failed': ['rate<0.1'],
    },
    ext: {
        loadimpact: {
            projectID: 3385000,
            name: 'SmartQA Baseline Test'
        }
    }
};

// Base URL from environment or default
const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:5000/api';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || 'test-token';

export default function () {
    group('Health Check', function () {
        let response = http.get(`http://localhost:5000/health`);
        check(response, {
            'health check status is 200': (r) => r.status === 200,
            'health check response time < 200ms': (r) => r.timings.duration < 200,
        });
        errorRate.add(response.status !== 200);
        responseTime.add(response.timings.duration);
        requestCount.add(1);
    });

    group('API Status', function () {
        let response = http.get(`${BASE_URL}`);
        check(response, {
            'api status is 200': (r) => r.status === 200,
            'api response includes version': (r) => r.body.includes('version'),
            'api response time < 300ms': (r) => r.timings.duration < 300,
        });
        errorRate.add(response.status !== 200);
        responseTime.add(response.timings.duration);
        requestCount.add(1);
    });

    group('Get Test Runs', function () {
        let params = {
            headers: {
                'Authorization': `Bearer ${AUTH_TOKEN}`,
                'Content-Type': 'application/json',
            },
        };

        let response = http.get(`${BASE_URL}/test-runs`, params);
        check(response, {
            'get test-runs status is 200 or 401': (r) => [200, 401].includes(r.status),
            'get test-runs response time < 500ms': (r) => r.timings.duration < 500,
        });
        errorRate.add(![200, 401].includes(response.status));
        responseTime.add(response.timings.duration);
        requestCount.add(1);
    });

    sleep(1);
}
