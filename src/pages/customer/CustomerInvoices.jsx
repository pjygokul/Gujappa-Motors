import React, { useCallback, useEffect, useState } from 'react';
import { FileText, Download } from 'lucide-react';
import { apiRequest, downloadAuthenticatedFile } from '../../platform/api';
import { formatDate, formatINR } from '../../platform/format';
import { EmptyState, ErrorBanner, LoadingBlock, PageHeader, StatusPill } from '../../platform/PlatformUI';

export default function CustomerInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/customer/invoices', { scope: 'customer' });
      setInvoices(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <PageHeader
        eyebrow="Billing & Receipts"
        title="My Invoices"
        subtitle="Download verified PDF tax invoices for services linked to your account."
      />
      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingBlock />
      ) : invoices.length === 0 ? (
        <EmptyState icon={FileText} title="No invoices found" description="Invoices generated for your vehicles will appear here for PDF download." />
      ) : (
        <div className="space-y-3">
          {invoices.map((inv) => (
            <div key={inv.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-gujappa-border bg-white p-5 shadow-sm sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="font-heading text-base font-bold text-gujappa-navy">{inv.invoiceNumber}</h2>
                  <StatusPill status={inv.paymentStatus} />
                </div>
                <p className="mt-1 text-xs text-gujappa-muted">
                  {formatDate(inv.issuedAt)} · {inv.branch?.name}{inv.vehicle ? ` · ${inv.vehicle.registrationNumber}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-left sm:text-right">
                  <p className="font-heading text-lg font-bold text-gujappa-navy">{formatINR(inv.totalAmount)}</p>
                  {inv.balanceAmount > 0 && (
                    <p className="text-[11px] font-semibold text-red-600">Due: {formatINR(inv.balanceAmount)}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => downloadAuthenticatedFile(`/customer/invoices/${inv.id}/pdf`, `GUJAPPA-${inv.invoiceNumber}.pdf`, 'customer')}
                  className="btn-primary !py-2.5 !px-4"
                >
                  <Download className="h-4 w-4" />
                  PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
