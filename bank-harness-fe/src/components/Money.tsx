import { formatMoney, formatSignedMoney } from '../lib/format';

interface MoneyProps {
  value: number;
  /** Show an explicit +/- sign and colour by direction (for transaction rows). */
  signed?: boolean;
  className?: string;
}

export function Money({ value, signed = false, className }: MoneyProps) {
  const tone = value > 0 ? 'money--pos' : value < 0 ? 'money--neg' : 'money--zero';
  const classes = ['money', signed ? tone : '', className].filter(Boolean).join(' ');
  return <span className={classes}>{signed ? formatSignedMoney(value) : formatMoney(value)}</span>;
}
