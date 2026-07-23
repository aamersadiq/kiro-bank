import { forwardRef } from 'react';
import type { SelectHTMLAttributes } from 'react';
import type { Account } from '../api/types';
import { formatMoney } from '../lib/format';

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  accounts: Account[];
  placeholder?: string;
}

/** A <select> of accounts. Forwards its ref so it works with react-hook-form register(). */
export const AccountSelect = forwardRef<HTMLSelectElement, Props>(
  ({ accounts, placeholder = 'Select an account…', ...rest }, ref) => (
    <select ref={ref} {...rest}>
      <option value="">{placeholder}</option>
      {accounts.map((account) => (
        <option key={account.id} value={account.id}>
          {account.name} — {formatMoney(account.balance)}
        </option>
      ))}
    </select>
  ),
);

AccountSelect.displayName = 'AccountSelect';
