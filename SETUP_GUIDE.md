# SETUP_GUIDE.md

## SmartQA Setup Guide

### Step 1: Repository Initialization

```bash
cd c:\SmartQA
git init
git config user.email "your-email@example.com"
git config user.name "Your Name"
```

### Step 2: Install Dependencies

```bash
npm install
```

This installs dependencies for all three workspaces:

- `frontend`
- `backend`
- `test-framework`

### Step 3: Environment Setup

Copy environment template files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp test-framework/.env.example test-framework/.env
```

Edit each `.env` file with your local values.

### Step 4: Start with Docker

```bash
npm run docker:build
npm run docker:up
```

**What starts:**

- MongoDB (port 27017)
- Backend API (port 5000)
- Frontend (port 5173)
- Test Runner (ready for execution)

### Step 5: Verify Setup

```bash
# Check services are running
npm run docker:logs

# Test API endpoint
curl http://localhost:5000/api/health

# Open dashboard
# Navigate to http://localhost:5173
```

### Step 6: Create First Test Run

From the dashboard, click "Trigger Test Run" to execute the test framework.

---

## Local Development (Without Docker)

### Frontend

```bash
cd frontend
npm install
npm run dev
# Opens http://localhost:5173
```

### Backend

```bash
cd backend
npm install
npm run dev
# Starts at http://localhost:5000
```

**Note**: Requires MongoDB running separately.

### Test Framework

```bash
cd test-framework
npm install
npm run test:ui
```

---

## Troubleshooting

### MongoDB Connection Failed

- Check Docker is running: `docker ps`
- Verify MongoDB container: `docker logs smartqa-mongodb`
- Check credentials in `.env`

### Port Already in Use

Change ports in `docker-compose.yml` and `.env` files.

### Module Not Found Errors

Run `npm install` in the root to install workspaces.

---

## Next Steps

1. **Review Architecture**: See `docs/ARCHITECTURE.md`
2. **Implement Phase 2**: Create Page Object Model tests
3. **Setup CI/CD**: Push code to GitHub and enable Actions
4. **Customize**: Update configurations for your environment

---

For detailed architecture and design decisions, see `ARCHITECTURE.md`.
