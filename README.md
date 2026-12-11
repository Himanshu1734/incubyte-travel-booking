# Incubyte Travel Booking System

**Candidate:** Himanshu Dave  
**GitHub:** [Himanshu1734](https://github.com/Himanshu1734/incubyte-travel-booking)

## Project Purpose

An independent full-stack implementation of the **Incubyte Software Craftsperson Apprenticeship Assessment: Travel Booking System**, built incrementally with strict Test-Driven Development (Red-Green-Refactor), clean architecture, and transparent AI usage documentation.

---

## Current Implementation Status

**Phase 5 Complete — Frontend Authentication, API Integration & Responsive UX:**
- **Backend:** Express + TypeScript (`strict`), reproducible SQLite migrations (`node:sqlite`), `POST /api/auth/register`, `POST /api/auth/login`, and `GET /api/auth/me` protected by `HS256` JWT middleware
- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4 with React Router:
  - `/` — Landing page (`HomePage`)
  - `/register` — Accessible registration form with client/server validation, password visibility toggle, loading state, and redirect to `/login`
  - `/login` — Accessible login form with validation, loading state, invalid-credentials & network error alerts, and redirect to `/dashboard`
  - `/dashboard` — Protected user dashboard (`ProtectedRoute`) verifying active JWT session via `GET /api/auth/me`
  - `*` — 404 Not Found page (`NotFoundPage`)
- **API Integration:** Centralized typed `authApi` client using configurable `VITE_API_BASE_URL` (default `/api` proxied to `http://localhost:4000` in Vite dev)
- **Session & Token Strategy:** Access tokens are stored **in memory** inside `AuthContext` (never in `localStorage`/`sessionStorage`, and passwords are never stored). Trade-off: refreshing the browser tab clears the in-memory session and requires signing in again.
- **Pending:** Travel Booking domain tables, API endpoints, business rules, and booking UI pages are **awaiting official verification** against the original Incubyte Travel Booking assessment requirements.

---

## Provisional Technology Stack

> *Note: Technology choices remain reversible until validated against the original Travel Booking assessment requirements.*

- **Backend:** Node.js 24, TypeScript, Express.js, RESTful API, Zod, `bcryptjs`, `jsonwebtoken`
- **Database:** SQLite (persistent file storage via Node.js 24 `node:sqlite`)
- **Frontend:** React 19, TypeScript, React Router, Vite, Tailwind CSS v4
- **Testing:** Vitest, Supertest, React Testing Library
- **CI / Version Control:** Git, GitHub, GitHub Actions

---

## Setup & Running Locally

### Prerequisites
- **Node.js** `24.x` (tested on `v24.15.0`)
- **npm** (tested on `11.12.1`)

### 1. Installation

```bash
cd backend && npm ci
cd ../frontend && npm ci
```

### 2. Environment Configuration & Startup

**Backend (`backend/.env`):**
```bash
cd backend
cp .env.example .env
# Set JWT_SECRET in .env to a strong random secret
npm run dev
```
- Backend URL: `http://localhost:4000`

**Frontend (`frontend/.env` optional, defaults to `/api` Vite proxy):**
```bash
cd frontend
npm run dev
```
- Frontend URL: `http://localhost:5173`

---

## Testing, Typechecking & Builds

### Backend (`22` tests)
```bash
cd backend
npm test
npm run typecheck
npm run build
```

### Frontend (`16` tests)
```bash
cd frontend
npm test
npm run typecheck
npm run build
```

---

## My AI Usage

- **Tools Used:** Antigravity (coding agent)
- **How AI Assisted (Phases 3–5):**
  - Scaffolded the full-stack TypeScript/Express/React/SQLite repository and GitHub Actions CI pipeline.
  - Implemented database migrations, auth APIs, JWT middleware, typed frontend API client, `AuthContext`, reusable accessible UI components, and auth pages using strict Red-Green-Refactor cycles.
  - Verified full-stack integration through the Vite `/api` proxy and GitHub Actions CI.
- **Verification & Ownership:**
  - Every file, test run, typecheck, production build, and Git commit was verified locally and in GitHub Actions CI.
  - Original unedited AI conversation histories will be preserved in the `prompts/` directory as sessions are finalized.
