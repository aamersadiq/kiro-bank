# Integrations & Dependencies

> **Last updated:** 2026-07-21
> **Scope:** External systems and dependencies of the bank-harness front end
> **Mode:** full
> **Status:** accepted knowledge unless flagged — see ../_discovery/assumptions-register.md

## External systems

| System | Purpose | Direction | Protocol / mechanism | Notes |
|---|---|---|---|---|
| bank-harness API | Sole source of truth for accounts and transactions; owns all business rules (no-overdraft, etc.) | outbound (this app calls it) | REST over HTTP, JSON envelope `{success, data}` / `{success, message, error?}` | Runs on `localhost:3000` in dev; no auth headers sent. Dev requests are proxied through Vite (`/api` → `VITE_PROXY_TARGET`) to avoid CORS; production builds hit `VITE_API_URL` directly. |

There are no other external systems — no message queues, no third-party APIs, no email/SMS,
no analytics.

## Key dependencies

- **TanStack Query (React Query)** — all server-state fetching/caching/invalidation.
- **React Hook Form + Zod** — form state and validation.
- **React Router (data router)** — client-side routing (`createBrowserRouter`).

No identity provider, message broker, or cache layer beyond React Query's in-memory cache.

## Data feeds

None — no batch jobs, scheduled imports/exports, or file drops.

## Failure & coupling notes

The front end is entirely dependent on the bank-harness API being reachable — there is no
offline mode or local fallback. A network failure produces a specific hardcoded message
("Cannot reach the API. Is the backend running on port 3000?") rather than a generic error, an
explicit courtesy for local development. React Query retries a failed query once
(`src/main.tsx`) before surfacing the error banner.
