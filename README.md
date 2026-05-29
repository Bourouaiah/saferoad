# SafeRoad

**SafeRoad** is an MVP platform for automated traffic violation enforcement in Algeria. Cameras (or an AI pipeline) send detections into the system; registered drivers see fines on a portal, pay them, and admins review and manage violations. Evidence images live in object storage; structured data lives in PostgreSQL.

This repository is a **pnpm monorepo**: one Next.js application (`apps/web`), shared validation types (`packages/shared`), and local infrastructure (`docker/`).

---

## What the system does (end to end)

```mermaid
flowchart LR
  subgraph ingest [AI / cameras]
    Cam[Camera pipeline]
  end

  subgraph app [apps/web - Next.js]
    API["POST /api/detections"]
    Web[Driver & Admin UI]
    Auth[NextAuth JWT]
  end

  subgraph data [Persistence]
    PG[(PostgreSQL)]
    SB[(Supabase Storage)]
  end

  Cam --> API
  API --> PG
  API --> SB
  Web --> Auth
  Web --> PG
  Web --> SB
```

1. **Detection ingest** — An external service posts a JSON payload to `POST /api/detections` (validated with Zod schemas from `@saferoad/shared`). The API normalizes the plate, records a `DetectionIngest`, creates a `Violation`, and links it to a driver if the plate matches a registered vehicle.
2. **Evidence** — `image_url` in the payload is stored as a path in a **private Supabase bucket**. The web app signs short-lived URLs when a user is allowed to view evidence.
3. **Driver portal** — Authenticated drivers (`DRIVER` role) browse violations, pay fines (simulated provider for now), and manage profile/vehicles.
4. **Admin portal** — `ADMIN` / `SUPER_ADMIN` users review violations, change status, manage drivers, and export data.
5. **Auth** — Email/password via **NextAuth v5** (JWT sessions). **Middleware** protects `/[locale]/driver/*` and `/[locale]/admin/*` routes.

---

## Repository layout

```
saferoad/
├── apps/web/                 # Next.js 14 app (UI + API routes + Prisma)
│   ├── app/                  # App Router pages and route handlers
│   ├── components/           # React UI (dashboard shell, auth, shadcn-style ui)
│   ├── lib/                  # Server utilities (auth, db, plates, penalties, Supabase)
│   ├── prisma/               # Schema, migrations, seed
│   └── middleware.ts         # Locale + role guards (Edge)
├── packages/shared/          # Cross-package Zod validators (detections, plates)
├── docker/                   # Local Postgres via Docker Compose
├── package.json              # Root scripts (delegate to apps/web)
└── pnpm-workspace.yaml       # Workspace definition
```

| Path | Responsibility |
|------|----------------|
| `apps/web/app/[locale]/…` | All user-facing routes are **locale-prefixed** (`ar`, `fr`, `en`). |
| `apps/web/app/[locale]/(driver)/…` | Driver page implementations (dashboard, violations, payments, profile). |
| `apps/web/app/[locale]/driver/…` | Thin re-exports of `(driver)` pages (canonical URLs use `/driver/…`). |
| `apps/web/app/[locale]/(admin)/…` | Admin page implementations. |
| `apps/web/app/[locale]/admin/…` | Thin re-exports of `(admin)` pages. |
| `apps/web/app/api/…` | REST-style route handlers (detections, violations, admin, auth). |
| `apps/web/components/dashboard/DashboardLayout.tsx` | Shared shell (sidebar, top bar, notifications) for driver/admin. |
| `apps/web/lib/db/prisma.ts` | Singleton Prisma client. |
| `packages/shared/src/validators/` | Shared Zod schemas consumed by API and ingest clients. |

---

## Tools and how they fit together

| Tool | Role in SafeRoad |
|------|------------------|
| **pnpm** | Package manager and monorepo orchestration (`workspace:*` links `@saferoad/shared` into the web app). |
| **Next.js 14** | React framework: App Router, server components, API routes, middleware. |
| **TypeScript** | Typing across app and shared package. |
| **Prisma** | ORM + migrations against PostgreSQL; generates `@prisma/client`. |
| **PostgreSQL** | System of record: users, vehicles, violations, payments, audit, ingest log. |
| **NextAuth v5** | Credentials login, JWT sessions, role on token (`DRIVER`, `ADMIN`, `SUPER_ADMIN`). |
| **Supabase Storage** | Private bucket for violation evidence; server uses service role to sign URLs. |
| **Zod** | Request validation (shared package + route handlers). |
| **Tailwind CSS** | Utility styling; dashboard also uses CSS variables for the custom theme. |
| **Docker Compose** | Local Postgres on port `54322` (see `docker/docker-compose.yml`). |

**Intentional split:** Postgres holds relational data and business state; Supabase holds binary evidence only. The web app is the single backend surface for browsers and for detection ingest (no separate API service in this MVP).

---

## Domain model (Prisma)

Core entities in `apps/web/prisma/schema.prisma`:

- **User** — Drivers and admins; optional NIN, wilaya, vehicles.
- **Vehicle** — Plate linked to a driver (`plateNormalized` is unique).
- **Camera** — Fixed camera metadata referenced by ingest.
- **DetectionIngest** — Raw AI event before/at violation creation.
- **Violation** — Fine record (type, status, penalty in DZD, evidence path).
- **Payment** — Simulated payment flow for MVP.
- **ViolationAction** — Admin status changes with audit trail.
- **AuditEvent** / **RefreshToken** — Security and auditing hooks.

Violation types today: `NO_SEATBELT`, `PHONE_USE`. Statuses include `UNPAID`, `PAID`, `UNDER_REVIEW`, `DISMISSED`, `UNREGISTERED_VEHICLE`.

---

## Roles and URLs

After login, middleware sends users to the right home:

| Role | Home | Protected prefix |
|------|------|-------------------|
| `DRIVER` | `/{locale}/driver/dashboard` | `/{locale}/driver/*` |
| `ADMIN`, `SUPER_ADMIN` | `/{locale}/admin/dashboard` | `/{locale}/admin/*` |

Public/auth routes: `/{locale}/login`, `/{locale}/register`. Root `/` redirects to `/fr` by default.

**Locales:** `ar`, `fr`, `en` — chosen by the first path segment; `NEXT_LOCALE` cookie is set for the root layout.

---

## API surface (quick map)

| Endpoint | Purpose |
|----------|---------|
| `POST /api/detections` | AI/camera ingest → violation |
| `GET /api/violations` | Driver’s violations (session) |
| `POST /api/violations/[id]/pay` | Pay a fine |
| `GET/POST /api/driver/vehicles` | Manage plates |
| `GET/PATCH /api/admin/violations` | Admin violation list & status |
| `GET /api/admin/drivers` | Driver management |
| `GET /api/admin/exports` | Data export |
| `POST /api/auth/register` | Driver registration |
| `…/api/auth/[...nextauth]` | NextAuth handlers |

Ingest payload shape is defined in `packages/shared` (`DetectionPayloadSchema`) and documented below.

---

## New developer: where to start

### 1. Read in this order

1. This README (you are here).
2. `apps/web/prisma/schema.prisma` — data model.
3. `apps/web/middleware.ts` — who can reach which routes.
4. `apps/web/lib/auth/auth.ts` — how login and JWT roles work.
5. `apps/web/app/api/detections/route.ts` — core business flow from camera to violation.
6. One driver page + one admin page under `app/[locale]/(driver)` and `(admin)` — see how they use `auth()` and `DashboardLayout`.

### 2. Mental model

- **Pages** under `app/[locale]/…` are mostly **React Server Components** that call `auth()` and `prisma` directly.
- **API routes** under `app/api/…` are for browser `fetch`, external ingest, or actions that fit REST better.
- **Shared validators** belong in `packages/shared` if both the API and an external client need the same contract.
- **UI shell** for logged-in areas is `DashboardLayout` — side nav comes from each layout/page passing `navItems`.

### 3. Common tasks

| Task | Where to work |
|------|----------------|
| New driver screen | `app/[locale]/(driver)/…` + re-export in `driver/…` if needed |
| New admin screen | `app/[locale]/(admin)/…` + re-export in `admin/…` |
| New API | `app/api/…/route.ts` |
| DB change | Edit `prisma/schema.prisma` → `pnpm -C apps/web prisma:migrate` |
| Ingest contract change | `packages/shared/src/validators/detections.ts` + detection route |
| Penalty amounts | `apps/web/lib/money/penalties.ts` |
| Plate parsing | `apps/web/lib/plates/normalize.ts` + shared plate validator |

### 4. Conventions worth knowing

- Import alias `@/` points at `apps/web` (see `tsconfig.json`).
- Route groups `(driver)` and `(admin)` do not appear in the URL; `driver/` and `admin/` segments do.
- Middleware runs on the **Edge** runtime — do not import Node-only modules there.
- Dashboard styling mixes Tailwind with inline styles and CSS variables (`--accent`, `--cream`, etc.) in `globals.css`.

---

## Local development

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker (for local Postgres)
- A Supabase project with a **private** storage bucket (e.g. `evidence`)

### 1) Start Postgres

```bash
cd docker
docker compose up -d
```

### 2) Configure environment

```bash
cp apps/web/.env.example apps/web/.env
```

Fill in:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Postgres connection (default matches Docker compose) |
| `NEXTAUTH_URL` | App URL, e.g. `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Random secret for JWT signing |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key for storage signing |
| `SUPABASE_BUCKET` | Evidence bucket name |

Optional: `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD_HASH` for seed; `DETECTIONS_SIGNING_SECRET` if you add request signing later.

### 3) Install dependencies

From the repo root:

```bash
pnpm install
```

### 4) Database setup

```bash
pnpm -C apps/web prisma:generate
pnpm -C apps/web prisma:migrate
pnpm -C apps/web db:seed    # optional: cameras + super admin placeholder
```

### 5) Run the app

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) (redirects to `/fr`). Use Prisma Studio if you need to inspect data:

```bash
pnpm -C apps/web prisma:studio
```

### Root scripts

| Command | Action |
|---------|--------|
| `pnpm dev` | Start Next.js dev server |
| `pnpm build` | Production build |
| `pnpm start` | Start production server |
| `pnpm lint` | ESLint (web app) |

---

## AI / camera ingest

Send detections to:

`POST /api/detections`

Example payload (must pass `DetectionPayloadSchema` in `@saferoad/shared`):

```json
{
  "plate": "16·412·A",
  "violation_type": "no_seatbelt",
  "confidence": 0.91,
  "timestamp": "2026-05-28T08:00:00.000Z",
  "camera_id": "ALG-001",
  "image_url": "https://YOUR_PROJECT.supabase.co/storage/v1/object/evidence/path/to.jpg"
}
```

Supported `violation_type` values: `no_seatbelt`, `phone_use`. The plate is normalized and matched against `Vehicle.plateNormalized` to attach a driver when possible.

---

## Troubleshooting

| Problem | Check |
|---------|--------|
| DB connection errors | Docker container running; `DATABASE_URL` port `54322` |
| Prisma client out of date | Run `pnpm -C apps/web prisma:generate` after schema changes |
| 403 on admin routes | User role in DB must be `ADMIN` or `SUPER_ADMIN` |
| Evidence images 404 | Bucket name, object path, and `SUPABASE_SERVICE_ROLE_KEY` |
| Redirect loop on login | `NEXTAUTH_URL` and `NEXTAUTH_SECRET` set correctly |

---

## License

ISC (see root `package.json`).
