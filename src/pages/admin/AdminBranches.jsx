import React, { useCallback, useEffect, useState } from 'react';
import { Building2, Phone, Clock, MapPin } from 'lucide-react';
import { apiRequest } from '../../platform/api';
import { ErrorBanner, LoadingBlock, PageHeader, StatusPill } from '../../platform/PlatformUI';

export default function AdminBranches() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/admin/branches');
      setBranches(res.data || []);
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
        eyebrow="Divisions & Facilities"
        title="Branch Management"
        subtitle="Official GUJAPPA business verticals operating in Pudukkottai."
      />
      <ErrorBanner message={error} onRetry={load} />
      {loading ? (
        <LoadingBlock />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {branches.map((b) => (
            <div key={b.id} className="rounded-2xl border border-gujappa-border bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gujappa-navy text-white">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-gujappa-orange">{b.code}</p>
                    <h2 className="font-heading text-lg font-bold text-gujappa-navy">{b.name}</h2>
                  </div>
                </div>
                <StatusPill status={b.isActive ? 'ACTIVE' : 'CANCELLED'}>{b.isActive ? 'Active' : 'Inactive'}</StatusPill>
              </div>

              <p className="mt-3 text-xs text-gujappa-muted">{b.vertical?.description}</p>

              <div className="mt-4 space-y-2 border-t border-gujappa-border pt-4 text-xs text-gujappa-text">
                <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-gujappa-orange" /><span>{b.address}, {b.city}</span></div>
                <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-gujappa-orange" /><span>{b.phone}{b.secondaryPhone ? ` · ${b.secondaryPhone}` : ''}</span></div>
                <div className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-gujappa-orange" /><span>Mon–Sat: {b.hoursMonSat} · Sun: {b.hoursSunday || '—'}</span></div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl bg-gujappa-silver/70 p-3 text-center">
                <div><p className="font-heading text-lg font-bold text-gujappa-navy">{b._count?.employees ?? 0}</p><p className="text-[10px] text-gujappa-muted">Employees</p></div>
                <div><p className="font-heading text-lg font-bold text-gujappa-navy">{b._count?.jobCards ?? 0}</p><p className="text-[10px] text-gujappa-muted">Job Cards</p></div>
                <div><p className="font-heading text-lg font-bold text-gujappa-navy">{b._count?.invoices ?? 0}</p><p className="text-[10px] text-gujappa-muted">Invoices</p></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
