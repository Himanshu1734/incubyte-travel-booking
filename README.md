# Incubyte Travel Booking System

**Candidate:** Himanshu Dave  
**GitHub:** [Himanshu1734](https://github.com/Himanshu1734/incubyte-travel-booking)

## Project Purpose

An independent full-stack implementation of the **Incubyte Software Craftsperson Apprenticeship Assessment: Travel Booking System**, built incrementally with strict Test-Driven Development (Red-Green-Refactor), clean architecture, and transparent AI usage documentation.

> **Important Requirement Status:** The authentication roles, travel management, booking, cancellation, customer UI, and admin dashboard workflows implemented through Phase 9 are **provisional design decisions** proposed by the candidate with AI assistance. They have not yet been validated against the official Incubyte Travel Booking assessment documents.

---

## Current Implementation Status

**Phase 9 Complete — Admin Dashboard, Travel Management UI & Role-Based Integration:**
- **Admin Routes (`AdminRoute`):**
  - `/admin` — Admin Overview with real upcoming-service statistics (total services, Bus/Train/Flight counts, available seats, sold-out count)
  - `/admin/travels` — Manage Travels table with search/category filters, Add Seats modal (`POST /api/travels/:id/add-seats`), and Delete confirmation modal (`DELETE /api/travels/:id` with `TRAVEL_HAS_BOOKINGS` safeguard)
  - `/admin/travels/new` & `/admin/travels/:id/edit` — Create & Edit Travel forms with `Asia/Kolkata` (`IST`) datetime conversion, INR-to-paise conversion, and `INVENTORY_CONFLICT` handling
- **Customer Routes:** `/`, `/travels`, `/travels/:id`, `/my-bookings`, `/dashboard`, `/login`, `/register`, `*`
- **Admin Provisioning:**
  ```bash
  cd backend
  ADMIN_NAME="Admin User" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="StrongAdminPassword123" npm run admin:provision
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

### Frontend (`34` tests)
```bash
cd frontend
npm test
npm run typecheck
npm run build
```

---

## My AI Usage

- **Tools Used:** Antigravity (coding agent) and ChatGPT (planning & proposed requirements formulation)
- **Verification & Ownership:** Every file, test run (`77` total tests), typecheck, production build, and Git commit was verified locally and in GitHub Actions CI.
