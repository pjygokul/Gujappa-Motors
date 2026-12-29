import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, Wrench, FileText, ArrowRight, Download } from 'lucide-react';
import { apiRequest, downloadAuthenticatedFile } from '../../platform/api';
import { formatDate, formatINR } from '../../platform/format';
import { ErrorBanner, KpiCard, LoadingBlock, PageHeader, StatusPill } from '../../platform/PlatformUI';

export default function CustomerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/customer/dashboard', { scope: 'customer' });
      setData(res.data);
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
        eyebrow="Verified Customer Account"
        title={data?.profile ? `Welcome, ${data.profile.fullName}` : 'Customer Dashboard'}
        subtitle={data?.profile ? `${data.profile.customerCode} · ${data.profile.mobile}${data.profile.city ? ` · ${data.profile.city}` : ''}` : 'View your vehicles, service visits and invoices.'}
      />
      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingBlock />
      ) : data ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <KpiCard label="Registered Vehicles" value={data.totalVehicles} icon={Car} accent="navy" />
            <KpiCard label="Total Service Visits" value={data.totalServiceVisits} icon={Wrench} accent="orange" />
            <KpiCard label="Recent Invoices" value={data.recentInvoices.length} icon={FileText} accent="emerald" />
          </div>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-gujappa-navy">My Vehicles</h2>
              <Link to="/customer/vehicles" className="text-xs font-semibold text-gujappa-orange hover:underline">View All →</Link>
            </div>
            {data.vehicles.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gujappa-border bg-white p-6 text-center text-sm text-gujappa-muted">
                No vehicles linked to your mobile number yet.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.vehicles.map((v) => (
                  <Link
                    key={v.id}
                    to={`/customer/vehicles/${v.id}/history`}
                    className="group rounded-xl border border-gujappa-border bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-gujappa-orange hover:shadow-card"
                  >
                    <span className="inline-block rounded bg-gujappa-navy px-2.5 py-1 font-heading text-[11px] font-bold tracking-[0.1em] text-white">
                      {v.registrationNumber}
                    </span>
                    <h3 className="mt-3 font-heading text-base font-bold text-gujappa-navy group-hover:text-gujappa-orange">
                      {v.manufacturer} {v.model}
                    </h3>
                    <p className="text-xs text-gujappa-muted">{v.variant || 'Standard'} · {v.fuelType}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-gujappa-orange">
                      View Service History <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-xl border border-gujappa-border bg-white p-5 shadow-sm">
              <h2 className="font-heading text-sm font-bold text-gujappa-navy">Recent Service History</h2>
              {data.recentServiceHistory.length === 0 ? (
                <p className="mt-3 text-xs text-gujappa-muted">No completed service visits recorded yet.</p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {data.recentServiceHistory.map((h) => (
                    <div key={h.id} className="flex items-center justify-between rounded-lg border border-gujappa-border p-3 text-xs">
                      <div>
                        <p className="font-semibold text-gujappa-navy">{h.serviceType}</p>
                        <p className="text-gujappa-muted">{h.vehicle.registrationNumber} · {formatDate(h.serviceDate)} · {h.branch.name}</p>
                      </div>
                      <span className="font-heading font-bold text-gujappa-navy">{formatINR(h.invoiceAmount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-gujappa-border bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-sm font-bold text-gujappa-navy">Recent Invoices</h2>
                <Link to="/customer/invoices" className="text-xs font-semibold text-gujappa-orange hover:underline">All Invoices →</Link>
              </div>
              {data.recentInvoices.length === 0 ? (
                <p className="mt-3 text-xs text-gujappa-muted">No invoices available yet.</p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {data.recentInvoices.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between gap-2 rounded-lg border border-gujappa-border p-3 text-xs">
                      <div>
                        <p className="font-semibold text-gujappa-navy">{inv.invoiceNumber}</p>
                        <p className="text-gujappa-muted">{formatDate(inv.issuedAt)} · {formatINR(inv.totalAmount)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusPill status={inv.paymentStatus} />
                        <button
                          type="button"
                          onClick={() => downloadAuthenticatedFile(`/customer/invoices/${inv.id}/pdf`, `GUJAPPA-${inv.invoiceNumber}.pdf`, 'customer')}
                          className="rounded-md border border-gujappa-border p-1.5 text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                          title="Download PDF"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      ) : null}
    </div>
  );
}
