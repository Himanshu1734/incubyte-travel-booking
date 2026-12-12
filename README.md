# TripVista — Travel Booking System

**Candidate:** Himanshu Dave  
**GitHub:** [Himanshu1734](https://github.com/Himanshu1734/incubyte-travel-booking)

An independent full-stack Travel Booking System (**TripVista**) built for the **Incubyte Software Craftsperson Apprenticeship Assessment**, emphasizing clean layered architecture, genuine Test-Driven Development (Red-Green-Refactor), atomic SQLite transactions, and transparent AI usage documentation.

> **Requirement Status:** The official Incubyte Travel Booking assessment document has not yet been reviewed. Travel, booking, cancellation, and admin features are **provisional candidate-proposed requirements** documented in [REQUIREMENTS_TRACEABILITY.md](docs/REQUIREMENTS_TRACEABILITY.md).

---

## Architecture Overview

```mermaid
flowchart LR
  UI["React 19 + Tailwind SPA (Vite)"] -->|"/api/* (JWT Bearer)"| API["Express.js REST API"]
  API --> MW["Auth, Role & Rate-Limit Middleware"]
  MW --> SVC["Services (Auth, Travel, Booking)"]
  SVC --> REPO["Parameterized Repositories"]
  REPO --> DB[("SQLite (node:sqlite WAL)")]
```

### Database Entity Relationships

```mermaid
erDiagram
  USERS ||--o{ BOOKINGS : places
  TRAVELS ||--o{ BOOKINGS : receives
  USERS {
    text id PK
    text name
    text email UK
    text password_hash
    text role
    text created_at
  }
  TRAVELS {
    text id PK
    text travel_code UK
    text name
    text category
    text origin
    text destination
    text departure_time
    text arrival_time
    int price_paise
    int total_seats
    int available_seats
  }
  BOOKINGS {
    text id PK
    text booking_reference UK
    text user_id FK
    text travel_id FK
    int seats
    int unit_price_paise
    int total_price_paise
    text status
    text booked_at
    text cancelled_at
  }
```

### Atomic Booking Transaction Flow

```mermaid
sequenceDiagram
  participant C as Client
  participant S as BookingService
  participant D as SQLite (BEGIN IMMEDIATE)
  C->>S: POST /api/travels/:id/book { seats }
  S->>D: Check travel exists & departureTime > now()
  S->>D: UPDATE travels SET available_seats = available_seats - seats WHERE id = ? AND available_seats >= seats
  alt changes === 1
    S->>D: INSERT INTO bookings (unit_price_paise, total_price_paise, CONFIRMED)
    S->>D: COMMIT
    S-->>C: 201 Created { booking }
  else changes === 0
    S->>D: ROLLBACK
    S-->>C: 409 INSUFFICIENT_SEATS
  end
```

---

## Implemented Features

- **Customer Experience:**
  - `/` — Travel-inspired hero landing page with Bus/Train/Flight tabs, search form, and featured upcoming demo services
  - `/register` & `/login` — Accessible forms with client/server validation, password visibility toggle, and loading states
  - `/travels` — Protected Explore Travels & Search page with rupee-to-paise filters, category/city/date filters, and sold-out guards
  - `/travels/:id` — Protected Travel Details & Booking page with seat selector, live INR total, and confirmation panel
  - `/my-bookings` — Protected booking history with `All Bookings` / `Confirmed` / `Cancelled` filters and accessible cancellation dialog
  - `/dashboard` — Customer dashboard with real booking counts and next upcoming trip
- **Admin Experience (`ADMIN` role):**
  - `/admin` — Admin Overview with real upcoming-service statistics
  - `/admin/travels` — Manage Travels table with search/category filters, Add Seats modal, and Delete confirmation modal (`TRAVEL_HAS_BOOKINGS` safeguard)
  - `/admin/travels/new` & `/admin/travels/:id/edit` — Create & Edit Travel forms with `Asia/Kolkata` (`IST`) conversion and `INVENTORY_CONFLICT` handling

---

## Setup & Running Locally

### Prerequisites
- **Node.js** `24.x` (tested on `v24.15.0` with built-in `node:sqlite`)
- **npm** `11.x` (tested on `11.12.1`)

### 1. Install Dependencies
```bash
cd backend && npm ci
cd ../frontend && npm ci
```

### 2. Environment Configuration
```bash
cd backend
cp .env.example .env
# Set JWT_SECRET in .env to a strong random secret (never commit .env)
```

### 3. Admin Provisioning & Demo Data Seed
```bash
cd backend
ADMIN_NAME="Admin User" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="StrongAdminPassword123" npm run admin:provision
npm run seed:travels
```

### 4. Start Servers
```bash
# Terminal 1 (Backend: http://localhost:4000)
cd backend && npm run dev

# Terminal 2 (Frontend: http://localhost:5173)
cd frontend && npm run dev
```

---

## Security, Pricing & Session Decisions

- **Integer Paise Pricing:** All fares are stored as integer minor units (`pricePaise`) to avoid floating-point rounding errors and formatted in `en-IN` INR on the frontend. Historical prices are snapshotted on `bookings` rows.
- **Authentication & Rate Limiting:** Passwords are hashed with `bcryptjs` (10 rounds, 72-byte UTF-8 cap). `POST /api/auth/login` and `POST /api/auth/register` are protected by independent `express-rate-limit` limiters (`429 RATE_LIMIT_EXCEEDED`).
- **In-Memory JWT Storage:** Access tokens are stored in React state (`AuthContext`), never in `localStorage`/`sessionStorage`. Trade-off: refreshing the browser tab clears the session.

---

## Testing, Coverage & CI

- **Backend (`44/44` tests passed):** `cd backend && npm test` | `npm run test:coverage` | `npm run typecheck` | `npm run build`
- **Frontend (`37/37` tests passed):** `cd frontend && npm test` | `npm run test:coverage` | `npm run typecheck` | `npm run build`
- **Total:** **`81/81` passing tests** across `28` test files. See [TEST_REPORT.md](docs/TEST_REPORT.md) for full coverage and audit details.

---

## Application Screenshots

### Customer Interface

- **TripVista Homepage & Hero Search Panel**  
  ![TripVista Homepage](docs/screenshots/homepage.png)

- **Popular Destinations**  
  ![Popular Destinations](docs/screenshots/popular-destinations.png)

- **Explore by Transport Type**  
  ![Transport Categories](docs/screenshots/transport-categories.png)

- **User Registration**  
  ![User Registration](docs/screenshots/registration.png)

- **User Login**  
  ![User Login](docs/screenshots/login.png)

- **Customer Dashboard**  
  ![Customer Dashboard](docs/screenshots/customer-dashboard.png)

- **Explore Upcoming Travels**  
  ![Explore Travels](docs/screenshots/explore-travels.png)

- **Search & Multi-Criteria Filters**  
  ![Search and Filters](docs/screenshots/search-and-filters.png)

- **Travel Details & Seat Selection**  
  ![Travel Details](docs/screenshots/travel-details.png)

- **Booking Confirmation**  
  ![Booking Confirmation](docs/screenshots/booking-confirmation.png)

- **My Bookings**  
  ![My Bookings](docs/screenshots/my-bookings.png)

- **Cancellation Confirmation Dialog**  
  ![Cancellation Dialog](docs/screenshots/cancellation-dialog.png)

- **Cancelled Booking & Restored Inventory**  
  ![Cancelled Booking](docs/screenshots/cancelled-booking.png)

### Admin Interface

- **Admin Dashboard Overview**  
  ![Admin Dashboard](docs/screenshots/admin-dashboard.png)

- **Manage Travels**  
  ![Admin Manage Travels](docs/screenshots/admin-manage-travels.png)

- **Create Travel Service**  
  ![Admin Create Travel](docs/screenshots/admin-create-travel.png)

---

## My AI Usage

- **AI Tools Used:**
  - **ChatGPT:** Used for project planning, phase-wise prompt structuring, architecture discussions, and proposing provisional business rules.
  - **Antigravity:** Used for AI-assisted implementation, genuine Red-Green-Refactor TDD, debugging, documentation, and Git workflow.
- **How TDD & Verification Were Applied:**
  - Failing tests were written and executed first (RED), followed by minimal implementations (GREEN) and focused refactoring.
  - Every test count, coverage percentage, typecheck, and build result was verified locally and in GitHub Actions CI.
- **Original Conversation Histories (`prompts/`):**
  - Original unedited AI conversation exports must be preserved in `prompts/` prior to final submission.
  - **Candidate Reflection:** *(To be added personally by Himanshu Dave before final submission.)*
