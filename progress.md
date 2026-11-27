# GBU-CMS — Build Progress

Last updated: Phase 3 complete. All three phases (MVP build, closure loop + admin, hardening) are done.

## Stack

- Frontend: React 19, Vite 8, TypeScript, Tailwind v4, shadcn (base-nova), TanStack Query, Zustand, react-router-dom 7, framer-motion.
- Backend: Node 20, Express 5, TypeScript, Prisma 5, SQLite, JWT (httpOnly cookie), bcryptjs, multer, Zod, helmet, express-rate-limit.
- Repo: git (master), 2 commits. `npm run dev` runs web + api concurrently.

## Roles & access

- `USER`, `OFFICER`, `TECHNICIAN`, `ADMIN` (role-based route guards).
- `userGroup`: `STUDENT | STAFF | FACULTY` (attribute on USER, not a role).
- Demo accounts (password `Password@123`): `admin@gbu.ac.in` (ADMIN), `officer.civil@gbu.ac.in` (OFFICER), `tech.ramesh@gbu.ac.in` (TECHNICIAN), `store@gbu.ac.in` (OFFICER/Store), `student.aditi@gbu.ac.in` (USER/STUDENT).

## Data model (9 tables)

`User`, `Department`, `Building`, `Room`, `Complaint`, `WorkOrder`, `Feedback`, `Notification`, `AuditLog`, plus `ComplaintCounter` (Phase 3). SQLite; enums enforced by Zod/TS unions. Statuses:

- Complaint: `REGISTERED → VERIFIED → ASSIGNED → IN_PROGRESS → AWAITING_INSPECTION → CLOSED` (+ `INVALID`, `REOPENED`).
- WorkOrder: `ASSIGNED → IN_PROGRESS → COMPLETED → APPROVED | REJECTED`.

SLA targets: HIGH 24h, MEDIUM 48h, LOW 72h. Reopen window 7 days.

## Backend API (built)

### Auth (`/api/auth`)
- `POST /login` — JWT in httpOnly cookie, bcrypt verify, audit log.
- `POST /logout` — clears cookie.
- `GET /me` — current user.
- `POST /change-password` — verifies current password, hashes new.

### Users (`/api/users`)
- `GET /` (ADMIN/OFFICER), `POST /` (ADMIN), `PATCH /:id` (ADMIN), `DELETE /:id` (ADMIN).
- `GET /technicians` (OFFICER/ADMIN) — with active/completed work-order counts.

### Master data
- `GET/POST/PATCH/DELETE /api/departments`
- `GET/POST/PATCH/DELETE /api/buildings`
- `GET/POST/DELETE /api/rooms` (filter by `buildingId`)

### Complaints (`/api/complaints`)
- `POST /` — multipart upload (photo), SLA target, notifies officers.
- `GET /` — role-scoped list with filters.
- `GET /:id` — full detail incl. audit logs, feedback, work order.
- `POST /:id/verify` (OFFICER/ADMIN)
- `POST /:id/invalidate` (OFFICER/ADMIN) — requires reason.
- `POST /:id/assign` (OFFICER/ADMIN) — creates work order, notifies.
- `POST /:id/reopen` (USER) — within 7-day window, optional reason.
- `POST /:id/feedback` (USER) — 1–5 rating + comment, once, after closure; 409 if duplicate.

### Work orders (`/api/work-orders`)
- `GET /`, `GET /:id` (role-scoped).
- `PATCH /:id/status` (TECHNICIAN/ADMIN) — enforced transitions, notes, updates complaint status.
- `PATCH /:id/assign` (OFFICER/ADMIN) — reassign technician.
- `POST /:id/inspect` (OFFICER/ADMIN) — approve (closes complaint, sets reopenUntil) or reject (requires notes, returns to IN_PROGRESS).

### Notifications (`/api/notifications`)
- `GET /`, `PATCH /:id/read`, `POST /read-all`.

### Dashboard / reports / audit
- `GET /api/dashboard/summary` — totals, overdue, by status/department.
- `GET /api/reports/complaints.csv` — CSV export.
- `GET /api/audit-logs` (ADMIN/OFFICER) — last 200.
- `GET /api/health`.

## Frontend (built)

### Auth & routing
- Login page with demo-account quick fill, role-based redirect (student vs staff).
- Session hydration on app load; route guards by role; 404 redirect.
- Logout clears server cookie.

### Student portal (`/dashboard`)
- Dashboard with live complaint counts, list, filters, detail link.
- Register complaint: 3-step form, real departments/buildings/rooms, photo upload, priority, SLA.
- My complaints history with search/status filters.
- Complaint detail page: timeline from audit logs, SLA badge, feedback form, reopen with reason + countdown.

### Staff portal (`/staff`)
- Dashboard with live requests, filters.
- Register/history reuse student components.
- Settings: change password.

### Officer portal (`/officer`)
- Command center: stats, recent complaints table with verify/invalidate/assign/inspect actions.
- Complaints list + detail page (verify, invalidate, assign/reassign, approve/reject with notes).
- Technicians directory with workload cards.
- Settings: change password.
- Live notification bell.

### Technician portal (`/technician`)
- Work orders list with start/complete + notes.
- Complaint detail (rework notes visible).
- Settings via shared component.

### Admin portal (`/admin`)
- Dashboard with live account/open-request counts.
- Users CRUD (role, userGroup, department, active, password).
- Master data CRUD (departments, buildings, rooms).
- System logs (live audit log feed).
- Settings: change password.

### Cross-cutting
- `NotificationBell` in all layouts (live, 30s polling, mark read/all, click-through).
- `SlaBadge` (due/overdue).
- Shared `ComplaintDetail` component across roles.
- `ProfileSettings` shared.
- Responsive layouts (desktop sidebar + mobile nav).

## Hardening (Phase 3)

- `helmet`, `express-rate-limit` on `/api/auth/login`, CORS allowlist, body size limit.
- Multer errors mapped to 413/415.
- Atomic complaint numbering via `ComplaintCounter`.
- DB indexes on hot columns.
- `.env`-based config (Prisma `env("DATABASE_URL")`).
- `.env.production` disables MSW demo mode.
- `.gitignore` covers db, uploads, cookies, .env.
- README with full setup/docs.
- Git repository initialized (2 commits).

## Tests

- `server/vitest.config.ts` + `server/src/test/api.test.ts`: health check + auth RBAC (3/3 passing). Run with `npm run test`.

## Campus data (GBU)

- Seeded 41 real Gautam Buddha University buildings from the provided GBU buildings list (`gemini-code-1795585157943.json` + docx): 8 academic schools, 12 boys' hostels, 6 girls' hostels, married research scholars hostel, 3 faculty/staff housing, 6 administration/landmarks, 5 sports/utilities/amenities.
- `server/prisma/seed.ts` now wipes and recreates buildings from this list; sample complaints reference real buildings (Sant Ravidas Boys Hostel, School of Engineering, Library, Eklavya Sports Complex).
- Buildings are locations (optional department). Maintenance departments (Civil/Electrical/Horticulture) remain separate.
- Buildings now carry a `category` field (from the GBU list) and the complaint form presents them grouped by category (optgroup). The Department field was removed from the complaint form; the handling department is auto-derived from the complaint category on the server.
- Complaint registration form updated: category selection replaced with a department dropdown with hover-based subcategory submenu (Civil/Electrical/Horticulture); priority replaced with dropdown; new mandatory Campus Region dropdown added before Building. Complaint model gained `subcategory` and `region` columns.
- Region-based building dropdown: Building model gained `region` field; API `GET /api/buildings?region=` filters; seed maps all 41 buildings to regions; building dropdown disabled until region selected, shows empty-state message for regions with no buildings, resets on region change, building now mandatory. SelectValue displays selected names via render function.
- Room selection removed from complaint registration form (Room dropdown and rooms query removed); location step now: Region → Building → Location text → Upload.
- Attach Photo/Evidence section removed from complaint registration form (file upload, drag-and-drop, and photo payload removed). Location step now: Region → Building → Location text.
- Region → building mapping hardened: canonical mapping now lives in `server/src/lib/campus.ts` (single source for API, seed, and startup sync). `server/src/lib/campusSync.ts` upserts all 41 buildings on API startup, repairing legacy rows whose `region` was `NULL` after the migration. Seed is idempotent (upsert by unique building name). `GET /api/buildings?region=` also falls back to canonical building names for rows with a missing region, and `GET /api/buildings/regions` returns all 15 regions with live counts. Frontend uses a single `src/lib/campus.ts` region list, shows loading/empty states, disables Building while loading or when the region has no buildings, and resets the building when the region changes.
- Complaint-flow dropdowns standardised on a shared Base UI control: full-width white triggers, consistent border/radius/typography, custom rotating chevron, hover/focus/open states, and portaled panels that open below the trigger, stay inside the viewport, scroll at a 20rem max height, and wrap long building/region names instead of truncating. The category picker is now an accessible menu with a department → subcategory submenu (hover on desktop, tap on mobile), full keyboard navigation, and no clipping by the form card. Selected values remain in form state across Back/Continue and submission still persists region + building.

## Not built (out of scope / deferred)

- FR-11 technician material request + inventory management (dropped per simplified SRS).
- Native mobile app (responsive web only).
- Admin dashboard chart/health are illustrative (metrics wired to live counts; chart static).
- Pagination on large lists (basic filters only).
- E2E test suite (only API smoke tests).
- File download auth gating (uploads served statically).