# CLAUDE.md — Freelancer Client Hub

Project guardrails. Read `ROADMAP.md` for the full plan, schema, and milestones. This file is the always-on rule set.

## Stack
- Backend: Laravel 12, PHP 8.4, Sanctum (SPA cookie auth), MySQL 8 (SQLite locally), Pest.
- Frontend: React 18 + Vite, React Router, TanStack Query, React Hook Form + Zod, TailwindCSS, Recharts.

## Money rules (non-negotiable)
- Store every amount in minor units as an integer (`bigInteger`). Never use floats for money.
- Multi-currency from day one. Each client/project/invoice carries a `currency` code (ZAR, NGN, GBP, USD). Do not hardcode a single currency.
- Store the inputs (quantity, unit_amount), compute totals on read. Do not persist derived totals.
- Format currency for display only on the way out, never in the database.

## Backend rules
- Controllers orchestrate only. No business logic beyond that.
- Validation lives in Form Requests. Responses go through API Resources.
- Scope every query to the authenticated user, and enforce it again with policies.
- Write a Pest test alongside each new endpoint, not at the end.

## Frontend rules
- Server state through TanStack Query only. No fetch-in-useEffect.
- Forms through React Hook Form + Zod.
- Build the Tailwind primitives (Button, Card, Badge, Input, Modal) before building pages.

## Workflow
- Build milestone by milestone (M0 first). Do not jump ahead.
- Conventional commits (`feat:`, `fix:`, `chore:`), small and frequent.
- Deploy early; every milestone should be visible on a live URL.
- Keep `ROADMAP.md` and this file updated when a decision changes.
