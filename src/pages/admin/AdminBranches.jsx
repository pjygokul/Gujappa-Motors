import React, { useCallback, useEffect, useState } from 'react';
import { Building2, Phone, Clock, MapPin, Edit2 } from 'lucide-react';
import { apiRequest } from '../../platform/api';
import { usePlatformAuth } from '../../platform/AuthContext';
import { ErrorBanner, LoadingBlock, Modal, PageHeader, StatusPill, inputClass, labelClass } from '../../platform/PlatformUI';

export default function AdminBranches() {
  const { hasPermission } = usePlatformAuth();
  const canEdit = hasPermission('branches.write');

  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    address: '',
    phone: '',
    secondaryPhone: '',
    email: '',
    gstNumber: '',
    hoursMonSat: '',
    hoursSunday: '',
    isActive: true,
  });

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

  const openEdit = (b) => {
    setEditing(b);
    setForm({
      name: b.name || '',
      address: b.address || '',
      phone: b.phone || '',
      secondaryPhone: b.secondaryPhone || '',
      email: b.email || '',
      gstNumber: b.gstNumber || '',
      hoursMonSat: b.hoursMonSat || '',
      hoursSunday: b.hoursSunday || '',
      isActive: b.isActive !== false,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      await apiRequest(`/admin/branches/${editing.id}`, {
        method: 'PUT',
        body: {
          name: form.name,
          address: form.address,
          phone: form.phone || null,
          secondaryPhone: form.secondaryPhone || null,
          email: form.email || null,
          gstNumber: form.gstNumber || null,
          hoursMonSat: form.hoursMonSat || null,
          hoursSunday: form.hoursSunday || null,
          isActive: Boolean(form.isActive),
        },
      });
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Divisions & Facilities"
        title="Branch Management"
        subtitle="Official GUJAPPA business verticals operating in Pudukkottai. Edits are restricted to administrators."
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
                <div className="flex items-center gap-2">
                  <StatusPill status={b.isActive ? 'ACTIVE' : 'CANCELLED'}>{b.isActive ? 'Active' : 'Inactive'}</StatusPill>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => openEdit(b)}
                      className="inline-flex items-center gap-1 rounded-md border border-gujappa-border px-2.5 py-1 text-[11px] font-semibold text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                    >
                      <Edit2 className="h-3 w-3" />
                      Edit
                    </button>
                  )}
                </div>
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

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={`Edit Branch — ${editing?.code || ''}`}>
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className={labelClass}>Branch Name *</label><input required className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className={labelClass}>Address *</label><input required className={inputClass} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div><label className={labelClass}>Primary Phone</label><input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><label className={labelClass}>Secondary Phone</label><input className={inputClass} value={form.secondaryPhone} onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })} /></div>
          <div><label className={labelClass}>Email</label><input type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className={labelClass}>GSTIN</label><input className={inputClass} value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} /></div>
          <div><label className={labelClass}>Mon–Sat Hours</label><input className={inputClass} value={form.hoursMonSat} onChange={(e) => setForm({ ...form, hoursMonSat: e.target.value })} /></div>
          <div><label className={labelClass}>Sunday Hours</label><input className={inputClass} value={form.hoursSunday} onChange={(e) => setForm({ ...form, hoursSunday: e.target.value })} /></div>
          <div className="sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-gujappa-navy">
              <input type="checkbox" checked={Boolean(form.isActive)} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Branch Active
            </label>
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-outline-navy !py-2.5 !px-5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5 !px-5">{saving ? 'Saving…' : 'Save Changes'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
