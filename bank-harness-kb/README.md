# Bank Harness — Business Knowledge Base

The business knowledge for a simple self-service banking product: what it does, the language
used for it, the rules that govern money, and the journeys a user takes.

Written to be read on its own. No code, no technical detail, no run instructions — nothing here
requires opening a codebase, and nothing here describes one.

## Start here

| If you want to… | Read |
|---|---|
| Understand what the product does | [docs/solution-overview.md](docs/solution-overview.md) |
| Get the vocabulary right | [docs/glossary.md](docs/glossary.md) |
| Understand how accounts, money and transactions really work | [docs/domain-concepts.md](docs/domain-concepts.md) |
| Know the rules governing money | [docs/business-rules.md](docs/business-rules.md) |
| See what a user actually does | [docs/customer-journeys.md](docs/customer-journeys.md) |
| Know what the product can't do, and why it matters | [docs/constraints-and-gaps.md](docs/constraints-and-gaps.md) |
| Know what's decided and what's still open | [docs/open-questions.md](docs/open-questions.md) |

AI assistants: start at [CLAUDE.md](CLAUDE.md).

## Six things to know before writing a requirement

1. **This is a training harness**, not a banking product. Most things a banker would assume are
   absent.
2. **There is no customer.** Accounts belong to nobody, and everyone can see and act on all of
   them.
3. **Only one rule protects money** — an account can never go below zero. There are no limits,
   approvals, or checks of any other kind.
4. **Refused attempts leave no trace.** Histories record what worked, never what was tried.
5. **A transfer isn't guaranteed all-or-nothing** — and because of (4), a failure leaves nothing
   to find.
6. **Everything happens immediately.** Nothing is queued, approved, or settled later.

Each is expanded in [docs/constraints-and-gaps.md](docs/constraints-and-gaps.md).
