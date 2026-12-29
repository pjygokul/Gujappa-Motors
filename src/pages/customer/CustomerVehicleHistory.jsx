import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Wrench, Calendar, Gauge, Building2, UserCheck } from 'lucide-react';
import { apiRequest, downloadAuthenticatedFile } from '../../platform/api';
import { formatDate, formatINR } from '../../platform/format';
import { EmptyState, ErrorBanner, LoadingBlock, PageHeader } from '../../platform/PlatformUI';

export default function CustomerVehicleHistory() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(`/customer/vehicles/${id}/history`, { scope: 'customer' });
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const vehicle = data?.vehicle;
  const history = data?.history || [];
  const isCurrentOwner = data?.isCurrentOwner !== false;

  return (
    <div>
      <Link to="/customer/vehicles" className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gujappa-navy hover:text-gujappa-orange">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My Vehicles
      </Link>

      <PageHeader
        eyebrow="Complete Chronological Record"
        title={vehicle ? `${vehicle.registrationNumber} — Service History` : 'Vehicle Service History'}
        subtitle={vehicle ? `${vehicle.manufacturer} ${vehicle.model} ${vehicle.variant || ''} · ${vehicle.fuelType} · ${(vehicle.currentOdometer || 0).toLocaleString('en-IN')} km` : ''}
        actions={
          vehicle && (
            <button
              type="button"
              onClick={() =>
                downloadAuthenticatedFile(
                  `/customer/vehicles/${vehicle.id}/history/pdf`,
                  `GUJAPPA-History-${vehicle.registrationNumber}.pdf`,
                  'customer'
                )
              }
              className="btn-primary !py-2.5 !px-5"
            >
              <Download className="h-4 w-4" />
              Download Full History PDF
            </button>
          )
        }
      />

      <ErrorBanner message={error} onRetry={load} />

      {!loading && vehicle && (
        <div className={`mb-5 rounded-xl border px-4 py-3 text-xs ${
          isCurrentOwner
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-slate-200 bg-slate-50 text-slate-700'
        }`}>
          {isCurrentOwner ? (
            <span>
              <strong>Complete Vehicle History:</strong> As the current owner, you can view all past service records for this vehicle, including maintenance performed under previous ownership (previous owners&apos; personal details remain hidden for privacy).
            </span>
          ) : (
            <span>
              <strong>Previous Ownership Archive:</strong> Showing all service reports recorded during your ownership period ({formatDate(data?.ownershipStart)} → {data?.ownershipEnd ? formatDate(data.ownershipEnd) : 'Transferred'}). Subsequent services performed for later owners are not shown.
            </span>
          )}
        </div>
      )}

      {loading ? (
        <LoadingBlock />
      ) : history.length === 0 ? (
        <EmptyState icon={Wrench} title="No service history logged yet" description="Completed service visits will appear here automatically." />
      ) : (
        <div className="relative space-y-5 border-l-2 border-gujappa-orange/40 pl-5 sm:pl-7">
          {history.map((h) => {
            const parts = Array.isArray(h.partsReplaced) ? h.partsReplaced : [];
            return (
              <div key={h.id} className="relative rounded-2xl border border-gujappa-border bg-white p-5 shadow-sm sm:p-6">
                <span className="absolute -left-[29px] top-6 h-4 w-4 rounded-full border-2 border-gujappa-orange bg-white sm:-left-[37px]" />

                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-lg font-bold text-gujappa-navy">{h.serviceType}</h2>
                      {h.ownershipPeriod === 'PREVIOUS_OWNER' ? (
                        <span className="rounded-full border border-gujappa-orange/30 bg-gujappa-orange-soft px-2.5 py-0.5 font-heading text-[9.5px] font-bold uppercase tracking-[0.06em] text-gujappa-orange">
                          Previous Owner Period
                        </span>
                      ) : (
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-heading text-[9.5px] font-bold uppercase tracking-[0.06em] text-emerald-700">
                          Your Ownership
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gujappa-muted">
                      <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-gujappa-orange" />{formatDate(h.serviceDate)}</span>
                      <span className="inline-flex items-center gap-1"><Gauge className="h-3.5 w-3.5 text-gujappa-orange" />{(h.odometerReading || 0).toLocaleString('en-IN')} km</span>
                      <span className="inline-flex items-center gap-1"><Building2 className="h-3.5 w-3.5 text-gujappa-orange" />{h.branch?.name}</span>
                      {h.advisor && <span className="inline-flex items-center gap-1"><UserCheck className="h-3.5 w-3.5 text-gujappa-orange" />Advisor: {h.advisor.fullName}</span>}
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-heading text-xl font-bold text-gujappa-navy">{formatINR(h.invoiceAmount)}</p>
                    <p className="text-[11px] text-gujappa-muted">Labour: {formatINR(h.labourCharges)} · Parts: {formatINR(h.partsCharges)}</p>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 border-t border-gujappa-border pt-4 text-xs sm:grid-cols-3">
                  <div>
                    <p className="font-heading text-[10px] font-bold uppercase tracking-[0.1em] text-gujappa-orange">Complaints</p>
                    <p className="mt-1 leading-relaxed text-gujappa-text">{h.complaints || '—'}</p>
                  </div>
                  <div>
                    <p className="font-heading text-[10px] font-bold uppercase tracking-[0.1em] text-gujappa-orange">Inspection</p>
                    <p className="mt-1 leading-relaxed text-gujappa-text">{h.inspectionNotes || '—'}</p>
                  </div>
                  <div>
                    <p className="font-heading text-[10px] font-bold uppercase tracking-[0.1em] text-gujappa-orange">Repairs Performed</p>
                    <p className="mt-1 leading-relaxed text-gujappa-text">{h.repairsPerformed || '—'}</p>
                  </div>
                </div>

                {parts.length > 0 && (
                  <div className="mt-4 rounded-xl bg-gujappa-silver/60 p-3 text-xs">
                    <p className="font-heading text-[10px] font-bold uppercase tracking-[0.1em] text-gujappa-navy">Parts Replaced</p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {parts.map((p, idx) => (
                        <span key={idx} className="rounded border border-gujappa-border bg-white px-2.5 py-1 text-[11px]">
                          {p.name} × {p.quantity} ({formatINR(p.unitPrice)})
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2 border-t border-gujappa-border pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      downloadAuthenticatedFile(
                        `/customer/service-records/${h.id}/pdf`,
                        `GUJAPPA-Service-${vehicle.registrationNumber}-${h.id.slice(-6)}.pdf`,
                        'customer'
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gujappa-border bg-white px-3 py-2 text-xs font-semibold text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Service Record PDF
                  </button>
                  {h.invoice && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadAuthenticatedFile(
                          `/customer/invoices/${h.invoice.id}/pdf`,
                          `GUJAPPA-${h.invoice.invoiceNumber}.pdf`,
                          'customer'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gujappa-navy px-3 py-2 text-xs font-semibold text-white hover:bg-gujappa-navy-deep"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Invoice PDF ({h.invoice.invoiceNumber})
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
