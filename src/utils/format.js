// Currency formatting — single Intl.NumberFormat instance reused app-wide.
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Format a number as USD. Non-finite input safely renders as $0.00. */
export function formatCurrency(value) {
  return usd.format(Number.isFinite(value) ? value : 0);
}

/** Format an ISO date string as e.g. "Nov 30, 2026". Returns null for missing/invalid input. */
export function formatDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/** Format an ISO timestamp as e.g. "Nov 30, 2026, 3:42 PM". */
export function formatDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
