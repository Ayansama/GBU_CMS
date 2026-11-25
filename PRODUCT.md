# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: students, faculty, and staff of Gautam Buddha University (GBU) who need to report campus maintenance issues and track their resolution. They are a `userGroup` (`STUDENT | STAFF | FACULTY`) on the `USER` role, not separate roles.

Secondary audiences, each with its own portal:

- Maintenance officers — verify/classify complaints, set priority, create work orders, assign technicians, inspect and close/reject completed work.
- Technicians — view and execute assigned work orders, record progress.
- Store officers — view material requests and issue material against work orders (FR-11/inventory is out of scope in the current build).
- Administrators — manage users, roles, departments, buildings/rooms, view reports and audit logs.

## Product Purpose

GBU-CMS is a campus maintenance complaint-tracking system covering the full loop: complaint registration, verification and classification, work-order creation and technician assignment, execution, inspection, closure, feedback, and reopen. It serves the three maintenance departments (Civil, Electrical, Horticulture) across the GBU campus.

Success means a reporter can follow a request from submission to resolution in one shared workspace, and officers and technicians have clear ownership of each step.

## Positioning

End-to-end visibility of status for reporters: a single shared campus service workspace where requesters see who is handling their issue and every step from receipt to closure, instead of a black-box ticket queue.

## Operating Context

- Web portal accessed with a university account (email/password, JWT in an httpOnly cookie). Responsive: desktop sidebar plus mobile navigation.
- Campus of Gautam Buddha University, with 41 real buildings (8 academic schools, 12 boys' hostels, 6 girls' hostels, married research scholars hostel, 3 faculty/staff housing, 6 administration/landmarks, 5 sports/utilities/amenities). Buildings carry a `category` and are grouped by category in the complaint form.
- Maintenance departments: Civil, Electrical, Horticulture. The handling department is auto-derived from the complaint category on the server; buildings are locations and do not belong to a department.
- SLA targets: HIGH 24h, MEDIUM 48h, LOW 72h. Reopen window: 7 days after closure.
- Helpdesk: 1800-180-5522.
- Uploads: photos (jpg/png/pdf), 10 MB limit.

## Capabilities and Constraints

Capabilities (implemented, from the simplified SRS):

- Complaint registration with building/room, category, description, optional photo; unique complaint ID and automatic timestamp.
- Role-scoped complaint lists with filters; complaint detail with audit-log timeline, SLA badge, feedback form, reopen with reason and countdown.
- Officer actions: verify, invalidate (with reason), set priority, create work order, assign/reassign technician, inspect (approve closes complaint and sets reopen window; reject with notes returns to in progress).
- Technician actions: view work orders, start/complete with notes.
- User actions: confirm completion, reopen within 7 days, submit feedback (1–5 rating + comment) once after closure.
- SLA status display (no automatic escalation).
- In-app notifications on status changes (30s polling, mark read/all, click-through).
- Dashboards: complaint counts by status and department; CSV export; audit log feed (last 200).
- Admin: users CRUD (role, userGroup, department, active, password); master data CRUD (departments, buildings, rooms); system logs.
- Shared profile settings (change password) across roles.

Constraints and explicitly out-of-scope items:

- Responsive web only; no native mobile app.
- Backend: Node/Express/TypeScript, Prisma, SQLite.
- FR-11 technician material request and inventory management: out of scope.
- No automatic SLA escalation; no multi-channel notifications (SMS/WhatsApp/email); in-app only.
- No vendor/contractor management, preventive-maintenance scheduling, configurable approval engine, cost/billing, QR assets, GIS/maps, AI classification, predictive maintenance.
- Pagination on large lists is basic (filters only).
- File downloads are not auth-gated (uploads served statically).
- Admin dashboard chart is illustrative (metrics wired to live counts; chart static).

## Brand Commitments

- Product name: GBU CMS — Campus Maintenance System, Gautam Buddha University.
- Helpdesk contact: 1800-180-5522.
- No binding visual commitments (palette, typography, component language) are recorded; the incumbent implementation's styling is implementation, not a committed design world, and is subject to redesign/replacement through new-work rather than refinement-by-default.
- Demo accounts (password `Password@123`) exist for `admin@gbu.ac.in`, `officer.civil@gbu.ac.in`, `tech.ramesh@gbu.ac.in`, `store@gbu.ac.in`, `student.aditi@gbu.ac.in` — test fixtures, not production credentials.

## Evidence on Hand

- Simplified SRS: `GBU-CMS-Simplified-SRS.docx` (v0.1) and `SRS.pdf`.
- Build progress: `progress.md`; setup/docs: `README.md`.
- Real campus data: 41 GBU buildings seeded from the provided campus list in `server/prisma/seed.ts`; sample complaints reference real locations (Sant Ravidas Boys Hostel, School of Engineering, Library, Eklavya Sports Complex).
- Demo accounts covering all four roles.
- No real testimonials, case studies, press, or customer evidence exist. Do not fabricate any.

## Product Principles

1. Reporter visibility over black-box queues: every request shows its current owner and next step.
2. Role clarity: each portal shows only the actions its role needs to move work forward.
3. Campus-grounded data: locations and departments reflect real GBU structures, not placeholders.
4. Accountability: audit logs, a fixed officer inspection step, a 7-day reopen window, and post-closure feedback.
5. Accessibility: the portal must be usable with keyboard and assistive technology (WCAG 2.1 AA target).

## Accessibility & Inclusion

WCAG 2.1 AA target (confirmed). Responsive web for desktop and mobile. Native app out of scope; a responsive web portal serves all roles.