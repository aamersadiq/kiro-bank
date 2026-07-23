# Business Requirements

> **Last updated:** 2026-07-21
> **Scope:** Functional + non-functional requirements of the bank-harness front end, reconstructed from code and validated with the stakeholder
> **Mode:** full
> **Status:** accepted knowledge unless flagged — see ../_discovery/assumptions-register.md

## Purpose & outcomes

Give a user a self-service way to view their bank accounts and move money between them
(deposit, withdraw, transfer) against the bank-harness API, as a training/practice stand-in
for a real consumer banking front end.

## Functional requirements

| ID | Requirement | Source | Status |
|---|---|---|---|
| FR-1 | The system shall list all accounts with their current balances | code (AccountsPage) | accepted |
| FR-2 | The system shall show an account's detail (name, balance) and full transaction history, with amounts signed from that account's perspective | code (AccountDetailPage) | accepted |
| FR-3 | The system shall let a user create a new account (name only), opening with a zero balance | code (CreateAccountPage) | accepted |
| FR-4 | The system shall let a user deposit into an account | code (DepositPage) | accepted |
| FR-5 | The system shall let a user withdraw from an account, rejecting withdrawals that would overdraw it | code (WithdrawPage) + stakeholder | accepted |
| FR-6 | The system shall let a user transfer between two distinct accounts in one operation | code (TransferPage) | accepted |
| FR-7 | Transaction/account entry points shall support pre-filling the relevant account via URL query parameter, for quick actions from the account detail page | code (`?accountId=`, `?fromAccountId=`) | accepted |
| FR-8 | The system shall surface the API's own error message to the user on failure (e.g. "Insufficient funds"), rather than a generic error | code (ApiError, Banner) | accepted |

## Non-functional requirements

| ID | Category | Requirement / constraint | Source | Status |
|---|---|---|---|---|
| NFR-1 | Performance | No specific latency/throughput target; React Query caches for 5s (`staleTime`) and retries a failed request once | code (`src/main.tsx`) | accepted |
| NFR-2 | Availability | No offline mode; the app is fully dependent on the backend being reachable | code | accepted |
| NFR-3 | Security | No authentication or per-account access control exists | code | [assumption] acceptable for a training harness; would be a gap for any real deployment |
| NFR-4 | Compliance | None — no audit logging, no regulatory handling identified, consistent with this being a non-production harness | code + stakeholder | accepted |

## Out of scope / known gaps

- Authentication and per-user account scoping (everyone sees every account today).
- Multi-currency support (Money is currency-less server-side; the UI hardcodes a `$` prefix).
- Account types (e.g. savings vs. checking) — the model has a single flat `Account`.
- Any minimum-balance, per-transaction cap, or daily-limit rule beyond no-overdraft.
- Async/long-running transaction processing (status always resolves synchronously today).
