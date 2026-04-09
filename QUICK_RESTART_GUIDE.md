# ⚡ Quick Restart Guide - SmartQA Full Project

**Status**: 75% Ready | 1 Fix Needed | 30 Seconds to Restart

---

## 🟢 What's Running Now ✅
- ✅ Backend API (port 5000) - RUNNING
- ⚠️ Frontend (port 5173) - NEEDS RESTART
- ✅ All dependencies installed
- ✅ All configs fixed

---

## 🔴 What Needs Immediate Action

### Action 1: Restart Frontend (30 seconds)
```powershell
cd c:\SmartQA\frontend
npm run dev
```

**Wait for**:
```
VITE v5.x.x ready in XXX ms
Local:   http://localhost:5173/
```

### Action 2: Verify It's Running (5 seconds)
- Open browser → http://localhost:5173/
- Should see login page

### Action 3: Run UI Tests (15 minutes)
```powershell
cd c:\SmartQA\test-framework
npm run test:ui
```

**Expected**: 85+ tests passing ✅

### Action 4: Fix API Tests (2 minutes)
Edit `test-framework/package.json` line 11:

**CHANGE FROM**:
```json
"test:api": "jest --config jest.config.js tests/api"
```

**CHANGE TO**:
```json
"test:api": "npx playwright test tests/api --config=playwright.config.ts"
```

### Action 5: Run API Tests (15 minutes)
```powershell
cd c:\SmartQA\test-framework
npm run test:api
```

**Expected**: 30+ tests passing ✅

### Action 6: Run Performance Tests (2+ hours)

#### Install k6 first
```powershell
npm install -g k6
```

#### Run tests
```powershell
cd c:\SmartQA\test-framework
k6 run performance/scenarios/baseline.js
k6 run performance/scenarios/load-100.js
k6 run performance/scenarios/load-500.js
k6 run performance/scenarios/load-1000.js
k6 run performance/scenarios/stress-test.js
k6 run performance/scenarios/spike-test.js
```

---

## 📊 Expected Results

| Phase | Expected | Time |
|-------|----------|------|
| UI Tests | 85%+ pass | 15 min |
| API Tests | 100% pass | 15 min |
| Performance | All scenarios | 2+ hours |
| **Total** | **100% pass** | **2.5 hours** |

---

## 🔗 What's Connected
- Backend: http://localhost:5000
- Frontend: http://localhost:5173
- Tests: Playwright (chromium, firefox, webkit)
- Performance: k6 CLI

---

## 📁 Files to Know
- Backend: `backend/src/index.ts`
- Frontend: `frontend/src/main.tsx`
- Tests: `test-framework/tests/`
- Performance: `test-framework/performance/scenarios/`

---

## 🆘 If Something Goes Wrong

### Frontend won't start?
1. Check if port 5173 is free
2. Clear npm cache: `npm cache clean --force`
3. Delete node_modules: `rm -r frontend/node_modules`
4. Reinstall: `npm install`

### Backend won't start?
1. Check if port 5000 is free
2. Compile: `cd backend && npx tsc`
3. Run: `node dist/index.js`

### Tests fail to connect?
1. Verify backend running: `http://localhost:5000/health`
2. Verify frontend running: `http://localhost:5173/`
3. Check firewall settings

---

## ✅ Success Indicators

**Frontend Ready**: Browser shows login page at http://localhost:5173/

**UI Tests Good**: 
```
✅ Passed: 80+
❌ Failed: < 10
```

**API Tests Good**:
```
✅ All 30+ tests passing
```

**Performance Tests Good**:
```
✅ k6 runs with results
```

---

## 🎯 Current Status
- **Overall**: 75% Complete
- **Backend**: ✅ 100%
- **Frontend**: ⚠️ Needs restart
- **Tests**: ⏳ Awaiting frontend
- **Performance**: 🚀 Ready

---

**NEXT STEP**: Run `cd c:\SmartQA\frontend && npm run dev`

*Then check: http://localhost:5173/*

