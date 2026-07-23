# Business Rules

> **Last updated:** 2026-07-21
> **Scope:** Rules enforced (or expected) by the bank-harness front end and the API it consumes
> **Mode:** full
> **Status:** accepted knowledge unless flagged — see ../_discovery/assumptions-register.md

## Accounts

- **Zero-balance opening** — every new account starts with a zero balance (there is no
  "opening deposit" concept). Name must be 3–50 characters.
- **No ownership/scoping** — accounts are not tied to a customer/user. Any user of the app can
  see and act on any account. [assumption] This is acceptable because the app is a training
  harness standing in for a real self-service banking product where auth/scoping hasn't been
  built yet — not an intentional permanent design.

## Money movement (deposit, withdrawal, transfer)

- **Amount** — must be positive, with at most 2 decimal places.
- **Description** — required, 3–100 characters.
- **No-overdraft** — a withdrawal, or the outgoing leg of a transfer, cannot exceed the source
  account's current balance. This is the **only** balance-related constraint in the system —
  confirmed by stakeholder: no minimum balance, no daily limits, no maximum single-transaction
  amount beyond the positive/≤2dp check above.
- **Distinct accounts for transfer** — a transfer's source and target account must differ.
  [assumption] Enforced today only as a client-side form check
  (`transferSchema` in `src/lib/validation.ts`); whether the backend also enforces this
  independently isn't visible from this repo. Low impact if wrong — worst case is a
  same-account transfer reaching the API, which would presumably no-op or be rejected there.

## Transactions

- **Synchronous resolution** — every deposit/withdrawal/transfer resolves within the request
  to `COMPLETED` or `FAILED`. `PENDING` is a defined status but not used in practice (confirmed
  by stakeholder) — there is no async/background processing to account for in the UI.
- **Signed display, not a rule** — the "+/-" sign shown against a transaction amount is a
  presentation convention relative to the account being viewed (see domain-glossary.md), not a
  stored or business-meaningful sign; `Transaction.amount` itself is always non-negative.
