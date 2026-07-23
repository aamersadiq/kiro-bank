# Bank Harness — Business Knowledge Base

> The business knowledge for the bank-harness banking solution.
> For AI assistants, analysts, and new team members. Created 2026-07-22.

## What this is

The shared understanding of a banking product: what it does, the language used to describe it,
the rules that govern money, and the journeys a user takes.

The product is a **training and practice banking system** — a teaching reference, not a
production banking product. That framing matters throughout: much of what a banker would take
for granted is deliberately absent.

## Scope

Everything here is business knowledge, readable on its own. Nothing here requires opening any
codebase, and nothing here describes one.

**In scope:** business vocabulary and domain concepts, the rules governing accounts and money
movement, user journeys, business-level constraints and gaps, decisions and open questions.

**Out of scope:** how the product is built, structured, or organised; any technical interface;
how to build, run, or deploy it; requirement capture and change management.

> **The test for adding anything:** could someone who has never seen the code read it and act on
> it? If it only makes sense with a file open, it doesn't belong here.

Keeping this boundary is the point of the KB. It is written to be usable by people and agents
who have no access to, and no interest in, the implementation.

## Orientation

Load as needed — don't pull everything at once.

- **[docs/solution-overview.md](docs/solution-overview.md)** — what the product does. Start here.
- **[docs/glossary.md](docs/glossary.md)** — canonical vocabulary. Settle wording disputes here.
- **[docs/domain-concepts.md](docs/domain-concepts.md)** — how accounts, money, and transactions actually work.
- **[docs/business-rules.md](docs/business-rules.md)** — every rule governing accounts and money.
- **[docs/customer-journeys.md](docs/customer-journeys.md)** — what a user does, and what can go wrong.
- **[docs/constraints-and-gaps.md](docs/constraints-and-gaps.md)** — what the product doesn't do, and why it matters.
- **[docs/open-questions.md](docs/open-questions.md)** — decided, resolved, and still open.

## Conventions

- **[rule]** — enforced by the product today.
- **[intent]** — stakeholder-confirmed future direction, **not** built. Never present these as
  active rules.
- **[gap]** — a known limitation with a business consequence.
- **[open]** — genuinely undecided; see [open-questions.md](docs/open-questions.md).
