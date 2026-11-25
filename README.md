# GBU Campus Maintenance System (GBU-CMS)

Responsive web app for registering, tracking, and resolving campus maintenance complaints. Built with a React + Vite frontend and a Node.js/Express + Prisma + SQLite backend.

## Scope (MVP)

Implements FR-01–FR-10 and FR-15–FR-21 from `GBU-CMS-Simplified-SRS.docx`: complaint intake, verification, work orders, inspection/closure, feedback, reopen, SLA tracking, notifications, dashboards/reports, admin master data, audit logs. FR-11 (technician material request) and inventory management are out of scope.

Roles: `USER`, `OFFICER`, `TECHNICIAN`, `ADMIN`. Students/staff/faculty are a `userGroup` on `USER`, not a role.

## Prerequisites

- Node.js 20.19+ (20.14 works with warnings)
- npm 10+

## Setup

```bash
# 1. Install
npm install
cd server && npm install && cd ..

# 2. Configure
cp server/.env.example server/.env
cp .env.example .env            # optional; defaults work in dev

# 3. Database
cd server
npx prisma migrate dev
npx tsx prisma/seed.ts
cd ..

# 4. Run
npm run dev          # starts web (5173) + api (4000)
```

Individual commands:
- `npm run dev:web` — Vite dev server
- `npm run dev:api` — Express API
- `npm run build` — build server + web
- `npm run lint` — oxlint
- `npm run test` — server tests (vitest)

## Demo accounts

| Email | Password | Role |
|---|---|---|
| admin@gbu.ac.in | Password@123 | ADMIN |
| officer.civil@gbu.ac.in | Password@123 | OFFICER |
| tech.ramesh@gbu.ac.in | Password@123 | TECHNICIAN |
| store@gbu.ac.in | Password@123 | OFFICER (Store) |
| student.aditi@gbu.ac.in | Password@123 | USER (STUDENT) |

## Architecture

```
src/                  React 19 + Vite + Tailwind v4 + shadcn
  api/client.ts       fetch wrapper (cookie auth)
  types/domain.ts     shared TS unions
  features/           feature modules by domain
  layouts/            per-role layouts with notification bell
server/
  src/                Express 5 + TypeScript
    routes/           REST endpoints
    middleware/       auth, upload, error
    lib/              prisma, jwt, sla, audit, notifications
  prisma/             schema, migrations, seed
```

## API overview

- `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/change-password`
- `GET/POST/PATCH/DELETE /api/users`, `GET /api/users/technicians`
- `GET/POST/PATCH/DELETE /api/departments`, `/api/buildings`, `/api/rooms`
- `GET/POST /api/complaints`, `GET /api/complaints/:id`, verify, invalidate, assign, reopen, feedback
- `GET/PATCH /api/work-orders`, `PATCH /api/work-orders/:id/status`, `PATCH /api/work-orders/:id/assign`, `POST /api/work-orders/:id/inspect`
- `GET/PATCH /api/notifications`
- `GET /api/dashboard/summary`, `GET /api/audit-logs`, `GET /api/reports/complaints.csv`
- `GET /api/health`

## SLA targets

HIGH = 24h, MEDIUM = 48h, LOW = 72h. Reopen window = 7 days after closure.

## Notes

- SQLite file: `server/prisma/dev.db` (gitignored).
- Uploads: `server/uploads` (gitignored), 10 MB limit, jpg/png/pdf.
- JWT stored in httpOnly cookie; `JWT_SECRET` must be set in production.
- `.env.production` sets `VITE_DEMO_MODE=false`; MSW is disabled in production builds.

## License

Internal project.