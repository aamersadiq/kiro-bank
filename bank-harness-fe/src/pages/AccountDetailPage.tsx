import { Link, useParams } from 'react-router-dom';
import { useAccount, useAccountTransactions } from '../hooks/useAccounts';
import { Money } from '../components/Money';
import { Spinner } from '../components/Spinner';
import { ErrorBanner } from '../components/Banner';
import { StatusBadge, TypeBadge } from '../components/Badge';
import { formatDateTime } from '../lib/format';
import type { Transaction } from '../api/types';

// Amount from THIS account's perspective: money in is positive, money out negative.
function signedAmount(txn: Transaction, accountId: string): number {
  if (txn.toAccountId === accountId) return txn.amount;
  if (txn.fromAccountId === accountId) return -txn.amount;
  return txn.amount;
}

export function AccountDetailPage() {
  const { id = '' } = useParams();
  const account = useAccount(id);
  const txns = useAccountTransactions(id);

  return (
    <section className="page">
      <div className="breadcrumbs">
        <Link to="/" className="link">
          Accounts
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{account.data?.name ?? 'Account'}</span>
      </div>

      {account.isLoading && <Spinner label="Loading account…" />}
      {account.isError && (
        <ErrorBanner error={account.error} onRetry={() => account.refetch()} />
      )}

      {account.data && (
        <>
          <div className="card account-summary">
            <div>
              <h1>{account.data.name}</h1>
              <p className="muted mono">{account.data.id}</p>
            </div>
            <div className="account-summary__balance">
              <span className="label">Balance</span>
              <Money value={account.data.balance} className="money--xl" />
            </div>
          </div>

          <div className="quick-actions">
            <Link to={`/deposit?accountId=${account.data.id}`} className="btn btn--primary">
              Deposit
            </Link>
            <Link to={`/withdraw?accountId=${account.data.id}`} className="btn">
              Withdraw
            </Link>
            <Link to={`/transfer?fromAccountId=${account.data.id}`} className="btn">
              Transfer
            </Link>
          </div>

          <h2 className="section-title">Transaction history</h2>

          {txns.isLoading && <Spinner label="Loading transactions…" />}
          {txns.isError && <ErrorBanner error={txns.error} onRetry={() => txns.refetch()} />}
          {txns.data && txns.data.length === 0 && (
            <div className="empty card">
              <p>No transactions yet.</p>
            </div>
          )}
          {txns.data && txns.data.length > 0 && (
            <div className="card">
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th className="num">Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {txns.data.map((txn) => (
                    <tr key={txn.id}>
                      <td>
                        <TypeBadge type={txn.type} />
                      </td>
                      <td>{txn.description}</td>
                      <td>
                        <StatusBadge status={txn.status} />
                      </td>
                      <td className="num">
                        <Money value={signedAmount(txn, id)} signed />
                      </td>
                      <td className="muted">{formatDateTime(txn.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
