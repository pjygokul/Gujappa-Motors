import React, { useCallback, useEffect, useState } from 'react';
import { Download, BarChart3 } from 'lucide-react';
import { apiRequest, downloadAuthenticatedFile } from '../../platform/api';
import { EmptyState, ErrorBanner, LoadingBlock, PageHeader } from '../../platform/PlatformUI';

const REPORT_TYPES = [
  { id: 'sales', label: 'Sales Report' },
  { id: 'revenue', label: 'Revenue Report' },
  { id: 'expenses', label: 'Expenses Report' },
  { id: 'customers', label: 'Customer Report' },
  { id: 'services', label: 'Service Report' },
  { id: 'inventory', label: 'Inventory Report' },
];

export default function AdminReports() {
  const [type, setType] = useState('sales');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (t) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/admin/reports/${t}`);
      setReport(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(type);
  }, [load, type]);

  return (
    <div>
      <PageHeader
        eyebrow="Operational Analytics"
        title="Reports & CSV Exports"
        subtitle="Generate live financial, operational and inventory reports from PostgreSQL."
        actions={
          <button
            type="button"
            onClick={() => downloadAuthenticatedFile(`/admin/reports/${type}?format=csv`, `gujappa-${type}-report.csv`, 'admin')}
            className="btn-primary !py-2.5 !px-5"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        }
      />

      <ErrorBanner message={error} onRetry={() => load(type)} />

      <div className="mb-5 flex flex-wrap gap-2">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt.id}
            type="button"
            onClick={() => setType(rt.id)}
            className={`rounded-lg px-4 py-2 font-heading text-xs font-semibold transition-colors ${
              type === rt.id
                ? 'bg-gujappa-navy text-white'
                : 'border border-gujappa-border bg-white text-gujappa-navy hover:border-gujappa-orange'
            }`}
          >
            {rt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingBlock />
      ) : !report || report.rows.length === 0 ? (
        <EmptyState icon={BarChart3} title="No records in this report" description="Records will appear here once entries exist in PostgreSQL." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gujappa-border bg-white shadow-sm">
          <div className="border-b border-gujappa-border bg-gujappa-silver/50 px-4 py-2.5 text-xs font-semibold text-gujappa-navy">
            {report.totalRows} row(s)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-gujappa-border bg-gujappa-silver/70 font-heading text-[10px] uppercase tracking-[0.08em] text-gujappa-navy">
                <tr>
                  {report.headers.map((h) => (
                    <th key={h} className="whitespace-nowrap px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gujappa-border">
                {report.rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-gujappa-silver/40">
                    {row.map((cell, ci) => (
                      <td key={ci} className="whitespace-nowrap px-4 py-2.5 text-gujappa-text">{String(cell ?? '')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
