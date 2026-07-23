import { Link } from 'react-router-dom';
import { useAccounts } from '../hooks/useAccounts';
import { Money } from '../components/Money';
import { Spinner } from '../components/Spinner';
import { ErrorBanner } from '../components/Banner';
import { formatDateTime } from '../lib/format';

export function AccountsPage() {
  const { data: accounts, isLoading, isError, error, refetch } = useAccounts();

  return (
    <section className="page">
      <div className="page__head">
        <div>
          <h1>Accounts</h1>
          <p className="page__subtitle">All accounts held in the bank.</p>
        </div>
        <Link to="/accounts/new" className="btn btn--primary">
          + New account
        </Link>
      </div>

      {isLoading && <Spinner label="Loading accounts…" />}
      {isError && <ErrorBanner error={error} onRetry={() => refetch()} />}

      {accounts && accounts.length === 0 && (
        <div className="empty card">
          <p>No accounts yet.</p>
          <Link to="/accounts/new" className="btn btn--primary">
            Create the first account
          </Link>
        </div>
      )}

      {accounts && accounts.length > 0 && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th className="num">Balance</th>
                <th>Created</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => (
                <tr key={account.id}>
                  <td>
                    <Link to={`/accounts/${account.id}`} className="link strong">
                      {account.name}
                    </Link>
                  </td>
                  <td className="num">
                    <Money value={account.balance} />
                  </td>
                  <td className="muted">{formatDateTime(account.createdAt)}</td>
                  <td className="num">
                    <Link to={`/accounts/${account.id}`} className="btn btn--ghost btn--sm">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
