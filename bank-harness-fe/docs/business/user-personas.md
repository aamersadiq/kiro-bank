# User Personas & Stakeholders

> **Last updated:** 2026-07-21
> **Scope:** Who uses and owns the bank-harness front end
> **Mode:** full
> **Status:** accepted knowledge unless flagged — see ../_discovery/assumptions-register.md

## User personas

| Persona | Who they are | What they do with the system | Key needs |
|---|---|---|---|
| Bank customer (stand-in) | The end user this app represents — someone managing their own bank accounts | View accounts and balances, view transaction history, create accounts, deposit, withdraw, transfer between their own accounts | Clear balances, quick money-movement actions, understandable error messages when something is rejected (e.g. insufficient funds) |

Confirmed by stakeholder: this app models **self-service banking**, not an internal
teller/operator tool — even though today's build has no login and shows every account to
whoever opens it, since auth hasn't been wired up in this training harness.

## Stakeholders (not necessarily users)

| Stakeholder | Interest / responsibility |
|---|---|
| bank-harness backend (API) | Owns all business rules (no-overdraft, envelope format) and is the system of record for accounts/transactions |

There are no other stakeholders identifiable from the code (no admin/ops role, no compliance
team artifacts, no support tooling) — consistent with this being a lean training harness
rather than a fully staffed production system.
