# Decisions & Open Questions

> **Last updated:** 2026-07-22
> **Scope:** What's settled, what's been resolved, and what still needs a decision

## Settled — don't relitigate

Deliberate choices. Changing any of these is a real decision, not a cleanup.

| # | Decision | Why |
|---|---|---|
| D-1 | **The rules governing money apply consistently**, however a user gets there. Nothing skips them and nothing overrides them. **Note (2026-07-22):** [R-001](../../ai-assist/requirements/create-account-upgrade/requirements-v1.md) confirms a deliberate first exception — a credit account's no-overdraft floor is `-limit`, not `0`. Treat D-1 as holding for every account **except** a credit account against its own limit. | One answer to "what will the product do", regardless of route. |
| D-7 | **Account types were built ahead of account ownership**, reversing the recommendation at [Q-4](#open) (ownership first, as the foundation for the other `[intent]` items). Confirmed during refinement of [R-001](../../ai-assist/requirements/create-account-upgrade/requirements-v1.md). | Q-4's recommended order was a suggestion, not a constraint — the stakeholder chose to proceed without ownership. The "anyone can act on any account" gap therefore now extends to credit accounts too: anyone can draw any credit account down to `-limit`, not only their own. |
| D-2 | **The user isn't warned about insufficient funds until they confirm.** | The balance on screen is a moment out of date, so an early warning could only be a guess — and a wrong guess about someone's money is worse than a late but correct answer. |
| D-3 | **A transfer is one record naming two accounts, not a matched pair of entries.** | Simplicity. It appears in both histories, read from each account's point of view. |
| D-4 | **Deposits and withdrawals record no counterparty.** Money appears from and disappears to nowhere. | The product's boundary. Recording a source or destination would mean modelling the outside world. |
| D-5 | **Every action is immediate.** Nothing is queued, approved, or settled later. | Keeps this a teaching harness rather than a banking platform. |
| D-6 | **The wording a user sees when refused is fixed and business-owned.** | It's customer-facing copy, not an internal message — treat changes accordingly. |

## Resolved

Previously uncertain, now settled. Recorded so they don't get reopened.

| Question | Resolution (2026-07-22) |
|---|---|
| Is "source and target must differ" on transfers a real rule, or just a convenience check as the user types? | **A real rule.** It holds however the transfer is attempted. |
| Do the checks a user sees while typing match the rules actually applied? | **Almost.** Name, description, and positive-amount match exactly. **Decimal precision does not** — see Q-1. |
| Can a user ever see a movement of money that's in progress, or one that failed? | **No.** Every movement resolves immediately, and only successes are recorded. Both are unreachable. |
| Which of the three `[intent]` items comes first — limits, account types, or account ownership? (Q-4, recommendation was ownership) | **Account types**, not ownership — see [D-7](#settled--dont-relitigate). The recommendation below was not followed; kept here for its reasoning, not as live guidance. |

## Open

Each has a recommendation, not just a question.

| # | Question | Recommendation |
|---|---|---|
| Q-1 | **Fractions of a cent** — should an amount with too much precision be refused, or accepted and rounded? Today it's inconsistent. | **Refuse it.** Silently changing the amount someone asked to move is the wrong default, and consistency matters more than convenience here. |
| Q-2 | **Does a training harness need transfers to be all-or-nothing?** See [constraints-and-gaps.md](constraints-and-gaps.md#a-transfer-can-lose-money). | If the harness is used to *teach*, this may be the most valuable thing in it to discuss. Recommend documenting it loudly — done — rather than resolving it quietly. Decide deliberately, and revisit immediately if the product is ever used for anything real. |
| Q-3 | **Should refused attempts be recorded?** | Yes, if any requirement depends on seeing them — audit, support, or spotting repeated overdraft attempts. It would also make the lost-money case in Q-2 detectable. Note it changes what an account history *is*, with user-facing consequences to think through. |

## Keeping this KB honest

This describes the product as of **2026-07-22**, and goes stale exactly as fast as the product
changes. Nothing automatically verifies it — see
[constraints-and-gaps.md](constraints-and-gaps.md#nothing-checks-that-the-product-behaves-as-described).

The pages most sensitive to change are [business-rules.md](business-rules.md) and
[constraints-and-gaps.md](constraints-and-gaps.md): if a rule is added or a gap closed, they are
wrong until updated.

Before adding anything, re-read the scope test in [`../CLAUDE.md`](../CLAUDE.md#scope). If it
only makes sense with code open, it doesn't belong here.
