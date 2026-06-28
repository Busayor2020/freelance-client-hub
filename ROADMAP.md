# Freelancer Client Hub — Build Roadmap

> Working name: **StudioDesk** (rename it to whatever you like).
> The internal operations tool for a one-person studio: clients, projects, milestones, invoices, and a dashboard that tells you what needs attention today.
> Stack: Laravel API + React (Vite) SPA + TailwindCSS.

This file is the single source of truth for the build. Read it before starting work, and keep it updated as decisions change.

---

## 1. The pitch

A clean, single-tenant SaaS that a freelancer or a small studio uses to run the business side: track clients and the projects you do for them, break projects into milestones tied to a payment schedule, raise and track invoices, and log activity so nothing slips. The dashboard surfaces the things that actually matter day to day: overdue invoices, milestones due this week, and projects that have gone quiet.

**Why it sells to an employer:** decoupled API + SPA, Sanctum auth, Eloquent relationships with real depth, money handled correctly, queued jobs, data viz, and tests. A full production surface in one medium repo.

**Why it sells to an investor / as a story:** you built the exact tool you use to run VB Digital. That dogfooding narrative is authentic and specific, and the product is immediately legible to anyone (no domain explanation required). Add a Pro tier later and it reads as a real micro-SaaS.

**The honest trade-off:** project-management tooling is a crowded category, so the edge here is execution quality and the "I run my studio on this" story, not novelty. Lean into polish and a live, seeded demo.

---

## 2. Tech stack

**Backend**
- Laravel 12, PHP 8.4 (bumped from the original Laravel 11 pin at M0 — 11's security-support window had lapsed by the time we scaffolded; see `composer audit`)
- Laravel Sanctum (SPA cookie auth)
- MySQL 8 (you already know it; Postgres is fine too)
- Pest for tests
- Laravel Queues (database driver is fine to start) for background jobs
- `barryvdh/laravel-dompdf` for PDF invoices
- Optional later: Laravel Cashier for a Pro tier

**Frontend**
- React 18 + Vite
- React Router
- TanStack Query (server state, caching, mutations)
- React Hook Form (+ Zod for validation)
- TailwindCSS
- Recharts (dashboard charts)
- A date library (day.js) for due-date logic on the client

**Infra / shipping**
- Backend deploy: Laravel Forge, Railway, or Fly.io
- Frontend deploy: Vercel or Netlify
- CI: GitHub Actions running Pest on every push

---

## 3. Conventions

- **Money is stored in minor units (integer cents/kobo), never floats.** Every amount column is a `bigInteger`. Format for display only on the way out.
- **Multi-currency aware from day one.** Each client (or project) carries a `currency` code (ZAR, NGN, GBP, USD). You already invoice in ZAR for E'lique and NGN locally, so do not hardcode a single currency.
- API returns JSON via API Resources. Validation lives in Form Requests. No business logic in controllers beyond orchestration.
- Frontend: server state through TanStack Query only (no manual fetch-in-useEffect). Forms through React Hook Form + Zod.
- Commits: conventional commits (`feat:`, `fix:`, `chore:`), small and frequent.
- Tailwind: build a small set of reusable primitives (Button, Card, Badge, Input, Modal) before building pages.

---

## 4. Architecture

```
React SPA (Vite + Tailwind)
        |  JSON over HTTPS (Sanctum cookie auth)
        v
Laravel API
   |-- Auth, policies, Eloquent, API Resources
   |-- Invoice PDF generation (dompdf)
   |-- Queues (reminder emails, recurring invoices)
   v
MySQL
```

Single-tenant per account: one user owns their clients, projects, and invoices. Everything is scoped to the authenticated user via a global scope or explicit `where('user_id', ...)`, and enforced again with policies so nobody can read another account's data.

---

## 5. Data model / schema

Hierarchy: **Client → Projects → Milestones**, with **Invoices** (and line items) tied to clients/projects, plus activity logging.

**users**
- id, name, email, password, email_verified_at, default_currency, timestamps

**clients**
- id, user_id (fk), name, company, email, phone, currency, status (`active` | `archived`), notes, timestamps

**projects**
- id, user_id (fk), client_id (fk), title, description, status (`lead` | `active` | `on_hold` | `completed`), budget (minor units, nullable), starts_on, due_on, timestamps

**milestones**
- id, project_id (fk), title, description, amount (minor units, nullable), status (`pending` | `in_progress` | `done`), due_on, completed_at, position (int), timestamps

**invoices**
- id, user_id (fk), client_id (fk), project_id (fk, nullable), number (unique per user), currency, status (`draft` | `sent` | `paid` | `overdue` | `void`), issued_on, due_on, paid_on (nullable), notes, timestamps

**invoice_items**
- id, invoice_id (fk), description, quantity, unit_amount (minor units), position (int), timestamps
- (line total is quantity * unit_amount, computed; store the inputs, not the total)

**activities** (lightweight audit / timeline)
- id, user_id (fk), subject_type, subject_id (polymorphic), description, created_at
- Use this to power "recent activity" and the "projects that have gone quiet" signal.

**Relationships**
- User: hasMany clients, projects, invoices, activities
- Client: belongsTo user, hasMany projects, hasMany invoices
- Project: belongsTo user + client, hasMany milestones, hasMany invoices
- Milestone: belongsTo project
- Invoice: belongsTo user + client, belongsTo project (nullable), hasMany items
- InvoiceItem: belongsTo invoice

**Derived / computed (do not store, calculate):**
- Invoice total = sum of items. Amount outstanding = total where status not in (paid, void).
- Invoice becomes `overdue` when `due_on < today` and status is `sent` (handle via a scheduled job that flips status, or compute on read).
- Project "quiet" = no `activities` in N days while status is `active`.

> If you add the Pro tier later, Laravel Cashier brings its own billing tables, so you do not model subscriptions by hand.

---

## 6. Milestones (build order)

Roughly 3 to 4 weeks part-time, faster full-time. Deploy something live at M0 and keep it live the whole way.

**M0 — Scaffold (1 to 2 days)**
Monorepo (Laravel API + Vite React), Tailwind configured, Sanctum SPA auth wired end to end, GitHub Actions skeleton, base app shell (sidebar + topbar layout), and the Tailwind primitives (Button, Card, Badge, Input, Modal). Deploy a hello-world version of both halves immediately.

**M1 — Auth + shell (2 days)** ✅ done
Full auth flow (register, login, email verification, password reset, logout), protected React routes, auth state via TanStack Query, and an empty dashboard shell behind the login. Email verification is a **hard gate**: unverified users are redirected to `/verify-email` and cannot reach the dashboard until they click the link (decided over a soft reminder banner). Verification/reset links point at the SPA, not the API — see `AppServiceProvider::configureAuthNotificationUrls()`. Locally (`MAIL_MAILER=log`), grab links from `api/storage/logs/laravel.log`.

**M2 — Clients (2 to 3 days)**
Client model, API Resources, validation, and full CRUD. Frontend: client list (searchable, filter by status), client detail page, create/edit in a modal. Archive instead of hard delete.

**M3 — Projects (3 days)**
Project model + API, scoped to a client. Frontend: projects under a client, a project detail page, status management, and a board or list view of projects by status. Seed with your real-ish studio data (anonymised) so the demo looks alive.

**M4 — Milestones (2 to 3 days)**
Milestones under a project, reorderable (drag handle, persist `position`), status toggles, due dates, and an amount per milestone that feeds the payment picture. Show milestone progress on the project detail page.

**M5 — Invoices (4 to 5 days) — the meaty one**
Invoice + line items models, sequential numbering per user, status lifecycle, and PDF generation (dompdf). Frontend: invoice builder (add/edit line items, live total, currency-aware), invoice list with status filters, and a "mark as paid" action. Download the PDF. This is where the money-handling correctness shows.

**M6 — Dashboard & polish (3 to 4 days)**
The dashboard that ties it together: outstanding revenue by currency, invoices overdue, milestones due this week, recent activity, and projects that have gone quiet (Recharts for the money/trend cards). Then the polish pass: responsive + dark mode, empty / loading / error states, Pest tests, green CI, a live deploy with seeded demo data and a "login as demo" button, README, and a Loom walkthrough.

**Stretch (pick based on time / appetite)**
- Recurring invoices via a scheduled job + queue (shows you understand Laravel's scheduler)
- Email the invoice PDF to a client (with explicit send confirmation, not automatic)
- Time tracking against projects, rolled into invoices
- A client-facing read-only invoice link (public, tokenised)
- Pro tier with Paystack or Stripe

---

## 7. README outline (build this at M6)

Treat the README as part of the product; it is what gets opened first.

1. **Title + one-line pitch** and badges (CI status, license).
2. **Live demo** link, demo login credentials, and a **Loom walkthrough** link, at the very top.
3. **Hero GIF** of the dashboard or the invoice builder in action.
4. **The story** — a short paragraph: the tool you built to run your own studio.
5. **Features** — concise bulleted list.
6. **Tech stack**.
7. **Architecture** — the decoupled diagram plus two or three sentences, including the money-in-minor-units and multi-currency decisions (these read as someone who has handled real billing).
8. **Local setup** — backend `.env` (DB), frontend `.env`, `migrate --seed`, run commands, for both halves.
9. **Testing** — how to run Pest and what CI checks.
10. **Roadmap** — the stretch list, so it reads as a living product.
11. **License + author** — link your LinkedIn (linkedin.com/in/victor-busayo/) and brand.

---

## 8. Making it actually entice

- **Deploy it live and seed it.** A clickable demo with a "login as demo" account beats the repo every time. Seed believable clients, projects, and a few invoices in different currencies and statuses so the dashboard has something to show.
- **Green CI badge.** GitHub Actions running Pest on every push is a strong senior signal at a glance.
- **Get the money right.** Minor units, multi-currency, correct outstanding-balance logic, and a clean PDF. Reviewers notice when billing is handled properly.
- **Dashboard GIF at the top of the README.** Show the "what needs attention today" view in three seconds.
- **A 2 to 3 minute Loom.** Walk through creating a client, a project with milestones, and an invoice, then the dashboard. Recruiters watch these.

---

## Working agreement for Claude Code

- Start at M0 and move milestone by milestone. Do not jump ahead.
- Keep this file updated when a decision changes.
- Write a Pest test alongside each new API endpoint, not at the end.
- Build the Tailwind primitives before the pages.
- Commit small, with conventional commit messages.
- Deploy early; every milestone should be visible on a live URL.
