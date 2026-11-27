# GBU Campus Maintenance System (GBU-CMS)

Responsive web app for registering, tracking, and resolving campus maintenance complaints. Built with a React + Vite frontend and a Node.js/Express + Prisma + SQLite backend.

## Scope (MVP)

Implements FR-01 to FR-10 and FR-15 to FR-21 from `GBU-CMS-Simplified-SRS.docx`: complaint intake, verification, work orders, inspection/closure, feedback, reopen, SLA tracking, notifications, dashboards/reports, admin master data, audit logs. FR-11 (technician material request) and inventory management are out of scope.

Roles: `USER`, `OFFICER`, `TECHNICIAN`, `ADMIN`. Students/staff/faculty are a `userGroup` on `USER`, not a role.

Maintenance departments: **Civil Maintenance**, **Electrical Maintenance**, **Horticulture**. Each has one designated officer and multiple technicians. Complaints are automatically routed to the correct department based on the selected category.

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
- `npm run dev:web` - Vite dev server
- `npm run dev:api` - Express API
- `npm run build` - build server + web
- `npm run lint` - oxlint
- `npm run test` - server tests (vitest)

## Demo accounts

Password for all accounts: `Password@123`

### Administration
| Email | Role |
|---|---|
| admin@gbu.ac.in | ADMIN |

### Department officers
| Email | Department |
|---|---|
| officer.civil@gbu.ac.in | Civil Maintenance |
| officer.electrical@gbu.ac.in | Electrical Maintenance |
| officer.horticulture@gbu.ac.in | Horticulture |

### Civil Maintenance technicians
| Email | Name |
|---|---|
| tech.ramesh@gbu.ac.in | Ramesh Kumar |
| tech.suresh@gbu.ac.in | Suresh Kumar |
| tech.ajay@gbu.ac.in | Ajay Kumar |

### Electrical Maintenance technicians
| Email | Name |
|---|---|
| tech.rajesh@gbu.ac.in | Rajesh Kumar |
| tech.mahesh@gbu.ac.in | Mahesh Kumar |
| tech.naresh@gbu.ac.in | Naresh Kumar |

### Horticulture technicians
| Email | Name |
|---|---|
| tech.rakesh@gbu.ac.in | Rakesh Kumar |
| tech.dinesh@gbu.ac.in | Dinesh Kumar |
| tech.ganesh@gbu.ac.in | Ganesh Kumar |

### User
| Email | Role / Group |
|---|---|
| student.aditi@gbu.ac.in | USER (STUDENT) |

> The seed is idempotent (email-based upserts). Re-running `npx tsx prisma/seed.ts` will not create duplicates or wipe existing records. Demo credentials should not be exposed in production.

## Architecture

```
src/                  React 19 + Vite + Tailwind v4 + shadcn
  api/client.ts       fetch wrapper (cookie auth)
  types/domain.ts     shared TS unions
  features/           feature modules by domain
  layouts/            per-role layouts with notification bell
  components/ui/      shared control styles, select, category-select
server/
  src/                Express 5 + TypeScript
    routes/           REST endpoints
    middleware/       auth, upload, error
    lib/              prisma, jwt, sla, audit, notifications, routing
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
- `GET /api/health`, `GET /api/buildings/regions`

## Complaint routing

Complaints are routed automatically based on the selected parent category:

- **Civil Maintenance** - Plumbing, Carpentry, Masonry, Painting, Flooring, Doors/windows, Furniture repair, Sanitary work, Roof/building repair, Drainage, General civil maintenance
- **Electrical Maintenance** - Fans, Lights, Switches/sockets, Wiring, MCB/DB, Street lighting, Power supply, Generator-related maintenance, Electrical panels, Other electrical equipment
- **Horticulture** - Tree maintenance, Plantation, Grass cutting, Garden maintenance, Irrigation, Pruning, Landscaping

Invalid category/subcategory combinations are rejected. If a department has no active officer, the complaint stays registered and an administrative alert is sent.

## SLA targets

HIGH = 24h, MEDIUM = 48h, LOW = 72h. Reopen window = 7 days after closure.

## Notes

- SQLite file: `server/prisma/dev.db` (gitignored).
- Uploads: `server/uploads` (gitignored), 10 MB limit, jpg/png/pdf.
- JWT stored in httpOnly cookie; `JWT_SECRET` must be set in production.
- `.env.production` sets `VITE_DEMO_MODE=false`; MSW is disabled in production builds.
- Design system: warm institutional palette (slate blue primary, warm gray background, terracotta accent, green success), 8px radius, soft shadows. GBU emblem used as brand mark.

## License

Internal project.
