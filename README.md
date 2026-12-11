# Incubyte Travel Booking System

**Candidate:** Himanshu Dave  
**GitHub:** [Himanshu1734](https://github.com/Himanshu1734/incubyte-travel-booking)

## Project Purpose

An independent full-stack implementation of the **Incubyte Software Craftsperson Apprenticeship Assessment: Travel Booking System**, built incrementally with strict Test-Driven Development (Red-Green-Refactor), clean architecture, and transparent AI usage documentation.

---

## Current Implementation Status

**Phase 3 Complete — Project Scaffolding, Testing Infrastructure, and CI Baseline:**
- Repository initialized on `main` and connected to `origin`
- Backend Express + TypeScript (`strict`) server with centralized error handling and `GET /api/health` endpoint (TDD)
- Persistent SQLite database foundation using Node.js 24 built-in `node:sqlite` (`PRAGMA foreign_keys = ON`, WAL mode for file databases, isolated DBs for tests)
- Frontend React + TypeScript + Vite + Tailwind CSS v4 minimal responsive application shell (TDD)
- GitHub Actions CI workflow verifying typechecking, tests, and builds for both `backend/` and `frontend/`
- **Pending:** Domain-specific travel booking tables, API endpoints, business rules, and booking UI pages will be implemented in subsequent phases once the official Incubyte Travel Booking assessment specifications are reviewed.

---

## Provisional Technology Stack

> *Note: Technology choices remain reversible until validated against the original Travel Booking assessment requirements.*

- **Backend:** Node.js 24, TypeScript, Express.js, RESTful API
- **Database:** SQLite (persistent file storage via Node.js 24 `node:sqlite`)
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Testing:** Vitest, Supertest, React Testing Library
- **CI / Version Control:** Git, GitHub, GitHub Actions

---

## Project Structure

```text
Incubyte-Travel-Booking/
├── .github/
│   └── workflows/
│       └── ci.yml                 # Automated CI for backend & frontend on Node 24
├── backend/
│   ├── src/
│   │   ├── config/env.ts          # Environment configuration loader
│   │   ├── db/database.ts         # Persistent SQLite connection & initialization
│   │   ├── middleware/            # Centralized error & 404 handlers
│   │   ├── routes/                # Health check route
│   │   ├── app.ts                 # Express app factory (testable without listening)
│   │   └── server.ts              # HTTP server entry point & graceful shutdown
│   ├── tests/
│   │   ├── integration/           # Supertest HTTP integration tests
│   │   └── unit/                  # SQLite persistence & constraint unit tests
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx                # Minimal responsive application shell
│   │   ├── index.css              # Tailwind CSS v4 entry
│   │   ├── main.tsx
│   │   └── setupTests.ts
│   ├── tests/                     # React Testing Library component tests
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── docs/                          # Documentation assets (screenshots added in later phases)
├── prompts/                       # Original AI conversation histories (added/preserved per phase)
├── .gitignore
└── README.md
```

---

## Setup & Running Locally

### Prerequisites
- **Node.js** `24.x` (tested on `v24.15.0`)
- **npm** (tested on `11.12.1`)

### 1. Installation

Install dependencies for both `backend/` and `frontend/`:

```bash
cd backend
npm ci

cd ../frontend
npm ci
```

### 2. Backend Startup

Create your local `.env` file from the example template (optional; defaults are provided):

```bash
cd backend
cp .env.example .env
npm run dev
```

- Backend URL: `http://localhost:4000`
- Health Check: `GET http://localhost:4000/api/health`

### 3. Frontend Startup

```bash
cd frontend
npm run dev
```

- Frontend URL: `http://localhost:5173`

---

## Testing, Typechecking & Builds

### Backend

```bash
cd backend
npm test        # Run Vitest unit & integration tests
npm run typecheck
npm run build   # Compile TypeScript to dist/
```

### Frontend

```bash
cd frontend
npm test        # Run Vitest + React Testing Library tests
npm run typecheck
npm run build   # Typecheck & build production bundle to dist/
```

---

## My AI Usage

- **Tools Used:** Antigravity (coding agent)
- **How AI Assisted in Phase 3:**
  - Guided repository scaffolding, `.gitignore` security exclusions, and TypeScript/Vitest/GitHub Actions configuration.
  - Followed genuine Red-Green-Refactor cycles: wrote failing tests first, verified expected failures, and then implemented minimal passing code for the health-check endpoint, SQLite persistence foundation, and frontend application shell.
  - Diagnosed and resolved an initial `npm install` hang caused by sandboxed network restrictions.
- **Verification & Ownership:**
  - Every file, test run, typecheck, production build, and Git commit was verified locally and in CI.
  - Original unedited AI conversation histories will be preserved in the `prompts/` directory as sessions are exported.
