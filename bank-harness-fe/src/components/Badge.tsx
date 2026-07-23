import type { TransactionStatus, TransactionType } from '../api/types';

export function TypeBadge({ type }: { type: TransactionType }) {
  return <span className={`badge badge--${type.toLowerCase()}`}>{type}</span>;
}

export function StatusBadge({ status }: { status: TransactionStatus }) {
  return <span className={`badge badge--${status.toLowerCase()}`}>{status}</span>;
}
