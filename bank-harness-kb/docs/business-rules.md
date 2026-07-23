# Business Rules

> **Last updated:** 2026-07-22
> **Scope:** Every rule governing accounts and money
> **Status:** `[rule]` items are enforced today. `[intent]` items are **not** — never present
> them as active.

This is the complete set. If a constraint isn't listed here, the solution doesn't apply it.

## Accounts

- **[rule] An account needs a name** — between 3 and 50 characters.
- **[rule] An account opens empty.** There is no opening deposit, and no way to create an
  account with money already in it.
- **[rule] An account can never go below zero.** See no-overdraft below.
- **[rule] Accounts are never closed.** Once created, an account exists indefinitely. There is
  no closure, archival, or deletion available to anyone.
- **[rule] Accounts have no owner.** They are not tied to a customer or user, so no rule
  restricts who may see or act on any account. See
  [constraints-and-gaps.md](constraints-and-gaps.md#anyone-can-do-anything-to-any-account).

## Every movement of money

These apply equally to deposits, withdrawals, and transfers.

- **[rule] The amount must be positive.** Zero and negative amounts are refused.
- **[rule] Amounts are held to two decimal places.** But note the inconsistency in
  [constraints-and-gaps.md](constraints-and-gaps.md#the-solution-is-inconsistent-about-fractions-of-a-cent).
- **[rule] A description is required** — between 3 and 100 characters. Money cannot be moved
  without saying what it was for.
- **[rule] The account must exist.** Movement against an unknown account is refused.
- **[rule] It happens immediately or not at all.** No queuing, approval, or settlement delay.

## No-overdraft — the central rule

> **[rule] An account can never go below zero.** A withdrawal, or the outgoing side of a
> transfer, is only permitted when the account currently holds at least the amount being moved.

This is the most important rule in the solution. Everything else is a validity check; this one
protects money.

Worth being precise about:

- **There are no exceptions.** No approved overdraft, no arranged limit, no override, no
  authority level, no manual release. Nobody can permit it.
- **It is judged at the moment of the movement**, against the balance right then.
- **The user is told "Insufficient funds"** and nothing else changes. No record of the attempt
  is kept — see [domain-concepts.md](domain-concepts.md#a-rejected-attempt-leaves-no-trace).
- **It holds however the user gets there.** There is no route into the product that skips it.
- **The user isn't warned in advance** — they find out when they confirm. Deliberate: the
  balance on screen may be a moment out of date, so the check is made at the moment of the
  movement rather than guessed at earlier.

## Transfers

- **[rule] Source and target must be different accounts.** A transfer to the same account is
  refused.
- **[rule] Both accounts must exist.**
- **[rule] The source must have enough** — no-overdraft, above.
- **[rule] One transfer is one record**, appearing in both accounts' histories. See
  [domain-concepts.md](domain-concepts.md#a-transfer-is-one-record-not-two).

## Deposits and withdrawals

- **[rule] A deposit names only the account receiving money.** No source is captured.
- **[rule] A withdrawal names only the account losing money.** No destination is captured.
- **[rule] Deposits have no upper limit** beyond being a positive amount. Any sum can be
  deposited, from any unstated source, with no check of any kind.

## What is deliberately NOT a rule

Confirmed absent. Do not assume any of these — several are things a banker would expect:

- ❌ No **minimum balance**.
- ❌ No **maximum single-transaction amount**.
- ❌ No **daily, weekly, or cumulative limits** on activity.
- ❌ No **account types** — no savings, checking, or any distinction between accounts.
- ❌ No **approval or authorisation** for any amount, however large.
- ❌ No **fraud, sanctions, or anti-money-laundering checks** of any kind.
- ❌ No **fees, charges, or interest**.
- ❌ No **restriction on who may act on an account**.
- ❌ No **reversal, cancellation, or correction** of a completed transaction.

## Intended but not built

Stakeholder-confirmed direction. **None of these is implemented — do not present them as active
rules or plan against them without checking.**

- **[intent] Transaction and balance limits** — a per-transaction cap, a daily limit, or a
  minimum balance.
- **[intent] Account types and lifecycle** — savings versus checking, and open/frozen/closed
  states.
- **[intent] Account ownership** — tying accounts to a customer, and restricting access
  accordingly. This is the foundation the other two would build on, and the largest of the
  three. See [constraints-and-gaps.md](constraints-and-gaps.md#anyone-can-do-anything-to-any-account).
