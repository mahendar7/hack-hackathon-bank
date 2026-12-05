import type { BeneficiaryRelationship } from '../../types/index';

type PaletteKey = 'primary' | 'secondary' | 'info' | 'warning' | 'success';

/** Colour used for a relationship's chip and avatar. */
export const RELATIONSHIP_COLOR: Record<BeneficiaryRelationship, PaletteKey> = {
  Family: 'secondary',
  Friend: 'primary',
  Colleague: 'info',
  Business: 'warning',
  Other: 'success',
};

/** "Amit Kumar Patel" -> "AP" */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

/** Shows only the last 4 digits of an account number: "•••• 7890". */
export function maskAccountNumber(accountNumber: string): string {
  if (accountNumber.length <= 4) return accountNumber;
  return `•••• ${accountNumber.slice(-4)}`;
}

/** "2024-02-10T10:00:00Z" -> "10 Feb 2024" */
export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
