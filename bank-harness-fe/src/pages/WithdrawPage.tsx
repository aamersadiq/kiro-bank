import { Link, useSearchParams } from 'react-router-dom';
import { useAccounts } from '../hooks/useAccounts';
import { useWithdraw } from '../hooks/useTransactions';
import { SingleAccountTxnForm } from '../components/SingleAccountTxnForm';
import { Spinner } from '../components/Spinner';
import { ErrorBanner, SuccessBanner } from '../components/Banner';
import { Money } from '../components/Money';
import type { DepositFormValues } from '../lib/validation';

export function WithdrawPage() {
  const [params] = useSearchParams();
  const accounts = useAccounts();
  const withdraw = useWithdraw();

  const submit = async (values: DepositFormValues) => {
    await withdraw.mutateAsync(values);
  };

  return (
    <section className="page page--narrow">
      <h1>Withdraw</h1>
      <p className="page__subtitle">
        Take money out of an account. Withdrawals above the balance are rejected (no overdraft).
      </p>

      <div className="card">
        {accounts.isLoading && <Spinner label="Loading accounts…" />}
        {accounts.isError && (
          <ErrorBanner error={accounts.error} onRetry={() => accounts.refetch()} />
        )}
        {accounts.data && accounts.data.length === 0 && (
          <div className="empty">
            <p>No accounts yet.</p>
            <Link to="/accounts/new" className="btn btn--primary">
              Create an account
            </Link>
          </div>
        )}
        {accounts.data && accounts.data.length > 0 && (
          <>
            {withdraw.isSuccess && withdraw.data && (
              <SuccessBanner>
                Withdrew <Money value={withdraw.data.amount} /> — transaction{' '}
                {withdraw.data.status.toLowerCase()}.
              </SuccessBanner>
            )}
            <SingleAccountTxnForm
              accounts={accounts.data}
              defaultAccountId={params.get('accountId') ?? undefined}
              submitLabel="Withdraw"
              pendingLabel="Withdrawing…"
              isPending={withdraw.isPending}
              error={withdraw.isError ? withdraw.error : null}
              onSubmit={submit}
            />
          </>
        )}
      </div>
    </section>
  );
}
