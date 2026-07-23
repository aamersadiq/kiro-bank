# Domain Model

> **Last updated:** 2026-07-21
> **Scope:** Core domain entities and relationships of the bank-harness front end
> **Mode:** full
> **Status:** accepted knowledge unless flagged — see ../_discovery/assumptions-register.md

## Entity diagram

```mermaid
erDiagram
  ACCOUNT ||--o{ TRANSACTION : "fromAccountId"
  ACCOUNT ||--o{ TRANSACTION : "toAccountId"
```

Both relationships are optional and mutually exclusive per transaction type: a deposit sets
only `toAccountId`, a withdrawal sets only `fromAccountId`, a transfer sets both.

## Core entities

| Entity | Meaning | Key attributes | Related to |
|---|---|---|---|
| Account | A bank account with a balance, owned implicitly (no owner field exists yet — see business-rules.md) | `id`, `name`, `balance`, `createdAt`, `updatedAt` | Source/target of Transactions |
| Transaction | A single money movement: deposit, withdrawal, or transfer | `id`, `type`, `amount`, `fromAccountId`, `toAccountId`, `description`, `status`, `createdAt` | References one or two Accounts |

There is no `Currency` entity — `Money` (the backend's value object) is currency-less; the
front end always renders it with a `$` prefix as a display convention (see
[domain-glossary.md](./domain-glossary.md)).

## Key lifecycles

```mermaid
stateDiagram-v2
  [*] --> COMPLETED
  [*] --> FAILED
```

`Transaction.status` is typed as `PENDING | COMPLETED | FAILED`, but in practice every
transaction resolves synchronously within the request to `COMPLETED` or `FAILED` — `PENDING`
is reserved/effectively unused today (confirmed by stakeholder). There is no state-transition
logic in the front end because none is needed.

Accounts have no explicit lifecycle/status field — they exist from creation (always
zero-balance, per [business-rules.md](./business-rules.md)) and are never closed or archived
in this system.
