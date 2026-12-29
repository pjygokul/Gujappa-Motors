import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, ArrowRight, Fuel, Gauge } from 'lucide-react';
import { apiRequest } from '../../platform/api';
import { formatDate } from '../../platform/format';
import { EmptyState, ErrorBanner, LoadingBlock, PageHeader } from '../../platform/PlatformUI';

export default function CustomerVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/customer/vehicles', { scope: 'customer' });
      setVehicles(res.data || []);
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
        eyebrow="Garage"
        title="My Vehicles"
        subtitle="Select any vehicle linked to your verified account to inspect its complete chronological service history and download PDFs."
      />
      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingBlock />
      ) : vehicles.length === 0 ? (
        <EmptyState icon={Car} title="No vehicles linked" description="Please contact GUJAPPA with your mobile number to link your vehicle registration." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <div key={v.id} className="flex flex-col rounded-2xl border border-gujappa-border bg-white p-6 shadow-sm transition-all hover:border-gujappa-orange hover:shadow-card">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded bg-gujappa-navy px-3 py-1 font-heading text-xs font-bold tracking-[0.12em] text-white">
                  {v.registrationNumber}
                </span>
                {v.isCurrentOwner ? (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">Current Owner</span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">Previous Owner</span>
                )}
              </div>
              <h2 className="mt-4 font-heading text-xl font-bold text-gujappa-navy">
                {v.manufacturer} {v.model}
              </h2>
              <p className="text-sm text-gujappa-muted">{v.variant || 'Standard Variant'}</p>
              {!v.isCurrentOwner && (
                <p className="mt-1.5 text-[11px] font-medium text-gujappa-orange">
                  Owned: {formatDate(v.ownershipStart)} → {v.ownershipEnd ? formatDate(v.ownershipEnd) : 'Transferred'}
                </p>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2 border-y border-gujappa-border py-3 text-xs">
                <div className="flex items-center gap-1.5 text-gujappa-text">
                  <Fuel className="h-3.5 w-3.5 text-gujappa-orange" />
                  <span>{v.fuelType}</span>
                </div>
                <div className="flex items-center gap-1.5 text-gujappa-text">
                  <Gauge className="h-3.5 w-3.5 text-gujappa-orange" />
                  <span>{(v.currentOdometer || 0).toLocaleString('en-IN')} km</span>
                </div>
              </div>
              <p className="mt-3 text-xs text-gujappa-muted">
                {v._count?.serviceHistories ?? 0} service visit(s) · {v._count?.invoices ?? 0} invoice(s)
              </p>
              <Link
                to={`/customer/vehicles/${v.id}/history`}
                className="btn-primary mt-5 w-full justify-center !py-2.5"
              >
                <span>View Service History</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
