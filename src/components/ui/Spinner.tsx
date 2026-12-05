export function Spinner({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="mx-auto my-6 size-9 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600"
    />
  );
}
