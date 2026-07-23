# Current Architecture

> **Last updated:** 2026-07-21
> **Scope:** As-is architecture of the bank-harness front end
> **Mode:** full
> **Status:** accepted knowledge unless flagged — see ../_discovery/assumptions-register.md

## Overview

A single-page React application (React 18 + TypeScript, built with Vite) that consumes the
`bank-harness` backend API over REST. There is no server-side rendering, no client-side
persistence beyond React Query's in-memory cache, and no state management library beyond
React Query for server state and React Hook Form for form state.

## Context diagram

```mermaid
graph LR
  user[User's browser] --> app[bank-harness-fe: React SPA]
  app -->|REST, JSON envelope| api[bank-harness API :3000]
```

## Components

| Component | Responsibility | Key tech |
|---|---|---|
| `src/App.tsx` | Client-side route table | react-router-dom |
| `src/pages/*` | One component per route; page-level data fetching + form orchestration | React, TanStack Query, React Hook Form |
| `src/components/*` | Reusable presentational pieces (Layout/nav, Money, Badge, Field, banners, the shared deposit/withdraw form) | React |
| `src/hooks/*` | React Query hooks wrapping the API client; own cache keys and invalidation | @tanstack/react-query |
| `src/api/*` | Typed API client: envelope unwrapping, `ApiError`, per-resource endpoint functions | fetch |
| `src/lib/*` | Zod validation schemas (mirroring backend Joi rules) and money/date formatting | zod |

## Data & persistence

No datastore in this repo — all persistent state (accounts, transactions) lives in the
`bank-harness` backend. The front end holds only React Query's in-memory request cache
(5s `staleTime`, no `refetchOnWindowFocus`, 1 retry — see `src/main.tsx`). See
[domain-model.md](../domain/domain-model.md) for the entities themselves.

## Entry points & runtime

Single entry point: `src/main.tsx` mounts `<App/>`'s router inside a `QueryClientProvider`.
No workers, CLI, or scheduled jobs. In dev, Vite serves the app on port 5174 and proxies
`/api/*` to the backend (`vite.config.ts`) so the browser only ever talks to one origin.

## Cross-cutting concerns

- **Auth:** none. No login, no auth headers, no per-user scoping — every account is visible
  to anyone who opens the app. [assumption — confirmed acceptable] This app is a training
  harness standing in for a real self-service banking product; auth simply hasn't been built
  yet (see [business-rules.md](../domain/business-rules.md)).
- **Error handling:** centralized in `src/api/client.ts` — every API failure becomes an
  `ApiError` carrying the server's message (or a hardcoded "Cannot reach the API…" message on
  network failure), surfaced via a page-level error banner.
- **Logging/audit:** none present in this repo.
- **Config/secrets:** two env vars only (`VITE_API_URL`, `VITE_PROXY_TARGET`); no secrets held
  client-side.
- **Caching:** React Query only; any successful money movement invalidates the entire
  `['accounts']` key rather than just the affected account(s) — a simplicity choice
  appropriate for this app's size (confirmed by stakeholder).

## Notable constraints & risks

- No automated test suite exists in this repo.
- `package.json` defines `npm run lint` (`eslint .`), but `eslint` is not in
  `devDependencies` or installed — running it currently fails.
- No authentication — a blocker if this were ever deployed beyond a training/demo context.
- Single currency, hardcoded USD-style (`$`) formatting — `formatMoney` in `src/lib/format.ts`
  would need rework for multi-currency.
- `signedAmount()` in `AccountDetailPage.tsx` has an unreachable-in-practice fallback branch
  (a transaction matching neither `fromAccountId` nor `toAccountId` of the viewed account) —
  harmless defensive code, not a real risk today, but worth knowing about if the `Transaction`
  shape ever changes.
