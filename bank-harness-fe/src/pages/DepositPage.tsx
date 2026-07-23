import { Link, useSearchParams } from 'react-router-dom';
import { useAccounts } from '../hooks/useAccounts';
import { useDeposit } from '../hooks/useTransactions';
import { SingleAccountTxnForm } from '../components/SingleAccountTxnForm';
import { Spinner } from '../components/Spinner';
import { ErrorBanner, SuccessBanner } from '../components/Banner';
import { Money } from '../components/Money';
import type { DepositFormValues } from '../lib/validation';

export function DepositPage() {
  const [params] = useSearchParams();
  const accounts = useAccounts();
  const deposit = useDeposit();

  const submit = async (values: DepositFormValues) => {
    await deposit.mutateAsync(values);
  };

  return (
    <section className="page page--narrow">
      <h1>Deposit</h1>
      <p className="page__subtitle">Add money to an account.</p>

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
            {deposit.isSuccess && deposit.data && (
              <SuccessBanner>
                Deposited <Money value={deposit.data.amount} /> — transaction{' '}
                {deposit.data.status.toLowerCase()}.
              </SuccessBanner>
            )}
            <SingleAccountTxnForm
              accounts={accounts.data}
              defaultAccountId={params.get('accountId') ?? undefined}
              submitLabel="Deposit"
              pendingLabel="Depositing…"
              isPending={deposit.isPending}
              error={deposit.isError ? deposit.error : null}
              onSubmit={submit}
            />
          </>
        )}
      </div>
    </section>
  );
}
