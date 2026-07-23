import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Account } from '../api/types';
import { depositSchema, type DepositFormValues } from '../lib/validation';
import { Field } from './Field';
import { AccountSelect } from './AccountSelect';
import { ErrorBanner } from './Banner';

// Shared form for deposit and withdraw (both take { accountId, amount, description }).
interface Props {
  accounts: Account[];
  defaultAccountId?: string;
  submitLabel: string;
  pendingLabel: string;
  isPending: boolean;
  error: unknown;
  onSubmit: (values: DepositFormValues) => Promise<void>;
}

export function SingleAccountTxnForm({
  accounts,
  defaultAccountId,
  submitLabel,
  pendingLabel,
  isPending,
  error,
  onSubmit,
}: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DepositFormValues>({
    resolver: zodResolver(depositSchema),
    defaultValues: { accountId: defaultAccountId ?? '', amount: undefined, description: '' },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      // Keep the account selected for a quick follow-up; clear the rest.
      reset({ accountId: values.accountId, amount: undefined, description: '' });
    } catch {
      // Failure is surfaced via the `error` prop (mutation state).
    }
  });

  return (
    <form className="form" noValidate onSubmit={submit}>
      {error != null && <ErrorBanner error={error} />}
      <Field label="Account" htmlFor="accountId" error={errors.accountId?.message}>
        <AccountSelect id="accountId" accounts={accounts} {...register('accountId')} />
      </Field>
      <Field
        label="Amount"
        htmlFor="amount"
        error={errors.amount?.message}
        hint="Positive, up to 2 decimals"
      >
        <input
          id="amount"
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          placeholder="0.00"
          {...register('amount', { valueAsNumber: true })}
        />
      </Field>
      <Field
        label="Description"
        htmlFor="description"
        error={errors.description?.message}
        hint="3–100 characters"
      >
        <input id="description" type="text" placeholder="e.g. Salary" {...register('description')} />
      </Field>
      <div className="form__actions">
        <button type="submit" className="btn btn--primary" disabled={isPending}>
          {isPending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
