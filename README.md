# Incubyte Travel Booking System

**Candidate:** Himanshu Dave  
**GitHub:** [Himanshu1734](https://github.com/Himanshu1734/incubyte-travel-booking)

## Project Purpose

An independent full-stack implementation of the **Incubyte Software Craftsperson Apprenticeship Assessment: Travel Booking System**, built incrementally with strict Test-Driven Development (Red-Green-Refactor), clean architecture, and transparent AI usage documentation.

> **Important Requirement Status:** The authentication roles, travel management, booking, cancellation, and customer UI workflows implemented through Phase 8 are **provisional design decisions** proposed by the candidate with AI assistance. They have not yet been validated against the official Incubyte Travel Booking assessment documents.

---

## Current Implementation Status

**Phase 8 Complete — Customer Travel Booking Frontend & Full-Stack Integration:**
- **Frontend Pages & Routes:**
  - `/` — Travel-inspired hero landing page with Bus/Train/Flight category tabs, search form, and featured upcoming demo services when authenticated
  - `/travels` — Protected Explore Travels & Search page with rupee-to-paise price filters, category/city/date filters, loading skeletons, and sold-out guards
  - `/travels/:id` — Protected Travel Details & Booking page with seat quantity selector, live INR total calculation, atomic booking submission, and confirmation panel
  - `/my-bookings` — Protected My Bookings history with `All Bookings` / `Confirmed` / `Cancelled` filters and accessible cancellation confirmation dialog
  - `/dashboard` — Authenticated customer dashboard with real booking counts and next upcoming trip summary
  - `/login`, `/register`, `*` (404)
- **Formatting & Currency:** `en-IN` INR formatting from integer paise (`formatInrFromPaise`) and `Asia/Kolkata` (`IST`) date/duration formatting.
- **Session Strategy:** In-memory JWT storage in `AuthContext` (never `localStorage`/`sessionStorage`).

---

## Testing, Typechecking & Builds

### Backend (`43` tests)
```bash
cd backend
npm test
npm run typecheck
npm run build
```

### Frontend (`26` tests)
```bash
cd frontend
npm test
npm run typecheck
npm run build
```

---

## My AI Usage

- **Tools Used:** Antigravity (coding agent) and ChatGPT (planning & proposed requirements formulation)
- **Verification & Ownership:** Every file, test run (`69` total tests), typecheck, production build, and Git commit was verified locally and in GitHub Actions CI.
