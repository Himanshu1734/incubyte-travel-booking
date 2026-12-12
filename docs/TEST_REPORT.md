# TripVista — Travel Booking System — Final Test & Quality Report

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
- **Backend:** `16` test files, **`46/46` tests passed** (includes `booking.seats.test.ts` added on `feature/interactive-seat-selection`)
- **Frontend:** `14` test files, **`41/41` tests passed** (includes `SeatMap.test.tsx` and `LoginAndDashboard.test.tsx` regression test)
- **Total:** **`87/87` tests passed** across `30` test files

---

## 3. Code Coverage (`vitest run --coverage`)

| Suite | Statements | Branches | Functions | Lines |
| :--- | :--- | :--- | :--- | :--- |
| **Backend** *(44 tests, including rate limiting)* | `82.06%` | `84.42%` | `95.83%` | `82.06%` |
| **Frontend** *(37 tests, including TripVista HomePage)* | `85.91%` | `78.14%` | `66.94%` | `85.91%` |

---

## 4. Typechecking & Production Builds
- `backend`: `npm run typecheck` (`tsc --noEmit -p tsconfig.test.json`) — **Passed**
- `backend`: `npm run build` (`tsc`) — **Passed**
- `frontend`: `npm run typecheck` (`tsc --noEmit -p tsconfig.test.json`) — **Passed**
- `frontend`: `npm run build` (`tsc -b && vite build`) — **Passed** (`67` modules)

---

## 5. Security & Dependency Audit
- **Runtime Dependencies (`npm audit --omit=dev`):** `0` vulnerabilities in both `backend` and `frontend`.
- **Dev/Build Tooling (`npm audit`):** `1 moderate, 2 critical` advisories in `esbuild`/`vite`/`vitest` dev-only chain.
- **Password & Auth Hardening:** `bcryptjs` (10 rounds) with 72-byte UTF-8 cap, `HS256` JWT pinning, and `express-rate-limit` on `POST /api/auth/login` and `POST /api/auth/register` (`429 RATE_LIMIT_EXCEEDED`).

---

## 6. Manual Browser Demonstration & Screenshots
- Automated Playwright/Chrome E2E tests were **not** executed because Chrome remote debugging (`DevToolsActivePort`) was unavailable on the host.
- **Manually Demonstrated Workflows (16 screenshots saved in `docs/screenshots/`):**
  - **Customer Interface:** Homepage (`homepage.png`), Popular Destinations (`popular-destinations.png`), Transport Categories (`transport-categories.png`), Registration (`registration.png`), Login (`login.png`), Customer Dashboard (`customer-dashboard.png`), Explore Travels (`explore-travels.png`), Search & Filters (`search-and-filters.png`), Travel Details (`travel-details.png`), Booking Confirmation (`booking-confirmation.png`), My Bookings (`my-bookings.png`), Cancellation Dialog (`cancellation-dialog.png`), and Cancelled Booking (`cancelled-booking.png`).
  - **Admin Interface:** Admin Dashboard (`admin-dashboard.png`), Manage Travels (`admin-manage-travels.png`), and Create Travel (`admin-create-travel.png`).
