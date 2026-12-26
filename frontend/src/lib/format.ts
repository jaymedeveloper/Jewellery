/** Indian currency formatting (e.g. ₹4,72,000) & Cloudinary responsive URL optimizer */
export function formatINR(value: number | string | null | undefined, symbol = '₹'): string {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return `${symbol}0`;
  return `${symbol}${num.toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Automatically injects Cloudinary transformations (`f_auto,q_auto,w_...`) when the image
 * is hosted on Cloudinary, keeping local & other URLs untouched for max speed.
 */
export function optimizeMediaUrl(url: string | null | undefined, width = 900): string {
  if (!url) return '/images/prod_lock_pendant.jpg';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/') && !url.includes('/f_auto')) {
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
  }
  return url;
}
