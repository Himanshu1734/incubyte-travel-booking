# Incubyte Travel Booking System

**Candidate:** Himanshu Dave  
**GitHub:** [Himanshu1734](https://github.com/Himanshu1734/incubyte-travel-booking)

## Project Purpose

An independent full-stack implementation of the **Incubyte Software Craftsperson Apprenticeship Assessment: Travel Booking System**, built incrementally with strict Test-Driven Development (Red-Green-Refactor), clean architecture, and transparent AI usage documentation.

---

## Current Implementation Status

**Phase 4 Complete — Reusable Authentication Module & Database Foundation:**
- Express + TypeScript (`strict`) server with layered architecture (`routes -> controllers -> services -> repositories -> SQLite`)
- Reproducible SQLite schema migrations (`schema_migrations` + `001_create_users_table` with DB-level `UNIQUE` email constraint and `PRAGMA foreign_keys = ON`)
- Provisional reusable authentication endpoints (TDD):
  - `POST /api/auth/register` — validates input with Zod, normalizes emails, hashes passwords with `bcryptjs`, rejects duplicate emails (`409`), excludes `passwordHash` from responses
  - `POST /api/auth/login` — verifies credentials, returns `HS256` JWT with explicit expiration, uses generic `401 INVALID_CREDENTIALS` responses to prevent account enumeration
  - `GET /api/auth/me` — protected by reusable JWT Bearer authentication middleware (`algorithms: ['HS256']`)
- Frontend React + TypeScript + Vite + Tailwind CSS v4 minimal responsive application shell
- GitHub Actions CI workflow verifying typechecking, tests, and builds for both `backend/` and `frontend/`
- **Pending:** Travel Booking domain tables, API endpoints, business rules, and booking UI pages are **awaiting official verification** against the original Incubyte Travel Booking assessment requirements.

---

## Provisional Technology Stack

> *Note: Technology choices remain reversible until validated against the original Travel Booking assessment requirements.*

- **Backend:** Node.js 24, TypeScript, Express.js, RESTful API, Zod, `bcryptjs`, `jsonwebtoken`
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
│   │   ├── db/
│   │   │   ├── database.ts        # Persistent SQLite connection & initialization
│   │   │   └── migrations.ts      # Reproducible SQLite schema migrations
│   │   ├── middleware/
│   │   │   ├── authenticate.ts    # Reusable HS256 JWT authentication middleware
│   │   │   └── errorHandler.ts    # Centralized error & 404 handlers
│   │   ├── modules/auth/
│   │   │   ├── auth.controller.ts # HTTP request/response handlers
│   │   │   ├── auth.routes.ts     # Auth Express router
│   │   │   ├── auth.service.ts    # Registration, login, JWT signing, profile lookup
│   │   │   ├── auth.validation.ts # Zod schemas & input normalization
│   │   │   └── user.repository.ts # Parameterized SQLite user queries
│   │   ├── routes/                # Health check route
│   │   ├── app.ts                 # Express app factory (testable without listening)
│   │   └── server.ts              # HTTP server entry point & graceful shutdown
│   ├── tests/
│   │   ├── integration/           # Supertest API tests (health, register, login, auth middleware)
│   │   └── unit/                  # SQLite persistence & migration unit tests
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

### 2. Environment Configuration & Backend Startup

Copy `.env.example` to `.env` inside `backend/` and set a strong `JWT_SECRET` (never commit `.env`):

```bash
cd backend
cp .env.example .env
# Edit .env and set JWT_SECRET to a strong random secret
npm run dev
```

- Backend URL: `http://localhost:4000`
- Health Check: `GET http://localhost:4000/api/health`
- Auth Endpoints: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`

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
npm test        # Run Vitest unit & integration tests (22 tests)
npm run typecheck
npm run build   # Compile TypeScript to dist/
```

### Frontend

```bash
cd frontend
npm test        # Run Vitest + React Testing Library tests (2 tests)
npm run typecheck
npm run build   # Typecheck & build production bundle to dist/
```

---

## My AI Usage

- **Tools Used:** Antigravity (coding agent)
- **How AI Assisted (Phases 3–4):**
  - Scaffolded the full-stack TypeScript/Express/React/SQLite repository and GitHub Actions CI pipeline.
  - Implemented database migrations, user registration, login, and JWT middleware using strict Red-Green-Refactor cycles with separate test and implementation commits.
  - Applied security practices including `bcryptjs` password hashing, parameterized SQLite queries, normalized emails, generic `401` login responses, and strict `HS256` JWT validation.
- **Verification & Ownership:**
  - Every file, test run, typecheck, production build, and Git commit was verified locally and in GitHub Actions CI.
  - Original unedited AI conversation histories will be preserved in the `prompts/` directory as sessions are finalized.
