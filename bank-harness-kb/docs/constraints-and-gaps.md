# Constraints & Gaps

> **Last updated:** 2026-07-22
> **Scope:** What the solution doesn't do, and why it matters to the business

These are limitations of the solution as a whole. Ordered by consequence.

They are stated here because **each one changes what can reasonably be asked for.** A
requirement that assumes any of these is solved will not survive contact with the system.

## A transfer can lose money

**[gap]** Moving money between accounts is not guaranteed to be all-or-nothing. In a failure
partway through, money can leave the source account without ever arriving in the target.

Why it's worse than it first sounds: because rejected attempts leave no trace, a half-completed
transfer **leaves nothing to find**. There is no record marking it incomplete, no error entry,
and no way for anyone to detect or reconcile it afterwards. The money is simply gone from one
account, with the history showing nothing unusual.

**Business consequence:** the solution cannot guarantee that money is conserved. Any requirement
involving reconciliation, balancing, or trusting the totals needs this addressed first. For a
training harness this is arguably acceptable — and worth discussing openly rather than fixing
quietly. See [Q-2](open-questions.md#open).

## Anyone can do anything to any account

**[gap]** There is no sign-in, no identity, and no concept of a customer anywhere in the
solution. Accounts have no owner. Anyone who can reach the application can see every account and
move money in or out of any of them.

This is **not** a missing login screen. Because accounts have no owner, there is nothing to
check a user against — adding access control means first introducing customers and deciding
which accounts belong to whom, then reworking every screen and rule that currently assumes
everything is visible to everyone.

**Confirmed acceptable** for a training harness standing in for a real product where this hasn't
been built. **An absolute blocker for any use beyond practice and demonstration.**

## No record of what was refused

**[gap]** Only successful movements of money are recorded. A refused attempt is invisible the
moment the user is told.

**Business consequence:** no audit trail of attempts, no ability to spot an account repeatedly
trying to overdraw, and nothing for support to look at when a user reports a problem. Account
histories record what worked, not what was tried. Explained in full in
[domain-concepts.md](domain-concepts.md#a-rejected-attempt-leaves-no-trace).

## One unnamed currency

**[gap]** Money carries no currency. Every amount is in a single unnamed unit, and the symbol
shown on screen is decoration.

**Business consequence:** the solution cannot support more than one currency, cannot detect
amounts of different currencies being mixed, and cannot express an exchange. Adding currency is
a change to what money *is* and reaches everything — not a display change.

## No banking safeguards at all

**[gap]** Beyond no-overdraft, the solution applies no controls to money movement whatsoever:
no limits of any kind, no approval for any amount, no fraud checks, no sanctions or
anti-money-laundering screening, and no record of where deposited money came from or where
withdrawn money went.

Any amount can be deposited from an unstated source and withdrawn to an unstated destination,
at any time, by anyone, with no scrutiny. **Stated plainly because the gap between this and a
real banking product is the single largest thing to keep in view when writing requirements.**

## The solution is inconsistent about fractions of a cent

**[gap]** Amounts are held to two decimal places, but the product doesn't behave consistently
when more precision is supplied. Sometimes it is refused and the user is asked to correct it;
sometimes the extra precision is silently rounded away and accepted.

**Business consequence:** the same input can be refused or quietly altered. Small in scale, but
"silently changing the amount of money someone asked to move" is the wrong default, and the
inconsistency means neither behaviour can be relied on. See [Q-1](open-questions.md#open).

## Nothing is written down when things go wrong

**[gap]** There is no audit log, no activity record beyond successful transactions, and no
retained diagnostics. Combined with refused attempts leaving no trace, a movement of money that
goes wrong leaves essentially nothing behind to investigate.

## Nothing checks that the product behaves as described

**[gap]** Nothing automatically verifies the behaviour described in this KB. Everything recorded
here — including the precision inconsistency above — was established by examination, not by any
routine check.

**Business consequence:** behaviour can quietly diverge from what is documented, and the first
to notice is usually a user. Treat this KB as accurate as of its stated date, not as
continuously guaranteed.
