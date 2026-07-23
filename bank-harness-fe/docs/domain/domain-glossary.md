# Domain Glossary

> **Last updated:** 2026-07-21
> **Scope:** Business language used in the bank-harness front end
> **Mode:** full
> **Status:** accepted knowledge unless flagged — see ../_discovery/assumptions-register.md

| Term | Meaning | Also known as / code name | Related |
|---|---|---|---|
| Account | A bank account with a name and a balance. Opens with a zero balance. No owner/customer field exists yet. | `Account` type | Transaction |
| Transaction | A single money movement: a deposit, withdrawal, or transfer | `Transaction` type | Account, Deposit, Withdrawal, Transfer |
| Deposit | A transaction that adds money to one account | `TransactionType.DEPOSIT` | Transaction |
| Withdrawal | A transaction that removes money from one account; rejected if it would take the balance below zero (no overdraft) | `TransactionType.WITHDRAWAL` | Transaction, no-overdraft rule |
| Transfer | A transaction that moves money from one account to a different account in a single operation | `TransactionType.TRANSFER` | Transaction |
| Signed amount | A transaction's amount recast as positive (money in) or negative (money out) relative to whichever account is currently being viewed. Not a stored field — computed in the UI. | `signedAmount()` in AccountDetailPage.tsx | Transaction, Money |
| Money | The backend's currency-less monetary value object, rounded to 2 decimal places. The front end always displays it with a leading `$` by convention. | `Money` (backend) | Account.balance, Transaction.amount |
| No-overdraft | The rule that a withdrawal or the outgoing side of a transfer cannot exceed the source account's current balance | — | Withdrawal, Transfer, business-rules.md |
| bank-harness | The sibling backend banking API this front end talks to (`../bank-harness`); this repo is its training/practice front end, not a production banking product | — | — |
