import type { Account } from './schemas';

const variants: Record<Account['status'], { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-green-100 text-green-800' },
  inactive: { label: 'Inactive', className: 'bg-slate-200 text-slate-700' },
};

export function StatusBadge({ status }: { status: Account['status'] }) {
  const { label, className } = variants[status];

  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}>
      {label}
    </span>
  );
}
