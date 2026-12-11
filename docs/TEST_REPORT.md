# Incubyte Travel Booking System — Test & Quality Audit Report

**Candidate:** Himanshu Dave  
**Date:** 2026-12-11  
**Assessment Status:** Provisional candidate-proposed requirements (official Incubyte Travel Booking assessment documents not yet reviewed).

---

## 1. Environment & Tooling
- **OS:** Windows (`win32 x64`)
- **Node.js:** `v24.15.0` (built-in `node:sqlite`)
- **npm:** `11.12.1`
- **Vitest:** `3.2.7` with `@vitest/coverage-v8`
- **TypeScript:** `5.9.3`

---

## 2. Automated Test Counts
- **Backend:** `14` test files, **`43/43` tests passed**
- **Frontend:** `12` test files, **`35/35` tests passed**
- **Total:** **`78/78` tests passed** across `26` test files

---

## 3. Code Coverage (`vitest run --coverage`)

| Suite | Statements | Branches | Functions | Lines |
| :--- | :--- | :--- | :--- | :--- |
| **Backend** | `83.35%` | `84.19%` | `95.78%` | `83.35%` |
| **Frontend** | `85.19%` | `76.62%` | `64.10%` | `85.19%` |

---

## 4. Typechecking & Production Builds
- `backend`: `npm run typecheck` (`tsc --noEmit -p tsconfig.test.json`) — **Passed**
- `backend`: `npm run build` (`tsc`) — **Passed**
- `frontend`: `npm run typecheck` (`tsc --noEmit -p tsconfig.test.json`) — **Passed**
- `frontend`: `npm run build` (`tsc -b && vite build`) — **Passed** (`67` modules)

---

## 5. Security Audit Findings
- **Password Hashing:** `bcryptjs` (10 rounds); added 72-byte UTF-8 limit in `auth.validation.ts` to prevent silent bcrypt truncation, verified with regression test.
- **SQL Injection:** All SQLite queries use parameterized `?` placeholders.
- **JWT & Roles:** `HS256` algorithm pinning, explicit expiration, server-side `authorizeRole('ADMIN')`, and `USER`-only public registration.
- **`npm audit`:** Both `backend` and `frontend` report `1 moderate, 2 critical` advisories in dev/build tooling (`esbuild`/`vite`/`vitest` chain). No `npm audit fix --force` was run.
- **Known Limitation:** No rate limiting on `/api/auth/login` or `/api/auth/register`.

---

## 6. Browser E2E & Screenshot Limitation
- Automated headless/live Chrome browser E2E tests and screenshots (`docs/screenshots/`) were **not** executed because Chrome remote debugging (`DevToolsActivePort`) was unavailable on the host and Playwright Chromium was not installed.
