# Glossary

> **Last updated:** 2026-07-22
> **Scope:** The canonical business vocabulary of the banking product
> **Status:** This is the reference for what these words mean. Where team members or documents
> disagree on a term, this file settles it.

Terms are defined in business language. Where a concept needs more than a sentence, it is
expanded in [domain-concepts.md](domain-concepts.md).

## Accounts and money

| Term | Meaning |
|---|---|
| **Account** | A named holder of money. Always opens empty — there is no opening deposit. An account has no owner: it belongs to no customer or user, because the solution has no concept of either. |
| **Balance** | The money currently in an account. Never negative. Changes only as a result of a completed transaction. |
| **Money** | An amount, always to two decimal places. It has **no currency** — every amount in the solution is in one unnamed unit. The currency symbol a user sees is display decoration only. See [domain-concepts.md](domain-concepts.md#money-has-no-currency). |
| **Amount** | The size of a single movement of money. Always positive. |

## Movements of money

| Term | Meaning |
|---|---|
| **Transaction** | The record of one movement of money. Permanent and never altered once made. |
| **Deposit** | Money into an account from outside the system. There is no source account — the money simply appears. |
| **Withdrawal** | Money out of an account to outside the system. There is no destination account — the money simply leaves. |
| **Transfer** | Money from one account to a different account. Both accounts are inside the system, and they must not be the same account. |
| **Source account** | The account money leaves. A withdrawal and a transfer have one; a deposit does not. |
| **Target account** | The account money arrives in. A deposit and a transfer have one; a withdrawal does not. |
| **Description** | A short note the user must supply with every movement of money, explaining what it was for. Required — there is no way to move money anonymously. |
| **History** | The list of every transaction touching a given account, whether money came in or went out, newest first. |

## Rules and outcomes

| Term | Meaning |
|---|---|
| **No-overdraft** | The rule that an account can never go below zero. A withdrawal, or the outgoing side of a transfer, cannot exceed what the account currently holds. The single most important money rule in the solution, with no exception, override, or approval path. |
| **Insufficient funds** | What the user is told when the no-overdraft rule stops them. The exact wording is fixed and shown to the user directly — treat it as customer-facing copy, not an internal message. |
| **Completed** | A movement of money that succeeded. The balances have changed and the transaction is on record. **This is the only outcome that leaves a trace** — see below. |
| **Rejected** | An attempted movement of money that the rules refused. The user is told immediately, no balance changes, and **no record is kept of the attempt**. See [domain-concepts.md](domain-concepts.md#a-rejected-attempt-leaves-no-trace). |

## Words we deliberately don't use

Terms that sound like they should apply here but don't — using them causes confusion:

| Term | Why not |
|---|---|
| **Customer**, **user account**, **owner** | No such concept exists. Accounts belong to nobody. Say "account", never "the customer's account". |
| **Pending**, **in flight**, **settlement** | Nothing is ever in progress. Every movement of money resolves immediately, while the user waits. |
| **Failed transaction** | Misleading — it implies a record exists to look at. Rejected attempts leave nothing behind. Say "rejected attempt". |
| **Payment**, **payee**, **beneficiary** | The solution has no concept of paying anyone external. Money leaves via a withdrawal, with no destination recorded. |
| **Currency**, **USD**, **dollars** | There is no currency in the solution. Say "amount" or "money". |
| **Statement**, **interest**, **fee**, **overdraft facility** | None of these exist. "Overdraft" appears here only as the name of the rule that forbids going negative. |
