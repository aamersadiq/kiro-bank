import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAccounts } from '../hooks/useAccounts';
import { useTransfer } from '../hooks/useTransactions';
import { transferSchema, type TransferFormValues } from '../lib/validation';
import { Field } from '../components/Field';
import { AccountSelect } from '../components/AccountSelect';
import { Spinner } from '../components/Spinner';
import { ErrorBanner, SuccessBanner } from '../components/Banner';
import { Money } from '../components/Money';

export function TransferPage() {
  const [params] = useSearchParams();
  const accounts = useAccounts();
  const transfer = useTransfer();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      fromAccountId: params.get('fromAccountId') ?? '',
      toAccountId: params.get('toAccountId') ?? '',
      amount: undefined,
      description: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await transfer.mutateAsync(values);
      reset({ fromAccountId: values.fromAccountId, toAccountId: '', amount: undefined, description: '' });
    } catch {
      // Surfaced via the error banner (e.g. "Insufficient funds").
    }
  });

  return (
    <section className="page page--narrow">
      <h1>Transfer</h1>
      <p className="page__subtitle">Move money from one account to another.</p>

      <div className="card">
        {accounts.isLoading && <Spinner label="Loading accounts…" />}
        {accounts.isError && (
          <ErrorBanner error={accounts.error} onRetry={() => accounts.refetch()} />
        )}
        {accounts.data && accounts.data.length < 2 && (
          <div className="empty">
            <p>You need at least two accounts to make a transfer.</p>
            <Link to="/accounts/new" className="btn btn--primary">
              Create an account
            </Link>
          </div>
        )}
        {accounts.data && accounts.data.length >= 2 && (
          <form className="form" noValidate onSubmit={onSubmit}>
            {transfer.isError && <ErrorBanner error={transfer.error} />}
            {transfer.isSuccess && transfer.data && (
              <SuccessBanner>
                Transferred <Money value={transfer.data.amount} /> — transaction{' '}
                {transfer.data.status.toLowerCase()}.
              </SuccessBanner>
            )}
            <Field label="From account" htmlFor="fromAccountId" error={errors.fromAccountId?.message}>
              <AccountSelect
                id="fromAccountId"
                accounts={accounts.data}
                placeholder="Source account…"
                {...register('fromAccountId')}
              />
            </Field>
            <Field label="To account" htmlFor="toAccountId" error={errors.toAccountId?.message}>
              <AccountSelect
                id="toAccountId"
                accounts={accounts.data}
                placeholder="Target account…"
                {...register('toAccountId')}
              />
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
              <input
                id="description"
                type="text"
                placeholder="e.g. Rent split"
                {...register('description')}
              />
            </Field>
            <div className="form__actions">
              <button type="submit" className="btn btn--primary" disabled={transfer.isPending}>
                {transfer.isPending ? 'Transferring…' : 'Transfer'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
