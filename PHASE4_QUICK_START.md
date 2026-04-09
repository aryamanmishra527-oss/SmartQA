# 🚀 Phase 4: Quick Start - Performance Testing

**Status**: Ready to Execute
**Date**: April 2, 2026
**Estimated Completion**: 2-3 hours for all tests

---

## What's Phase 4?

**Objective**: Establish performance baselines, test under load, identify breaking points, and define SLAs.

**Deliverables**:

- ✅ 6 k6 performance test scenarios (baseline, 100/500/1000 users, stress, spike)
- ✅ Performance test framework infrastructure
- ✅ Complete testing guide
- ✅ Implementation plan with SLA targets

---

## 5-Minute Quick Start

### Step 1: Install k6

```bash
# Check if k6 is installed
k6 version

# If not installed, install globally
npm install -g k6
```

### Step 2: Ensure Services Running

```bash
# Terminal 1: Backend API
cd c:\SmartQA\backend
npm run dev

# Terminal 2: MongoDB (if using Docker)
docker run -d -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
  mongo:7.0
```

### Step 3: Run Baseline Test

```bash
# Terminal 3: Performance tests
cd c:\SmartQA\test-framework
k6 run performance/scenarios/baseline.js
```

**Expected Output**:

```
✓ api status ok
✓ get test-runs status is 200 or 401
✓ response time < 500ms

checks.........................: 100%
http_req_duration..............: avg=235ms min=120ms med=200ms max=500ms p(95)=350ms
```

### Step 4: View Results

Results display in terminal with:

- ✅ Number of successful requests
- ✅ Response time percentiles
- ✅ Error rate
- ✅ Throughput (req/s)

---

## Running All Performance Tests

### Sequential Execution (Recommended)

Run each test one by one, analyze results:

```bash
# 1. Baseline (7 minutes)
k6 run performance/scenarios/baseline.js

# 2. 100 Users (14 minutes)
k6 run performance/scenarios/load-100.js

# 3. 500 Users (20 minutes)
k6 run performance/scenarios/load-500.js

# 4. 1000 Users (23 minutes)
k6 run performance/scenarios/load-1000.js

# 5. Stress Test (30 minutes)
k6 run performance/scenarios/stress-test.js

# 6. Spike Test (7 minutes)
k6 run performance/scenarios/spike-test.js
```

**Total Time**: ~2 hours

### Save Results

```bash
# Save baseline results
k6 run performance/scenarios/baseline.js \
  --out json=performance/results/baseline-results.json

# Save with summary export
k6 run performance/scenarios/load-100.js \
  --summary-export=performance/results/load-100-summary.json
```

---

## Understanding Results

### Key Metrics

**Response Time p95**:

- Baseline: ~150ms
- 100 users: ~300-500ms
- 500 users: ~500-700ms
- 1000 users: ~600-1000ms

**Error Rate**:

- Target: < 0.1% under normal load
- Acceptable: < 0.5% under high load
- Critical: > 1% indicates system overload

**Throughput (req/s)**:

- Baseline: ~200 req/s
- 100 users: ~2000 req/s
- 500 users: ~8000 req/s
- 1000 users: ~12000 req/s

---

## Test Scenarios Explained

### Baseline (baseline.js)

- **Users**: 10 (small, minimal load)
- **Duration**: ~7 minutes
- **Purpose**: Establish normal performance
- **File**: `performance/scenarios/baseline.js`

### Load Tests

- **100 Users** (load-100.js): Normal expected load
- **500 Users** (load-500.js): High traffic
- **1000 Users** (load-1000.js): Maximum expected load

### Advanced Tests

- **Stress** (stress-test.js): Find breaking point (ramps to 4000 users)
- **Spike** (spike-test.js): Test surge handling (100→1000→100 users)

---

## File Structure

```
performance/
├── scenarios/
│   ├── baseline.js         ✅ 10 users
│   ├── load-100.js         ✅ 100 users
│   ├── load-500.js         ✅ 500 users
│   ├── load-1000.js        ✅ 1000 users
│   ├── stress-test.js      ✅ Stress test (500→4000)
│   └── spike-test.js       ✅ Spike test (100→1000→100)
├── results/
│   ├── baseline-results.json
│   ├── load-100-results.json
│   ├── load-500-results.json
│   ├── load-1000-results.json
│   ├── stress-test-results.json
│   └── spike-test-results.json
└── monitoring/
    ├── prometheus.yml
    ├── grafana-dashboard.json
    └── alerts.yml
```

---

## Expected Performance Targets

### SLA Targets (Based on Phase 4 Goals)

**Response Time**:

- p50 (median): < 300ms
- p95 (95th percentile): < 500ms under normal load
- p99 (99th percentile): < 1000ms

**Error Rate**:

- Normal load (≤ 100 users): < 0.05%
- High load (100-500 users): < 0.1%
- Maximum load (500-1000 users): < 0.5%

**Availability**:

- Target: 99.9% uptime
- Max downtime/month: 43 minutes

**Throughput**:

- Minimum: 1000 req/s
- Target: 5000 req/s
- Peak: 10000 req/s

---

## Troubleshooting

### Issue: "Connection refused"

```bash
# Ensure backend is running
cd c:\SmartQA\backend
npm run dev
```

### Issue: "Timeout errors"

- System may be overloaded
- Check API CPU/Memory usage
- Check database performance
- May indicate bottleneck found

### Issue: "High error rate early on"

- API may need warmup time
- Database indexes may be needed
- Consider adding gradual ramp-up

### Issue: "k6 command not found"

```bash
# Install k6 globally
npm install -g k6

# Or run with npx
npx k6 run performance/scenarios/baseline.js
```

---

## Quick Commands Reference

```bash
# Baseline test
k6 run performance/scenarios/baseline.js

# 100-user test
k6 run performance/scenarios/load-100.js

# 500-user test
k6 run performance/scenarios/load-500.js

# 1000-user test
k6 run performance/scenarios/load-1000.js

# Stress test (find breaking point)
k6 run performance/scenarios/stress-test.js

# Spike test
k6 run performance/scenarios/spike-test.js

# Save results to JSON
k6 run performance/scenarios/baseline.js \
  --out json=performance/results/baseline-results.json

# Save summary
k6 run performance/scenarios/baseline.js \
  --summary-export=baseline-summary.json

# Custom environment variables
k6 run performance/scenarios/baseline.js \
  --env API_BASE_URL=http://localhost:5000/api
```

---

## Next Steps

1. **Immediate**: Run baseline test

   ```bash
   k6 run performance/scenarios/baseline.js
   ```

2. **Next**: Run progressive load tests

   ```bash
   k6 run performance/scenarios/load-100.js
   k6 run performance/scenarios/load-500.js
   k6 run performance/scenarios/load-1000.js
   ```

3. **Then**: Run advanced tests

   ```bash
   k6 run performance/scenarios/spike-test.js
   k6 run performance/scenarios/stress-test.js
   ```

4. **Finally**: Analyze and optimize
   - Compile results
   - Identify bottlenecks
   - Implement optimizations
   - Re-test to verify

---

## Documentation

**For detailed information, see**:

- `PHASE4_IMPLEMENTATION_PLAN.md` - Complete plan and scenarios
- `PHASE4_PERFORMANCE_TESTING_GUIDE.md` - Detailed testing guide
- `test-framework/performance/scenarios/` - Test script files

---

## Resources

**k6 Documentation**:

- https://k6.io/docs/
- https://k6.io/docs/results/metrics/
- https://k6.io/docs/misc/best-practices/

---

## Summary

**Phase 4** provides complete performance testing infrastructure:

✅ 6 test scenarios (baseline, load, stress, spike)
✅ k6 framework integration
✅ Comprehensive guides
✅ SLA target definitions
✅ Results analysis templates

**Ready to Execute** with `k6 run performance/scenarios/baseline.js`

---

_Phase 4: Performance Testing - Quick Start_
_April 2, 2026_
_Status: Ready to Execute 🚀_
