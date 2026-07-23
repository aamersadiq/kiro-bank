# Solution Overview

> **Last updated:** 2026-07-22
> **Scope:** What the banking product does

## The product

A simple self-service banking application. A user can:

- **Open an account** — give it a name; it starts empty.
- **See the accounts** — names and current balances.
- **Deposit** money into an account.
- **Withdraw** money from an account.
- **Transfer** money from one account to another.
- **Review an account's history** — every movement of money in or out, newest first.

That is the complete feature set. There is nothing else the product does: no interest, no fees,
no statements, no payees, no scheduled or recurring payments, no cards, no loans, no customer
onboarding.

## What it is *not*

A training and practice harness standing in for a real self-service banking product. It is
deliberately incomplete — most notably, **it has no concept of a customer**. Accounts belong to
nobody, and anyone using the application can see and act on every account.

Read [constraints-and-gaps.md](constraints-and-gaps.md) before assuming any real-banking
behaviour is present. Several things a banker would take for granted are absent.

## The rules always hold

Whatever a user does and however they do it, **the rules governing money are applied
consistently**. There is no route into the product that skips them, no mode in which they are
relaxed, and no authority that can override them.

Some things a user gets told about immediately as they type — a name that's too short, an amount
that isn't a number. Those early warnings are a courtesy, not the control. The controls
themselves are described in [business-rules.md](business-rules.md), and they apply to every
movement of money without exception.

The one place this is visible to users: **they aren't warned about insufficient funds until they
confirm.** The balance shown on screen may be a moment out of date, so the product waits until
the moment of the movement to judge it truthfully — a late but correct answer in preference to
an early guess about someone's money.

## Timing

Every action is immediate. A deposit, withdrawal, or transfer either completes or is rejected
while the user waits — nothing is queued, batched, held for approval, or settled later. There
are no overnight processes, no scheduled jobs, and no imports or exports of any kind.

This is worth stating plainly because it differs sharply from real banking, where most money
movement is asynchronous and settlement is a distinct step. The product has **no notion of a
movement being in progress**, so requirements assuming a pending period — approval workflows,
cut-off times, cooling-off, cancellation before settlement — have nothing to attach to.

## Where to go next

- The vocabulary the team uses: [glossary.md](glossary.md)
- How the underlying ideas really work: [domain-concepts.md](domain-concepts.md)
- The complete rule set: [business-rules.md](business-rules.md)
- What a user actually does: [customer-journeys.md](customer-journeys.md)
