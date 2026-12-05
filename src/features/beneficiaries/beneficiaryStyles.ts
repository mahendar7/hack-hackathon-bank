/**
 * Styles the shared components/ui/styles.ts doesn't have yet, built from the same base
 * so they look like the rest of the app.
 */
const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50';

export const dangerButtonStyles = `${buttonBase} bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600`;

/** Small square icon button (edit / delete on a card). */
export const iconButtonStyles =
  'rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-brand-600';

/** Matches the input in components/ui/TextField.tsx, for <select> and the search box. */
export const inputStyles =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-2 focus:outline-brand-600';

export const successAlertStyles =
  'rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800';
