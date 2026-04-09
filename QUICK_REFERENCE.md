# SmartQA Quick Reference Card

## 🚀 Essential Commands

### Installation & Setup

```bash
npm install                    # Install all workspaces
npm run docker:build          # Build all Docker images
npm run docker:up             # Start all services
npm run docker:down           # Stop all services
npm run docker:logs           # View container logs
```

### Development

```bash
npm run dev                   # Development mode (all workspaces)
npm run build                 # Build all workspaces
npm run clean                 # Clean all build artifacts

# Workspace specific
npm run dev --workspace=frontend
npm run build --workspace=backend
```

### Testing

```bash
npm run test                  # Run all tests
npm run test:ui              # Playwright UI tests
npm run test:api             # Jest API tests
npm run test:perf            # Performance tests
npm run test:all             # All test suites

# Test framework specific
cd test-framework
npm run test:ui:headed       # UI tests in headed mode
npm run test:ui:debug        # Debug UI tests
npm run test:ui:parallel     # Parallel execution
npm run allure:report        # Generate Allure report
npm run allure:open          # Open Allure report
```

### Code Quality

```bash
npm run lint                 # Lint all workspaces
npm run lint:fix             # Fix lint errors
npm run format               # Format code
npm run type-check           # Type checking
```

---

## 📁 Key File Locations

| Purpose            | Location                      |
| ------------------ | ----------------------------- |
| **Frontend Entry** | `frontend/src/main.tsx`       |
| **Backend Entry**  | `backend/src/index.ts`        |
| **UI Tests**       | `test-framework/tests/ui/`    |
| **API Tests**      | `test-framework/tests/api/`   |
| **Docker Config**  | `docker-compose.yml`          |
| **CI/CD**          | `.github/workflows/tests.yml` |
| **Architecture**   | `docs/ARCHITECTURE.md`        |

---

## 🐳 Docker Services

| Service            | URL                          | Port  | Credentials    |
| ------------------ | ---------------------------- | ----- | -------------- |
| **Frontend**       | http://localhost:5173        | 5173  | -              |
| **Backend API**    | http://localhost:5000        | 5000  | -              |
| **MongoDB**        | mongodb://localhost:27017    | 27017 | admin/admin123 |
| **Backend Health** | http://localhost:5000/health | -     | -              |

---

## 📦 Workspace Commands

### Frontend

```bash
cd frontend
npm run dev              # Start dev server
npm run build            # Build for production
npm run type-check       # Check types
npm run test             # Run tests
```

### Backend

```bash
cd backend
npm run dev              # Start dev server
npm run build            # Compile TypeScript
npm run test             # Run tests
npm run test:watch       # Watch mode
```

### Test Framework

```bash
cd test-framework
npm run test:ui          # Playwright tests
npm run test:api         # API tests
npm run test:all         # All tests
npm run allure:report    # Generate report
```

---

## 🔧 Environment Setup

### Frontend

**File**: `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

### Backend

**File**: `backend/.env`

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://admin:admin123@localhost:27017/smartqa?authSource=admin
```

### Test Framework

**File**: `test-framework/.env`

```env
PLAYWRIGHT_BASE_URL=http://localhost:5173
API_BASE_URL=http://localhost:5000/api
MONGODB_URI=mongodb://admin:admin123@localhost:27017/smartqa?authSource=admin
```

---

## 📊 Project Ports

| Service  | Port  | Purpose         |
| -------- | ----- | --------------- |
| Frontend | 5173  | React Dashboard |
| Backend  | 5000  | Express API     |
| MongoDB  | 27017 | Database        |

---

## 🎯 Common Workflows

### Start Fresh Development

```bash
npm install
npm run docker:up
npm run dev
```

### Run Tests in CI Mode

```bash
npm run docker:up
npm run test
npm run docker:down
```

### Build Production

```bash
npm run build
npm run docker:build
```

### Debug Tests

```bash
cd test-framework
npm run test:ui:debug
```

---

## 🐛 Troubleshooting Quick Links

| Issue              | Solution                       |
| ------------------ | ------------------------------ |
| Port in use        | Change in `docker-compose.yml` |
| Module not found   | Run `npm install`              |
| MongoDB connection | Check `docker ps` and logs     |
| Tests fail         | Check `.env` files             |
| Build errors       | Clear `dist/` and rebuild      |

---

## 📚 Documentation Map

- **Getting Started**: `SETUP_GUIDE.md`
- **Architecture**: `docs/ARCHITECTURE.md`
- **Project Structure**: `PROJECT_STRUCTURE.md`
- **Completion Summary**: `PHASE1_SUMMARY.md`
- **This Quick Ref**: This file

---

## 🔗 Important URLs When Running

- **Frontend**: http://localhost:5173
- **API Health**: http://localhost:5000/health
- **API Root**: http://localhost:5000/api
- **MongoDB Express**: (install separately if needed)

---

## 💡 Tips

1. **Always check logs first**: `npm run docker:logs`
2. **Use workspaces**: Commands work with `--workspace=<name>`
3. **TypeScript errors**: Usually mean dependencies not installed
4. **Docker issues**: `docker system prune` to clean up
5. **Hot reload**: Enabled for frontend and backend in dev mode

---

## ✅ Pre-Deployment Checklist

- [ ] All tests passing
- [ ] No linting errors
- [ ] TypeScript strict mode passes
- [ ] Docker images built
- [ ] Environment variables configured
- [ ] Documentation updated
- [ ] Code formatted

---

## 📞 Getting Help

1. Check `SETUP_GUIDE.md` first
2. Review `docs/ARCHITECTURE.md` for design questions
3. Check error logs: `npm run docker:logs`
4. Review relevant workspace README (coming in Phase 2)

---

**Last Updated**: Phase 1 Completion
**Version**: 1.0.0-alpha
