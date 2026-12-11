# Requirements Traceability Matrix

> **Disclaimer:** The original Incubyte Travel Booking System assessment document has not yet been reviewed. Features below are explicitly categorized by their actual source.

| Requirement / Feature | Source | Implementation File(s) | Endpoint / Page | Relevant Tests | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Full-stack TypeScript + Express + React + SQLite + CI | Candidate / Phase 2–3 | `backend/`, `frontend/`, `.github/workflows/ci.yml` | `/api/health`, `/` | `health.test.ts`, `database.test.ts`, `App.test.tsx` | Verified |
| User Registration & Login with JWT | Candidate-proposed (Phase 4–5) | `backend/src/modules/auth/`, `frontend/src/pages/RegisterPage.tsx`, `LoginPage.tsx` | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | `auth.register.test.ts`, `auth.login.test.ts`, `auth.middleware.test.ts`, `RegisterPage.test.tsx`, `LoginAndDashboard.test.tsx` | Verified |
| Auth Rate Limiting (`429`) | Candidate / Phase 11 | `backend/src/middleware/rateLimit.ts` | `POST /api/auth/login`, `POST /api/auth/register` | `auth.ratelimit.test.ts` | Verified |
| `USER` / `ADMIN` Role Authorization | Candidate-proposed (Phase 6) | `backend/src/middleware/authorize.ts`, `frontend/src/components/AdminRoute.tsx` | `/admin/*`, `POST/PUT/DELETE /api/travels*` | `auth.roles.test.ts`, `AdminRoute.test.tsx` | Verified |
| Travel CRUD, Search & Filters | Candidate-proposed (Phase 6, 8, 9) | `backend/src/modules/travels/`, `frontend/src/pages/TravelsPage.tsx`, `AdminTravelsPage.tsx`, `AdminTravelFormPage.tsx` | `/api/travels*`, `/travels`, `/admin/travels*` | `travel.crud.test.ts`, `travel.search.test.ts`, `TravelsPage.test.tsx`, `AdminTravelsPage.test.tsx`, `AdminTravelFormPage.test.tsx` | Verified |
| Atomic Booking, Cancellation & Seat Inventory | Candidate-proposed (Phase 7–9) | `backend/src/modules/bookings/`, `frontend/src/pages/TravelDetailPage.tsx`, `MyBookingsPage.tsx` | `POST /api/travels/:id/book`, `GET /api/bookings/me`, `POST /api/bookings/:id/cancel`, `POST /api/travels/:id/add-seats` | `booking.create.test.ts`, `booking.manage.test.ts`, `travel.inventory.test.ts`, `TravelDetailPage.test.tsx`, `MyBookingsPage.test.tsx` | Verified |
| INR (`en-IN`) & IST (`Asia/Kolkata`) Formatting | Candidate-proposed (Phase 8) | `frontend/src/utils/formatters.ts` | All Travel & Booking UIs | `formatters.test.ts` | Verified |
| Genuine Red-Green-Refactor TDD & `My AI Usage` | Incubyte Assessment Process Guidance | `README.md`, `prompts/`, Git history | N/A | All `backend/tests/` & `frontend/tests/` | Verified (`prompts/` histories pending export) |
| Official Travel Booking Domain Spec | Original Incubyte Travel Booking Assessment | *(Not yet reviewed)* | *(Pending)* | *(Pending)* | **Unverified** |
