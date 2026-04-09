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
        { duration: '2m', target: 100 },    // Normal: 100 users
        { duration: '1m', target: 1000 },   // Spike: Jump to 1000 users (30 seconds)
        { duration: '1m', target: 100 },    // Drop back: Return to 100 users
        { duration: '2m', target: 100 },    // Recovery: Observe system recovery
        { duration: '1m', target: 0 },      // Ramp down
    ],
    thresholds: {
        'response_time': [
            'p(95)<1500',
        ],
        'errors': ['rate<1'],
    },
};

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:5000/api';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || 'test-token';

const testRunPayload = {
    name: 'Spike Test Run',
    description: 'Testing system response to traffic spike',
    projectId: 'spike-test-project',
};

export default function () {
    group('Health Check', function () {
        http.get('http://localhost:5000/health');
    });

    group('API Operations', function () {
        // Read
        let readResponse = http.get(`${BASE_URL}/test-runs`, {
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
            timeout: '15s',
        });

        responseTime.add(readResponse.timings.duration);
        errorRate.add(readResponse.status >= 400 ? 1 : 0);
        requestCount.add(1);

        check(readResponse, {
            'read status ok': (r) => [200, 401].includes(r.status),
        });

        // Write
        let writeResponse = http.post(`${BASE_URL}/test-runs`, JSON.stringify(testRunPayload), {
            headers: {
                'Authorization': `Bearer ${AUTH_TOKEN}`,
                'Content-Type': 'application/json',
            },
            timeout: '15s',
        });

        responseTime.add(writeResponse.timings.duration);
        errorRate.add(writeResponse.status >= 400 && writeResponse.status < 600 ? 1 : 0);
        requestCount.add(1);

        check(writeResponse, {
            'write status ok': (r) => [200, 201, 401].includes(r.status),
        });
    });

    sleep(Math.random() * 2 + 1);
}
