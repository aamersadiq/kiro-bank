# Workflows

> **Last updated:** 2026-07-21
> **Scope:** Key end-to-end processes in the bank-harness front end
> **Mode:** full
> **Status:** accepted knowledge unless flagged — see ../_discovery/assumptions-register.md

## Create account

**Actors:** any user of the app · **Trigger:** "+ New account" · **Outcome:** a new
zero-balance account exists and the user lands on its detail page.

```mermaid
flowchart TD
  start([User clicks "New account"]) --> form[Enter account name]
  form --> validate{Name 3-50 chars?}
  validate -->|no| formErr[Inline validation error]
  formErr --> form
  validate -->|yes| submit[POST /accounts]
  submit --> apiOk{API accepts?}
  apiOk -->|yes| detail[Navigate to /accounts/:id]
  apiOk -->|no| banner[Error banner with API message]
  banner --> form
```

- **Decision points:** client-side name-length validation before any request is made.
- **Unhappy paths:** any API failure (validation or otherwise) surfaces via an error banner;
  the form stays filled in for correction.

## Deposit / Withdraw

Both share one flow and one form component (`SingleAccountTxnForm`) since they take the same
shape (`accountId`, `amount`, `description`); withdraw additionally can fail the no-overdraft
check server-side.

**Actors:** any user of the app · **Trigger:** "Deposit"/"Withdraw" nav link, or a "Deposit" /
"Withdraw" quick-action button from an account's detail page (which prefills the account via
`?accountId=`) · **Outcome:** the account's balance changes and a new transaction appears in
its history.

```mermaid
flowchart TD
  start([User opens Deposit or Withdraw]) --> prefill[Account prefilled from ?accountId, if present]
  prefill --> form[Select account, enter amount + description]
  form --> validate{Valid? amount>0, <=2dp; desc 3-100}
  validate -->|no| formErr[Inline validation error]
  formErr --> form
  validate -->|yes| submit[POST /transactions/deposit or /withdraw]
  submit --> apiOk{API accepts?}
  apiOk -->|yes: withdraw within balance, or any deposit| success[Success banner; account + txn caches invalidated]
  apiOk -->|no: e.g. Insufficient funds| banner[Error banner with API message]
  banner --> form
  success --> form
```

- **Decision points:** for withdraw, the no-overdraft check happens server-side — the front
  end has no local balance check of its own.
- **Unhappy paths:** insufficient funds (withdraw only) and any other API-side validation
  failure surface via the same error-banner mechanism, driven entirely by the API's message.
- **Post-success behaviour:** the form resets but keeps the selected account, to support
  quickly repeating the action.

## Transfer

**Actors:** any user of the app · **Trigger:** "Transfer" nav link, or the "Transfer"
quick-action from an account's detail page (prefills `fromAccountId` via
`?fromAccountId=`) · **Outcome:** money moves from one account to a different one; one
transaction records both legs.

```mermaid
flowchart TD
  start([User opens Transfer]) --> gate{At least 2 accounts exist?}
  gate -->|no| empty["Prompt to create an account"]
  gate -->|yes| prefill[From-account prefilled from ?fromAccountId, if present]
  prefill --> form[Select from/to accounts, amount, description]
  form --> validate{Valid? from != to; amount>0, <=2dp; desc 3-100}
  validate -->|no| formErr[Inline validation error]
  formErr --> form
  validate -->|yes| submit[POST /transactions/transfer]
  submit --> apiOk{API accepts? e.g. sufficient funds}
  apiOk -->|yes| success[Success banner; account + txn caches invalidated]
  apiOk -->|no| banner[Error banner with API message]
  banner --> form
  success --> form
```

- **Decision points:** the transfer form is only shown once at least two accounts exist; the
  source/target-must-differ check is client-side only (see business-rules.md).
- **Unhappy paths:** same error-banner pattern as deposit/withdraw, driven by the API's
  message (e.g. insufficient funds in the source account).
- **Post-success behaviour:** the form resets but keeps the source account selected, clearing
  the target account and amount/description.

## View account & history

**Actors:** any user of the app · **Trigger:** clicking an account from the accounts list, or
navigating directly to `/accounts/:id` · **Outcome:** the account's current balance and full
transaction history are displayed, amounts signed from that account's perspective.

- **Decision points:** none — a read-only view.
- **Unhappy paths:** loading and error states for both the account and its transactions are
  shown independently (one can fail while the other succeeds), each with its own retry.
