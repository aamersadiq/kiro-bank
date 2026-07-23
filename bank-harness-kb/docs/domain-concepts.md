# Domain Concepts

> **Last updated:** 2026-07-22
> **Scope:** The models behind the vocabulary — ideas that need more than a glossary line

Read [glossary.md](glossary.md) first for the terms. This file explains the handful of concepts
that are genuinely easy to get wrong, and where getting them wrong leads to bad requirements.

## The account model

An account is little more than **a name and a balance**.

It has no owner, no type, no status, and no lifecycle. It cannot be savings or checking. It
cannot be frozen, dormant, or closed — once opened, an account exists indefinitely and the only
thing about it that ever changes is its balance.

Every account opens **empty**. There is no opening deposit, minimum balance, or funding step, so
a brand-new account can do nothing until money is deposited into it. This trips people up when
writing test scenarios: you cannot withdraw or transfer until you have deposited first.

## The transaction model

A transaction is **the record of a movement that already happened**. It is written once and
never changed, cancelled, reversed, or amended. There is no such thing as undoing a transaction
— correcting a mistake means making an opposite movement, which is itself a new transaction.

Three kinds exist, distinguished by where the money comes from and goes to:

| Kind | From | To |
|---|---|---|
| Deposit | outside the system | one account |
| Withdrawal | one account | outside the system |
| Transfer | one account | a different account |

Money entering or leaving the system entirely — deposits and withdrawals — is **unexplained by
design**. The solution records that money arrived, not where from; that money left, not where
to. There is no counterparty, source of funds, or destination captured anywhere.

### A transfer is one record, not two

This is the concept most often misunderstood. A transfer between two accounts produces a
**single** transaction that names both accounts, not a matched pair of entries.

It follows that the same transaction appears in **both** accounts' histories, and reads
differently depending on which account you're looking at — money leaving one, arriving in the
other. That's a presentation of one shared record, not two records.

Anyone expecting double-entry bookkeeping should not: this is a single-record model, and the
solution has no ledger, no journal, and no accounts of its own to balance against.

## Money has no currency

Every amount in the solution is a plain number to two decimal places. Nothing anywhere records
*what* those units are.

The currency symbol a user sees on screen is decoration — a convention in the display, not a
property of the money. Two consequences worth being explicit about:

- Nothing prevents amounts of different real-world currencies being mixed. The solution simply
  cannot tell.
- Introducing a second currency is not a display change. It changes what an amount *is*, which
  reaches every account, every transaction, every rule, and every screen. Treat it as a
  solution-wide change, never a formatting tweak. See [open-questions.md](open-questions.md).

## Money is always rounded to two decimal places

Any amount is held to two decimal places. This is worth knowing because a user can enter more
precision than that, and the solution does not consistently push back — see
[constraints-and-gaps.md](constraints-and-gaps.md#the-solution-is-inconsistent-about-fractions-of-a-cent).

## A rejected attempt leaves no trace

The single most consequential concept in the solution.

When the rules refuse a movement of money — most commonly the no-overdraft rule — the user is
told immediately, and **that is the end of it**. Nothing is recorded. No entry appears in any
history, no attempt is logged, and no one can afterwards discover that it happened.

The business consequences are significant and easy to overlook:

- **No audit trail of attempts.** Nobody can answer "has this account been repeatedly trying to
  overdraw?" — a question a real bank would very much want answered.
- **Histories show only successes.** An account's history is not a record of activity; it's a
  record of activity that worked. A user seeing an empty history cannot distinguish "nothing was
  attempted" from "everything was refused".
- **No support visibility.** If a user reports "it wouldn't let me pay", there is nothing to
  look at.

Any requirement that depends on knowing about a *failed* attempt is not currently satisfiable.
See [Q-3 in open-questions.md](open-questions.md#open).

## Everything happens immediately

There is no waiting, queueing, batching, approval, or settlement anywhere in the solution. A
movement of money completes or is rejected while the user waits.

This means the solution has no notion of a movement being "in progress", and no state a
transaction can sit in. Requirements that assume a pending period — approval workflows,
cut-off times, cooling-off, cancellation before settlement — have nothing to attach to.
