const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:opacity-50';

export const buttonStyles = {
  primary: `${buttonBase} bg-brand-600 text-white hover:bg-brand-700`,
  outline: `${buttonBase} border border-brand-600 bg-white text-brand-600 hover:bg-brand-50`,
  text: `${buttonBase} text-brand-600 hover:bg-brand-50`,
};

export const cardStyles = 'rounded-lg border border-slate-200 bg-white';

export const linkStyles = 'font-medium text-brand-600 hover:underline';
