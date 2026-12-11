# Incubyte Travel Booking System

**Candidate:** Himanshu Dave  
**GitHub:** [Himanshu1734](https://github.com/Himanshu1734/incubyte-travel-booking)

## Project Purpose

An independent full-stack implementation of the **Incubyte Software Craftsperson Apprenticeship Assessment: Travel Booking System**, built incrementally with strict Test-Driven Development (Red-Green-Refactor), clean architecture, and transparent AI usage documentation.

> **Important Requirement Status:** The authentication roles, travel management, booking, cancellation, and seat inventory rules implemented through Phase 7 are **provisional design decisions** proposed by the candidate with AI assistance. They have not yet been validated against the official Incubyte Travel Booking assessment documents.

---

## Current Implementation Status

**Phase 7 Complete — Travel Booking, Cancellation & Seat Inventory Management (Backend):**
- **Database Migrations:**
  - `001_create_users_table`, `002_add_user_role` (`USER` | `ADMIN`), `003_create_travels_table`, `004_create_bookings_table` (with `user_id`/`travel_id` indexes and foreign keys)
- **Booking & Cancellation APIs:**
  - `POST /api/travels/:id/book` *(Authenticated)* — atomic `BEGIN IMMEDIATE` transaction with conditional `UPDATE travels SET available_seats = available_seats - ? WHERE id = ? AND available_seats >= ?`, server-side DB pricing in integer paise (`pricePaise * seats`), overflow check, and `201 Created` response
  - `GET /api/bookings/me` *(Authenticated)* — returns only the logged-in user's bookings (newest first) with historical unit/total prices preserved
  - `POST /api/bookings/:id/cancel` *(Authenticated owner)* — atomic `BEGIN IMMEDIATE` transaction setting `CONFIRMED -> CANCELLED`, recording `cancelledAt`, and restoring seats within capacity
- **Admin Seat Management & Safeguards:**
  - `POST /api/travels/:id/add-seats` *(Admin only)* — atomically increases `totalSeats` and `availableSeats` on upcoming travels
  - `PUT /api/travels/:id` & `DELETE /api/travels/:id` prevent deleting travels with bookings (`409 TRAVEL_HAS_BOOKINGS`) or corrupting capacity/availability below confirmed bookings (`409 INVENTORY_CONFLICT`)
- **Pending:** Travel booking frontend pages and payment gateway integration are intentionally deferred.

---

## Provisional Technology Stack

- **Backend:** Node.js 24, TypeScript, Express.js, RESTful API, Zod, `bcryptjs`, `jsonwebtoken`
- **Database:** SQLite (persistent file storage via Node.js 24 `node:sqlite`)
- **Frontend:** React 19, TypeScript, React Router, Vite, Tailwind CSS v4
- **Testing:** Vitest, Supertest, React Testing Library
- **CI / Version Control:** Git, GitHub, GitHub Actions

---

## Setup & Running Locally

```bash
cd backend && npm ci
cd ../frontend && npm ci
```

**Backend (`backend/.env`):**
```bash
cd backend
cp .env.example .env
# Set JWT_SECRET in .env to a strong random secret
ADMIN_NAME="Admin User" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="StrongAdminPassword123" npm run admin:provision
npm run seed:travels
npm run dev
```

**Frontend (`http://localhost:5173`):**
```bash
cd frontend
npm run dev
```

---

## Testing, Typechecking & Builds

### Backend (`43` tests)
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
- **How AI Assisted (Phases 3–7):**
  - **ChatGPT:** Assisted with planning and proposing the provisional travel, booking, cancellation, and inventory requirements.
  - **Antigravity:** Implemented the full-stack codebase, SQLite migrations, atomic booking/cancellation transactions, admin seat management, and documentation using strict Red-Green-Refactor cycles.
- **Verification & Ownership:**
  - Every file, test run (`59` total tests), typecheck, production build, and Git commit was verified locally and in GitHub Actions CI.
  - Original unedited AI conversation histories will be preserved in `prompts/` as sessions are finalized.
