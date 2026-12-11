# Incubyte Travel Booking System

**Candidate:** Himanshu Dave  
**GitHub:** [Himanshu1734](https://github.com/Himanshu1734/incubyte-travel-booking)

## Project Purpose

An independent full-stack implementation of the **Incubyte Software Craftsperson Apprenticeship Assessment: Travel Booking System**, built incrementally with strict Test-Driven Development (Red-Green-Refactor), clean architecture, and transparent AI usage documentation.

> **Important Requirement Status:** The travel management, role-based authorization, and search features implemented through Phase 6 are **provisional design decisions** proposed by the candidate with AI assistance. They have not yet been validated against the official Incubyte Travel Booking assessment documents.

---

## Current Implementation Status

**Phase 6 Complete — Travel Management, Admin Authorization & Travel Search (Backend):**
- **Role-Based Authorization (`USER` | `ADMIN`):**
  - Migration `002_add_user_role` extends `users` with `role` defaulting to `USER`
  - Public `POST /api/auth/register` always assigns `USER` (prevents privilege escalation)
  - Reusable `authorizeRole(...roles)` middleware enforces `401` (unauthenticated) and `403` (unauthorized)
  - Local admin provisioning script (`npm run admin:provision`) using environment variables
- **Travel Domain & Search (`003_create_travels_table`):**
  - `POST /api/travels` *(Admin only)*, `PUT /api/travels/:id` *(Admin only)*, `DELETE /api/travels/:id` *(Admin only)*
  - `GET /api/travels`, `GET /api/travels/search`, `GET /api/travels/:id` *(Authenticated users)*
  - Integer INR minor units (`pricePaise`), UTC ISO-8601 timestamps, injectable clock for deterministic testing, and parameterized SQLite queries
- **Pending:** Ticket booking, cancellation, payments, and travel frontend pages are intentionally deferred until official assessment requirements are confirmed.

---

## Provisional Technology Stack

- **Backend:** Node.js 24, TypeScript, Express.js, RESTful API, Zod, `bcryptjs`, `jsonwebtoken`
- **Database:** SQLite (persistent file storage via Node.js 24 `node:sqlite`)
- **Frontend:** React 19, TypeScript, React Router, Vite, Tailwind CSS v4
- **Testing:** Vitest, Supertest, React Testing Library
- **CI / Version Control:** Git, GitHub, GitHub Actions

---

## Setup & Running Locally

### 1. Installation
```bash
cd backend && npm ci
cd ../frontend && npm ci
```

### 2. Backend Configuration, Admin Provisioning & Demo Seed
```bash
cd backend
cp .env.example .env
# Set JWT_SECRET in .env to a strong random secret
```

**Provision a local ADMIN user (never commit passwords):**
```bash
ADMIN_NAME="Admin User" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="StrongAdminPassword123" npm run admin:provision
```

**Seed 16 fictional Indian travel services (idempotent, dev-only):**
```bash
npm run seed:travels
```

**Start Backend (`http://localhost:4000`):**
```bash
npm run dev
```

### 3. Frontend Startup (`http://localhost:5173`)
```bash
cd frontend
npm run dev
```

---

## Testing, Typechecking & Builds

### Backend (`33` tests)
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

- **Tools Used:** Antigravity (coding agent) and ChatGPT (planning & proposed requirements formulation)
- **How AI Assisted (Phases 3–6):**
  - **ChatGPT:** Assisted with planning and proposing the provisional role-based authorization, travel domain model, and search filter requirements.
  - **Antigravity:** Implemented the full-stack TypeScript/Express/React/SQLite codebase, migrations, role middleware, travel CRUD/search APIs, demo seed script, and README using strict Red-Green-Refactor cycles.
- **Verification & Ownership:**
  - Every file, test run (`49` total tests), typecheck, production build, and Git commit was verified locally and in GitHub Actions CI.
  - Original unedited AI conversation histories will be preserved in `prompts/` as sessions are finalized.
