// The backend's Money value object is currency-less and rounded to 2 decimals;
// we display a leading "$" purely as a convention (matching Money.toString()).

const moneyFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatMoney(value: number): string {
  return `$${moneyFormatter.format(value)}`;
}

/** Signed money for transaction rows, e.g. "+$100.00" / "-$50.00". */
export function formatSignedMoney(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}${formatMoney(Math.abs(value))}`;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
