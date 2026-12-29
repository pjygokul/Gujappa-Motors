# GUJAPPA Automotive Management & Customer Service Platform

## Phase 1: Existing Project Architecture

- **Frontend Root:** `d:\Gujappa Proj` (React 18.3.1, Vite 6.0.7, Tailwind CSS 3.4.17, React Router DOM 6.28.1, Framer Motion 11.15.0, Lucide React 0.469.0, Three.js / R3F / Drei).
- **Deployment (Public Website):** Vercel (`vercel.json` rewrites all SPA routes to `/index.html`, with immutable caching on `/images/` and 24h caching on `/logos/`).
- **Existing Brand Identity:**
  - Navy Blue: `#092B59` (`gujappa-navy`) / Deep `#061D3D`
  - Orange: `#F47700` (`gujappa-orange`) / Hover `#DA6800`
  - White: `#FFFFFF`
  - Light Silver: `#F2F4F7` (`gujappa-silver`)
  - Charcoal: `#171C25` (`gujappa-charcoal`)
  - Fonts: `Sora` / `Montserrat` headings, `Inter` body
- **Existing Public Routes (preserved untouched):**
  - `/`, `/about`, `/businesses`, `/motors`, `/accessories`, `/alignment`, `/nano-ceramic`, `/gallery`, `/virtual-workshop`, `/contact`
- **New Portal Modules (added cleanly without modifying public pages):**
  - `src/platform/` — API client, Auth contexts (Admin & Customer), layouts, reusable data components, charts, protected route guards.
  - `src/pages/admin/` — Admin Login + Dashboard + Customers + Vehicles + Services + Sales/Billing + Inventory + Employees + Branches + Reports + AI Analysis + Settings.
  - `src/pages/customer/` — Mobile OTP Login + Dashboard + My Vehicles + Vehicle Service History + Invoices & PDF Downloads.
- **Backend Workspace (`server/`):**
  - Node.js + Express.js + TypeScript + Prisma ORM + PostgreSQL 16 + Zod validation + PDFKit server-side PDF generator.
  - Completely decoupled from Vercel static frontend build; deployable via Docker / Render / Railway / Fly.io / VPS.
  - Frontend communicates via `VITE_API_BASE_URL` (defaults to `/api` proxied to `http://localhost:4000` in Vite dev mode).

## Phase 2: Database ER Diagram

```mermaid
erDiagram
    Role ||--o{ RolePermission : grants
    Permission ||--o{ RolePermission : assigned
    Role ||--o{ User : has
    Role ||--o{ Employee : holds
    BusinessVertical ||--o{ Branch : owns
    Branch ||--o{ Employee : employs
    User ||--o| Employee : profile
    User ||--o{ UserSession : owns
    Customer ||--o{ UserSession : owns
    Customer ||--o{ VehicleOwnership : holds
    Vehicle ||--o{ VehicleOwnership : tracks
    Branch ||--o{ Service : offers
    Customer ||--o{ JobCard : requests
    Vehicle ||--o{ JobCard : serviced
    Branch ||--o{ JobCard : handles
    Employee ||--o{ JobCard : advisor_or_tech
    JobCard ||--o{ JobCardItem : includes
    JobCard ||--o| ServiceHistory : produces
    Vehicle ||--o{ ServiceHistory : logs
    Customer ||--o{ Invoice : billed
    Vehicle ||--o{ Invoice : references
    Branch ||--o{ Invoice : issues
    JobCard ||--o| Invoice : generates
    Invoice ||--o{ InvoiceItem : contains
    Invoice ||--o{ Payment : settles
    Supplier ||--o{ Product : supplies
    Branch ||--o{ Inventory : holds
    Product ||--o{ Inventory : tracked
    Product ||--o{ StockMovement : moves
    Branch ||--o{ Expense : incurs
    Branch ||--o{ AiInsight : summarizes
    Branch ||--o{ AiForecast : projects
    Customer ||--o{ Document : accesses
    Vehicle ||--o{ Document : attaches
    User ||--o{ AuditLog : performs
```

## Security & Data Integrity Principles

1. **Zero Hardcoded Secrets:** JWT signing secrets, DB credentials, and SMS provider keys live strictly in server environment variables.
2. **Monetary Precision:** All currency amounts use PostgreSQL `DECIMAL(14, 2)` and tax rates use `DECIMAL(5, 2)`.
3. **Customer Data Isolation:** Every customer portal route verifies `customerId` from the authenticated JWT session against the requested vehicle ownership / invoice / document before returning data or streaming PDFs.
4. **OTP Hardening:** OTP codes are cryptographically generated (`crypto.randomInt`), stored only as SHA-256 hashes, expire in 5 minutes, enforce resend cooldown (60s), max verification attempts (5), and per-mobile/IP rate limits. Development mock OTP output is strictly gated on `NODE_ENV !== 'production'` and never uses a hardcoded fixed code.
5. **Grounded AI Analytics:** Every number returned by `AI Analysis` and the `AI Business Assistant` is computed directly from PostgreSQL queries and explicitly tagged `ACTUAL` vs `PREDICTION` (statistical linear trend / moving average forecasts). When records are insufficient, the engine states it explicitly instead of fabricating figures.
6. **Auditability:** Administrative mutations (create/update/delete, invoice generation, payment recording, stock adjustments, login/logout) write structured rows to `AuditLog`.

## Implementation Phases

- [x] Phase 1: Inspect existing project & document architecture
- [x] Phase 2: Design ER diagram & Prisma schema (`server/prisma/schema.prisma`)
- [x] Phase 3: Implement backend, migrations, seed scripts & REST APIs (`server/src/`)
- [x] Phase 4: Admin authentication, RBAC & revocable sessions
- [x] Phase 5: Admin dashboard (11+ KPIs, 7 charts) & all CRUD management modules
- [x] Phase 6: Customer mobile OTP authentication (hashed, expiring, cooldown, rate-limited)
- [x] Phase 7: Customer portal, vehicle history timeline & server-side PDF downloads
- [x] Phase 8: Grounded AI business analytics engine & controlled assistant (`ACTUAL` vs `PREDICTION`)
- [x] Phase 9: Build, smoke-check, security hardening & Docker/Vercel deployment config

## Running Locally

1. Start PostgreSQL: `docker compose up -d postgres`
2. Configure backend env: copy `server/.env.example` to `server/.env` and set strong JWT secrets + `SEED_ADMIN_PASSWORD`
3. Apply Prisma schema & seed: `cd server && npx prisma migrate dev --name init && npm run prisma:seed`
4. Start API server: `cd server && npm run dev` (listens on `http://localhost:4000`)
5. Start frontend: `npm run dev` (from root; proxies `/api` to `http://localhost:4000`)

## Deployment

- **Frontend (Vercel):** Set `VITE_API_BASE_URL=https://<your-api-domain>/api` in Vercel project environment variables. Public website remains unchanged.
- **Backend (`server/Dockerfile`):** Deploy to Render, Railway, Fly.io, or VPS with managed PostgreSQL (`DATABASE_URL`), strong `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`, `CORS_ORIGIN=https://gujappa-motors.vercel.app`, `NODE_ENV=production`, `COOKIE_SECURE=true`, and `SMS_PROVIDER=msg91` or `twilio`.
