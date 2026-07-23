# Bank Harness — Front End

A React single-page app for the [bank-harness](../bank-harness) banking API. It lists accounts,
shows an account's details and transaction history, and lets you create accounts and move money
(deposit, withdraw, transfer).

## Stack

- **React 18** + **TypeScript** + **Vite**
- **React Router** — client-side routing
- **TanStack Query (React Query)** — server-state (fetching, caching, invalidation)
- **React Hook Form** + **Zod** — forms and validation (mirrors the backend's Joi rules)

## Views

| Route | View |
|---|---|
| `/` | **Accounts** (default) — list of all accounts with balances |
| `/accounts/:id` | Account detail + transaction history (amounts signed from the account's perspective) |
| `/accounts/new` | Create account |
| `/deposit` | Deposit into an account |
| `/withdraw` | Withdraw from an account (no-overdraft enforced by the API) |
| `/transfer` | Transfer between two accounts |

The transaction views accept a prefilled account via query param, e.g.
`/deposit?accountId=…`, `/transfer?fromAccountId=…` — the account detail page's quick-action
buttons use these.

## Prerequisites

- Node.js 18+
- The **bank-harness API running on `http://localhost:3000`** (see that repo's README —
  `docker compose up -d mongo` then `npm run dev`).

## Getting started

```bash
npm install
npm run dev
```

Open **http://localhost:5174**. In dev, Vite proxies `/api` to the backend
(`http://localhost:3000`), so there are no CORS concerns and no API URL to configure.

### Configuration

Copy `.env.example` to `.env` to override defaults:

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | `/api` | API base URL used by the app. For a production build against a deployed API, set the absolute URL. |
| `VITE_PROXY_TARGET` | `http://localhost:3000` | Where the dev-server proxy forwards `/api`. |

## Scripts

```bash
npm run dev       # start the dev server (port 5174)
npm run build     # type-check + production build to dist/
npm run preview   # preview the production build
```

## Project structure

```
src/
├── api/          # typed API client (envelope handling) + endpoint functions
├── hooks/        # React Query hooks (useAccounts, useTransactions)
├── lib/          # money/date formatting, Zod validation schemas
├── components/   # reusable UI (Layout, Money, Badge, Field, banners, forms)
├── pages/        # one component per route
├── App.tsx       # router
└── main.tsx      # app entry (QueryClient + Router providers)
```

## Notes

- The API wraps responses as `{ success, data }` / `{ success, message }`; the client unwraps
  `data` and throws an `ApiError` carrying the server's message on failure (e.g.
  "Insufficient funds"), which the UI surfaces in an error banner.
- Money is displayed with a leading `$` as a convention — the backend's `Money` value object is
  currency-less.

## Documentation

Deeper onboarding docs live under [`docs/`](./docs/):

| Doc | What's inside |
|---|---|
| [docs/tech/current-architecture.md](./docs/tech/current-architecture.md) | How the system is built, as-is |
| [docs/tech/integrations.md](./docs/tech/integrations.md) | External systems and dependencies |
| [docs/domain/domain-model.md](./docs/domain/domain-model.md) | Core entities and relationships |
| [docs/domain/domain-glossary.md](./docs/domain/domain-glossary.md) | Business language |
| [docs/domain/business-rules.md](./docs/domain/business-rules.md) | The rules the system enforces |
| [docs/business/workflows.md](./docs/business/workflows.md) | Key end-to-end processes |
| [docs/business/business-requirements.md](./docs/business/business-requirements.md) | Functional + non-functional requirements |
| [docs/business/user-personas.md](./docs/business/user-personas.md) | Who uses it |

## Open questions & risks

- This app is a training/practice harness standing in for a real self-service banking
  product — authentication and per-user account scoping haven't been built yet, so any
  account is visible to anyone who opens the app. Not a bug, but a real gap if this were ever
  deployed beyond training/demo use.
- See [docs/_discovery/assumptions-register.md](./docs/_discovery/assumptions-register.md) for
  the full list of open assumptions.
