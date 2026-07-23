# Customer Journeys

> **Last updated:** 2026-07-22
> **Scope:** What a user does, end to end, and what can go wrong

Every journey below completes while the user waits. There is no journey in this solution that
spans more than one sitting, involves anyone other than the user, or continues after they leave.

## Opening an account

The user gives a name and the account is created, empty. They land on the new account's page.

The only thing that can go wrong is a name that's too short or too long, which the user is told
about before anything is submitted.

**The catch worth knowing:** a new account can do nothing. It holds no money, so it cannot be
withdrawn from or transferred out of. The first useful action on any new account is always a
deposit.

## Putting money in

The user picks an account, enters an amount and a description, and confirms. The balance goes
up and the movement appears in that account's history.

This is the journey with the fewest ways to fail — there is **no limit on deposits** and no
check on where the money came from. Any amount can be deposited at any time.

## Taking money out

The same shape as a deposit, with one important difference: it can be refused.

```mermaid
flowchart TD
  s([User chooses an account, amount, description]) --> v{Amount and description valid?}
  v -->|no| ve[Told immediately, before submitting]
  ve --> s
  v -->|yes| f{Does the account hold enough?}
  f -->|no| r["Refused — 'Insufficient funds'.<br/>Nothing changes. No record kept."]
  r --> s
  f -->|yes| ok[Balance reduced, movement recorded in history]
```

**The moment that matters** is the funds check. The user finds out only after confirming —
there is no warning in advance, because the balance can only be judged truthfully at the
instant of the movement.

When refused, the user is told and their input is kept so they can adjust and retry. Nothing
else happens: no balance changes, and **no record of the attempt survives**. From the outside,
it is as though the user never tried. See
[domain-concepts.md](domain-concepts.md#a-rejected-attempt-leaves-no-trace).

## Moving money between accounts

The user picks a source account, a different target account, an amount, and a description.

Only available once **at least two accounts exist** — with one account there is nowhere to
transfer to, and the user is prompted to create another.

It can be refused for the same reason a withdrawal can: the source account doesn't hold enough.
It is also refused if source and target are the same account.

On success, **one** movement is recorded, visible in both accounts' histories — leaving one,
arriving in the other.

> ⚠️ **A transfer is not guaranteed all-or-nothing.** In rare failure conditions money can
> leave the source without arriving in the target, and nothing records that it happened. This
> is a real limitation, not a theoretical one — see
> [constraints-and-gaps.md](constraints-and-gaps.md#a-transfer-can-lose-money).

## Reviewing an account

The user opens an account and sees its current balance and every movement of money that has
touched it, newest first, each shown as money in or money out from that account's point of
view.

**What the history is not:** a record of everything attempted. Only successful movements appear.
A user who has been repeatedly refused sees exactly the same history as a user who has done
nothing at all.

## Journeys that don't exist

Worth stating, because they're commonly assumed:

- **No signing in.** There is no login, identity, or session. Opening the application shows
  every account that exists.
- **No finding "my" accounts.** Accounts belong to nobody; the user always sees all of them.
- **No correcting or cancelling.** A completed movement cannot be reversed, amended, or undone.
  The only remedy is an opposite movement, recorded as its own separate transaction.
- **No closing an account**, emptied or otherwise.
- **No paying anyone.** Money leaves the system via a withdrawal, with no destination recorded.
