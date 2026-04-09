# Phase 4: Performance Testing Guide

**Status**: 🚀 **READY TO EXECUTE**
**Date**: April 2, 2026

---

## Quick Start

### Prerequisites

Before running performance tests, ensure:

1. **Backend API running**

   ```bash
   cd c:\SmartQA\backend
   npm run dev
   ```

2. **k6 installed globally or locally**

   ```bash
   npm install -g k6
   # OR for local installation
   npm install --save-dev k6
   ```

3. **MongoDB running**
   ```bash
   docker run -d -p 27017:27017 \
     -e MONGO_INITDB_ROOT_USERNAME=admin \
     -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
     mongo:7.0
   ```

---

## Running Performance Tests

### 1. Baseline Test (Small Load)

**Purpose**: Establish baseline performance with minimal load

**Command**:

```bash
cd c:\SmartQA\test-framework
k6 run performance/scenarios/baseline.js
```

**Expected Results**:

- 10 concurrent users
- ~200 req/s throughput
- p95 response time: ~150ms
- Error rate: 0%

**Duration**: ~7 minutes

---

### 2. Load Test - 100 Users

**Purpose**: Test normal operation with expected load

**Command**:

```bash
k6 run performance/scenarios/load-100.js --vus 100 --duration 10m
```

**Expected Results**:

- 100 concurrent users
- ~2000 req/s throughput
- p95 response time: ~300-500ms
- Error rate: 0-0.1%

**Duration**: ~14 minutes

---

### 3. Load Test - 500 Users

**Purpose**: Test high traffic scenario

**Command**:

```bash
k6 run performance/scenarios/load-500.js --vus 500 --duration 15m
```

**Expected Results**:

- 500 concurrent users
- ~8000 req/s throughput
- p95 response time: ~500-700ms
- Error rate: 0-0.1%

**Duration**: ~20 minutes

---

### 4. Load Test - 1000 Users

**Purpose**: Test maximum expected load

**Command**:

```bash
k6 run performance/scenarios/load-1000.js --vus 1000 --duration 15m
```

**Expected Results**:

- 1000 concurrent users
- ~12000 req/s throughput
- p95 response time: ~600-1000ms
- Error rate: 0-0.5%

**Duration**: ~23 minutes

---

### 5. Stress Test

**Purpose**: Find breaking point

**Command**:

```bash
k6 run performance/scenarios/stress-test.js
```

**Expected Results**:

- Starts at 500 users, ramps to 4000
- Identifies where errors exceed 2%
- Breaking point: ~2000-3000 concurrent users
- Response time degradation visible

**Duration**: ~30 minutes

---

### 6. Spike Test

**Purpose**: Test sudden traffic increase

**Command**:

```bash
k6 run performance/scenarios/spike-test.js
```

**Expected Results**:

- 100 → 1000 users in 1 minute
- System recovery time measurement
- Indicates resilience to traffic spikes

**Duration**: ~7 minutes

---

## Output Options

### Save Results to JSON

```bash
k6 run performance/scenarios/baseline.js \
  --out json=performance/results/baseline-results.json
```

### Stream to InfluxDB (Optional)

```bash
k6 run performance/scenarios/baseline.js \
  --out influxdb=http://localhost:8086/k6
```

### Combine with Other Output

```bash
k6 run performance/scenarios/baseline.js \
  --out json=results.json \
  --summary-export=results-summary.json
```

---

## Interpreting Results

### Key Metrics Explained

**Response Time Percentiles**:

- `p(50)` - 50% of requests faster than this
- `p(95)` - 95% of requests faster than this (most important)
- `p(99)` - 99% of requests faster than this (worst case)

**Error Rate**:

- Percentage of failed requests
- Should be < 0.1% under normal load

**Throughput (req/s)**:

- Requests per second the system can handle
- Important for capacity planning

**Example Output**:

```
http_req_duration..............: avg=345ms min=120ms med=300ms max=2000ms p(90)=450ms p(95)=550ms
http_req_failed................: 0.50%
http_reqs.......................: 50000
```

---

## Understanding Test Scenarios

### baseline.js

- **Users**: 10 (ramps up over 1m, stays 5m, ramps down 1m)
- **Operations**: Health check, API status, get test-runs
- **Purpose**: Establish baseline performance
- **Thresholds**: p95 < 500ms, error rate < 0.1%

### load-100.js

- **Users**: 100 (ramps up 2m, stays 10m, ramps down 2m)
- **Operations**: Mix of reads (60%), writes (30%), mixed (10%)
- **Purpose**: Test normal expected load
- **Thresholds**: p95 < 500ms, error rate < 0.1%

### load-500.js

- **Users**: 500 (ramps up 3m, stays 15m, ramps down 2m)
- **Operations**: Test runs (40%), results (25%), creates (35%)
- **Purpose**: Test high traffic
- **Thresholds**: p95 < 700ms, error rate < 0.1%

### load-1000.js

- **Users**: 1000 (ramps up 5m, stays 15m, ramps down 3m)
- **Operations**: Heavy reads (45%), writes (30%), results (25%)
- **Purpose**: Test maximum load
- **Thresholds**: p95 < 1000ms, error rate < 0.5%

### stress-test.js

- **Users**: Ramps from 500 to 4000
- **Duration**: 30 minutes total
- **Purpose**: Find breaking point
- **Thresholds**: Relaxed (looking for failures)

### spike-test.js

- **Users**: 100 → 1000 → 100 (spike test)
- **Duration**: ~7 minutes
- **Purpose**: Test surge handling and recovery
- **Thresholds**: p95 < 1500ms, error rate < 1%

---

## Environment Variables

You can override defaults:

```bash
# Custom API URL
k6 run performance/scenarios/baseline.js \
  --env API_BASE_URL=http://api.example.com/api

# Custom auth token
k6 run performance/scenarios/baseline.js \
  --env AUTH_TOKEN=your-auth-token
```

---

## Troubleshooting

### Issue: "Connection refused"

**Solution**: Ensure backend API is running on port 5000

```bash
cd c:\SmartQA\backend
npm run dev
```

### Issue: "MongoDB connection error"

**Solution**: Start MongoDB

```bash
docker run -d -p 27017:27017 mongo:7.0
```

### Issue: "Timeout errors during tests"

**Solution**: May indicate system is overloaded. Check:

- Backend resource usage (CPU, Memory)
- Database performance
- Network latency

### Issue: "k6 command not found"

**Solution**: Install k6 globally

```bash
npm install -g k6
```

---

## Performance Optimization Tips

### Quick Wins (Do First)

1. **Add database indexes** - Most impactful
2. **Enable response compression** - gzip
3. **Implement caching** - Redis for hot data
4. **Connection pooling** - Increase pool size

### Medium-term Optimizations

1. **Database query optimization**
2. **Read replicas** - For read-heavy workloads
3. **Load balancing** - Distribute traffic
4. **CDN** - For static assets

### Long-term Strategies

1. **Database sharding** - Horizontal scaling
2. **Microservices** - Split by domain
3. **Message queues** - For async operations
4. **Monitoring & alerts** - Proactive management

---

## Analyzing Test Results

### Step 1: Check Success Criteria

```
✅ Error rate < 0.1%?
✅ p95 response time < threshold?
✅ No timeouts?
```

### Step 2: Compare to Baseline

```
Baseline p95: 150ms
100-user p95: 300ms (2x increase = normal)
500-user p95: 500ms (3.3x = concerning)
1000-user p95: 1000ms (6.7x = bottleneck)
```

### Step 3: Identify Bottleneck

```
Check:
- Database query times
- API endpoint latency
- Memory/CPU usage
- Connection count
```

---

## Full Test Suite (All Scenarios)

**Quick execution of all tests**:

```bash
# Run all scenarios in sequence
k6 run performance/scenarios/baseline.js
k6 run performance/scenarios/load-100.js
k6 run performance/scenarios/load-500.js
k6 run performance/scenarios/load-1000.js
k6 run performance/scenarios/spike-test.js
k6 run performance/scenarios/stress-test.js
```

**Total Time**: ~2 hours

---

## Creating Performance Report

After running tests, create a report:

```bash
# Collect all results
ls performance/results/

# Analyze results
# - Compare p50, p95, p99 across scenarios
# - Identify trends
# - Document findings
```

---

## Next Steps

1. **Run baseline test** - Establish baseline
2. **Run load tests** - 100, 500, 1000 users
3. **Run spike test** - Check recovery
4. **Run stress test** - Find breaking point
5. **Analyze results** - Identify bottlenecks
6. **Create report** - Document findings
7. **Optimize** - Implement improvements
8. **Re-test** - Verify improvements

---

## Resources

- **k6 Documentation**: https://k6.io/docs/
- **k6 Best Practices**: https://k6.io/docs/misc/best-practices/
- **Performance Testing Guide**: https://k6.io/docs/testing-guides/
- **Thresholds & Metrics**: https://k6.io/docs/results/metrics/

---

_Phase 4: Performance Testing Guide_
_April 2, 2026_
_Ready to Execute 🚀_
