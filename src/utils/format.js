/**
 * Converts an ISO date string (YYYY-MM-DD) to YYYY/MM/DD for display.
 * Falls back gracefully if the input is already in another shape.
 */
export function formatDate(isoDate) {
  if (!isoDate) return '';
  const parts = String(isoDate).split('T')[0].split('-');
  if (parts.length !== 3) return String(isoDate);
  const [year, month, day] = parts;
  return `${year}/${month}/${day}`;
}

/**
 * Formats a number as USD currency with no decimal digits, en-US style.
 * e.g. 1234 -> "$1,234"
 */
export function formatCurrency(amount) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}
