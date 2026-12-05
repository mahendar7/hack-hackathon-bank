export function formatCurrency(amount: number, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Formats an ISO timestamp as DD-Mon-YYYY, e.g. 01-Dec-2024. */
export function formatDate(timestamp: string) {
  return new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .formatToParts(new Date(timestamp))
    .filter((part) => part.type !== 'literal')
    .sort((a, b) => {
      const order = ['day', 'month', 'year'];
      return order.indexOf(a.type) - order.indexOf(b.type);
    })
    .map((part) => part.value)
    .join('-');
}
