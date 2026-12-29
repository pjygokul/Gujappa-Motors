import React from 'react';
import { X, AlertCircle } from 'lucide-react';
import { statusColor, labelize } from './format';

export function PageHeader({ title, subtitle, eyebrow, actions }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <p className="font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-gujappa-orange">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 font-heading text-2xl font-bold text-gujappa-navy sm:text-[26px]">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-gujappa-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function KpiCard({ label, value, icon: Icon, hint, accent = 'navy' }) {
  const accentMap = {
    navy: 'bg-gujappa-navy-soft text-gujappa-navy',
    orange: 'bg-gujappa-orange-soft text-gujappa-orange',
    emerald: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-600',
  };
  return (
    <div className="rounded-xl border border-gujappa-border bg-white p-5 shadow-sm transition-shadow hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-heading text-[10.5px] font-semibold uppercase tracking-[0.12em] text-gujappa-muted">
            {label}
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-gujappa-navy">{value}</p>
        </div>
        {Icon && (
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accentMap[accent]}`}>
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      {hint && <p className="mt-2.5 text-xs text-gujappa-muted">{hint}</p>}
    </div>
  );
}

export function StatusPill({ status, children }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-[0.06em] ${statusColor(status)}`}>
      {children || labelize(status)}
    </span>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="mb-5 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function LoadingBlock({ label = 'Loading data…' }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-gujappa-border bg-white p-8">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-gujappa-navy/15 border-t-gujappa-orange" />
      <p className="mt-3 text-xs font-medium text-gujappa-muted">{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gujappa-border bg-white px-6 py-12 text-center">
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gujappa-navy-soft text-gujappa-navy">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="mt-4 font-heading text-base font-bold text-gujappa-navy">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-gujappa-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, size = 'lg' }) {
  if (!open) return null;
  const maxW = size === 'xl' ? 'max-w-3xl' : size === 'sm' ? 'max-w-md' : 'max-w-xl';
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-gujappa-charcoal/55 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className={`relative z-10 flex max-h-[90vh] w-full ${maxW} flex-col overflow-hidden rounded-2xl border border-gujappa-border bg-white shadow-2xl`}>
        <div className="flex items-start justify-between gap-4 border-b border-gujappa-border bg-gujappa-navy px-6 py-4 text-white">
          <div>
            <h2 className="font-heading text-lg font-bold">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-300">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-md bg-white/10 text-white hover:bg-gujappa-orange"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

export const inputClass =
  'w-full rounded-lg border border-gujappa-border bg-white px-3.5 py-2.5 text-sm text-gujappa-text placeholder:text-gujappa-muted focus:border-gujappa-orange focus:outline-none focus:ring-2 focus:ring-gujappa-orange/20';

export const labelClass = 'mb-1.5 block font-heading text-[11px] font-semibold uppercase tracking-[0.08em] text-gujappa-navy';
