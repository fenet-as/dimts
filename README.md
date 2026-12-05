# Dimts (ድምፅ)

**Confidential, consent-first support & referral platform connecting women and girls with verified medical, legal, counselling, shelter, and protection services.**

*Built mobile-first for low-bandwidth access in Ethiopia, supporting **English** and **Amharic (`አማርኛ`)**, light/dark modes, and role-separated portals for Survivors, Service Providers, Referral Coordinators, and Administrators.*

---

## Key Features & Safety Design

### Survivor Privacy & Control
- **No Account or Personal Name Required:** Requests are submitted anonymously and tracked using an auto-generated **Case Code** (`XXXX-XXXX-XX`) and user-chosen **6-digit PIN** (`bcrypt` hashed with 5-attempt / 15-minute lockout).
- **Per-Organization Granular Consent:** Survivors choose exactly which fields each organization receives (`area`, `situation type`, `written notes`, `uploaded images`, `contact info`). All sensitive fields default **Off**; consent can be withdrawn per organization or the entire case deleted at any time.
- **Deferred Contact Sharing:** Survivors do not have to share a phone number upfront—they can wait until an organization accepts their request or asks for clarification before sharing contact details (encrypted at rest via PostgreSQL `pgp_sym_encrypt`).
- **Device & Metadata Hygiene:**
  - Uploaded images have EXIF/location metadata stripped client-side before upload (`stripImageMetadata.js`).
  - Survivor session tokens stay strictly in memory (never `localStorage` or `sessionStorage`), with a **15-minute inactivity timeout**.
  - Press **`Escape` twice** anywhere in the app for **Quick Exit** (clears in-memory session and navigates away via `window.location.replace`).
  - Browser metadata sets `noindex, nofollow` and `no-referrer`, and Case Codes / PINs are masked by default with explicit reveal toggles.

### Four Role-Based Flows
1. **Survivor Guide (`/`, `/hub`, `/intake/*`, `/ai-support`, `/case/check`, `/case/status`, `/emergency`):**
   - Ask general confidential GBV safety, medical, legal, or privacy questions in the **AI Support Guide (`/ai-support`)** tab (English or Amharic; chats remain strictly in memory with zero DB logging, and surface `991`/`7711` immediately for urgent danger).
   - Select support needs (`medical`, `legal`, `psychological`, `shelter`, `protection`, or `unsure`) and general region/sub-city (never an exact street address or GPS).
   - Optionally write notes, attach metadata-stripped photos, and set a 6-digit PIN.
   - Review matching verified organizations in the selected area, toggle per-org consent, or store numbers without sending anything.
   - Return anytime with Case Code + PIN to view full submitted case details, organization hours/notes, referral status timeline, respond to coordinator proposals, share deferred contact, withdraw consent, or delete the case.
2. **Referral Coordinator (`/coordinator/queue`, `/coordinator/followups`):**
   - Reviews unmatched cases or `unsure` requests **blindly**—sees only area, requested support types, and queue reason (descriptions, images, and contacts remain hidden).
   - Proposes verified candidate organizations; nothing is shared until the survivor explicitly reviews and grants consent.
3. **Service Provider Organization (`/org/register`, `/org/referrals`, `/org/referrals/:id`, `/org/profile`):**
   - Self-registers with services and areas served (pending admin verification).
   - Views only consented survivor fields (unshared fields clearly show *Not shared by survivor*).
   - Accepts, requests clarification, declines, and updates referral lifecycle (`accepted` → `in_progress` → `resolved`) with notes.
4. **Platform Admin (`/admin/organizations`, `/admin/audit`):**
   - Verifies or rejects newly registered organizations and monitors the security audit log.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, React Router 7, `i18next` / `react-i18next`, Lucide Icons, custom CSS design tokens |
| **Backend** | Node.js, Express 5, `helmet`, `cors`, `cookie-parser`, `express-rate-limit`, `bcrypt`, `jsonwebtoken` |
| **Database** | PostgreSQL (`pg` + `pgcrypto`), SQL schema + idempotent startup bootstrap |
| **Tests** | Node built-in test runner (`node --test`) full HTTP + Postgres integration suite |

---

## Project Structure

```text
.
├── ai/                         # Responsible GBV AI support module
│   ├── systemPrompt.js         # Trauma-informed, non-identifying safety rules
│   ├── knowledgeBase.js        # Bilingual (EN/AM) Ethiopian GBV support topics
│   └── responder.js            # Optional Gemini/OpenAI LLM + offline guided fallback
├── client/                     # React + Vite frontend
│   ├── public/favicon.svg      # Dimts shield-and-voice vector icon
│   └── src/
│       ├── api/client.js       # Fetch API client + offline detection
│       ├── components/         # DimtsLogo, AppBar, Layouts, Consent toggles, Banners
│       ├── i18n/               # en.json & am.json bilingual translations
│       ├── pages/              # survivor/, org/, coordinator/, admin/, StaffLoginPage
│       ├── state/              # In-memory AppStateContext (Quick Exit, theme, demoMode)
│       ├── styles/             # Design tokens & responsive layout styles
│       └── utils/              # Client-side image EXIF stripper
├── server/                     # Express + PostgreSQL REST API & SPA host
│   ├── db/
│   │   ├── schema.sql          # Relational schema with pgcrypto & constraints
│   │   ├── seed.sql            # Regions/areas, categories, & synthetic demo providers
│   │   ├── bootstrap.js        # Safe startup schema/demo/env-staff initializer
│   │   └── init.js             # Local reset & seed CLI script
│   ├── src/
│   │   ├── config/             # Environment & SSL-aware pg Pool config
│   │   ├── controllers/        # Survivor, Org, Coordinator, Admin, Meta controllers
│   │   ├── middleware/         # JWT auth, role guards, rate limiters, error handler
│   │   ├── routes/             # API route definitions
│   │   └── services/           # Case code generator & audit logger
│   └── tests/                  # Integration tests covering full end-to-end flows
├── package.json                # Root build & single-server start scripts
└── render.yaml                 # Render Blueprint configuration
```

---

## Local Setup & Running

### Prerequisites
- **Node.js** 20+
- **PostgreSQL** 14+ (with `pgcrypto` extension support)

### 1. Configure Environment
Copy the example environment file and configure your PostgreSQL connection:

```powershell
Copy-Item server/.env.example server/.env
```

Edit `server/.env` if your local Postgres credentials differ from `postgres` / `postgres` on `localhost:5432` (database `gbv_referral`), or set `DATABASE_URL`.

### 2. Install, Initialize Database & Run Tests

```powershell
# Install client & server dependencies and build frontend
npm run build

# Reset and seed local PostgreSQL schema + synthetic demo data
npm --prefix server run db:init

# Run backend integration tests
npm --prefix server test
```

### 3. Start the App

**Single-server production mode** (serves both API and built React SPA on `http://localhost:3000`):
```powershell
npm start
```

**Development mode** (hot-reload frontend on `:5173` + API on `:3000`):
```powershell
# Terminal 1
npm --prefix server run dev

# Terminal 2
npm --prefix client run dev
```

---

## Evaluation & Demo Shortcuts

> **Prototype notice:** Seeded organizations, cases, and staff logins use fictional synthetic data (`(Synthetic)` / `@demo.example`) for evaluation.

The app includes **1-click demo fill buttons** on forms (`/staff/login`, `/org/register`, `/case/check`, and the survivor intake flow; toggle visibility anytime via **Demo shortcuts** in the home footer or `?demo=0`):

- **Staff Portal (`/staff/login`)** *(password for all demo staff: `demo`)*:
  - **Organization Staff:** `org1@demo.example` (`Demo Clinic A`) / `org2@demo.example` (`Demo Legal Aid B`)
  - **Coordinator:** `coordinator@demo.example`
  - **Administrator:** `admin@demo.example`
- **Survivor Case Check (`/case/check`):**
  - **Case Code:** `K7M2-X9QD-4T` | **PIN:** `482916` *(accepted medical referral + pending coordinator legal proposal)*
  - **Coordinator Queue Demo Case:** `P4N8-W3VR-9H` | **PIN:** `112233`

---

## Deployment (Render / Node + Postgres)

The Express server automatically serves `client/dist/` and bootstraps tables + reference/demo data on startup (`ensureDatabaseReady()`):

- **Build Command:** `npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Required Environment Variables:**
  - `NODE_ENV=production`
  - `DATABASE_URL` (PostgreSQL connection string; SSL is enabled automatically for remote hosts)
  - `JWT_SECRET`
  - `FIELD_ENCRYPTION_KEY`
- **Optional Env-Seeded Staff Accounts:** Set `ADMIN_EMAIL` / `ADMIN_PASSWORD` and `COORDINATOR_EMAIL` / `COORDINATOR_PASSWORD` to auto-create custom staff accounts on boot.

---

## API Endpoints Overview

- `GET /api/health` — Service health check
- `GET /api/meta` — Regions/sub-cities, incident categories, and supported services
- `POST /api/ai/chat` — Ephemeral bilingual AI GBV support Q&A (optional `GEMINI_API_KEY` / `OPENAI_API_KEY` or built-in guided fallback)
- `POST /api/reports` — Anonymous report submission & verified provider matching
- `POST /api/reports/login` — Case Code + PIN authentication
- `GET /api/reports/me` — View submitted case details & referral timelines
- `POST /api/reports/me/referrals` — Send referrals with per-org consent
- `PATCH /api/reports/me/referrals/:id/contact` — Share deferred contact info
- `DELETE /api/reports/me/referrals/:id/consent` — Withdraw consent from an organization
- `DELETE /api/reports/me` — Permanently delete case
- `POST /api/organizations/register` — Register new service provider organization
- `POST /api/staff/login` / `POST /api/staff/logout` — HttpOnly cookie staff auth
- `GET / PATCH /api/org/*` — Organization referrals inbox, status updates, and profile
- `GET / POST /api/coordinator/*` — Blind fallback queue, candidates, and referral proposals
- `GET / PATCH /api/admin/*` — Organization verification and audit logs
