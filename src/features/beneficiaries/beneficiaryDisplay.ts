import type { BeneficiaryRelationship } from '../../types/index';

/**
 * Tailwind classes for each relationship's badge and avatar (same pill style as the
 * account StatusBadge). Full class names are written out so Tailwind can find them.
 */
export const RELATIONSHIP_COLOR: Record<BeneficiaryRelationship, { badge: string; avatar: string }> = {
  Family: { badge: 'bg-rose-100 text-rose-800', avatar: 'bg-rose-100 text-rose-700' },
  Friend: { badge: 'bg-brand-50 text-brand-700', avatar: 'bg-brand-50 text-brand-700' },
  Colleague: { badge: 'bg-sky-100 text-sky-800', avatar: 'bg-sky-100 text-sky-700' },
  Business: { badge: 'bg-amber-100 text-amber-800', avatar: 'bg-amber-100 text-amber-700' },
  Other: { badge: 'bg-slate-200 text-slate-700', avatar: 'bg-slate-200 text-slate-700' },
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
