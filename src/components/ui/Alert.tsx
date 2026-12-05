import type { ReactNode } from 'react';

const variants = {
  error: 'border-red-200 bg-red-50 text-red-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  info: 'border-sky-200 bg-sky-50 text-sky-800',
};

export function Alert({
  severity,
  children,
}: {
  severity: keyof typeof variants;
  children: ReactNode;
}) {
  return (
    <div role="alert" className={`rounded-md border px-4 py-3 text-sm ${variants[severity]}`}>
      {children}
    </div>
  );
}
