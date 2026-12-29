export function formatINR(amount, showDecimals = false) {
  const num = Number(amount || 0);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num);
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function statusColor(status = '') {
  const s = String(status).toUpperCase();
  if (['PAID', 'COMPLETED', 'ACTUAL', 'ACTIVE'].includes(s)) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (['PARTIAL', 'IN_PROGRESS', 'INSPECTION', 'QUALITY_CHECK', 'READY_FOR_DELIVERY', 'MEDIUM'].includes(s)) {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  if (['UNPAID', 'CANCELLED', 'CRITICAL', 'HIGH', 'OVERDUE'].includes(s)) {
    return 'bg-red-50 text-red-700 border-red-200';
  }
  if (['PREDICTION', 'WAITING_PARTS'].includes(s)) {
    return 'bg-orange-50 text-gujappa-orange border-gujappa-orange/30';
  }
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

export function labelize(str = '') {
  return String(str)
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
