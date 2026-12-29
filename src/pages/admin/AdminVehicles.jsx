import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Car, ArrowRightLeft, Edit2 } from 'lucide-react';
import { apiRequest } from '../../platform/api';
import { usePlatformAuth } from '../../platform/AuthContext';
import { formatDate } from '../../platform/format';
import {
  EmptyState,
  ErrorBanner,
  LoadingBlock,
  Modal,
  PageHeader,
  StatusPill,
  inputClass,
  labelClass,
} from '../../platform/PlatformUI';

const EMPTY_VEHICLE = {
  registrationNumber: '',
  manufacturer: '',
  model: '',
  variant: '',
  fuelType: 'PETROL',
  manufactureYear: '',
  color: '',
  vin: '',
  engineNumber: '',
  currentOdometer: 0,
  notes: '',
  isActive: true,
  customerId: '',
};

export default function AdminVehicles() {
  const { hasPermission } = usePlatformAuth();
  const canEdit = hasPermission('vehicles.write');

  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [transferTarget, setTransferTarget] = useState(null);
  const [newOwnerId, setNewOwnerId] = useState('');
  const [form, setForm] = useState(EMPTY_VEHICLE);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const [vRes, cRes] = await Promise.all([
        apiRequest(`/admin/vehicles${q ? `?search=${encodeURIComponent(q)}` : ''}`),
        apiRequest('/admin/customers'),
      ]);
      setVehicles(vRes.data || []);
      setCustomers(cRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_VEHICLE);
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setForm({
      registrationNumber: v.registrationNumber || '',
      manufacturer: v.manufacturer || '',
      model: v.model || '',
      variant: v.variant || '',
      fuelType: v.fuelType || 'PETROL',
      manufactureYear: v.manufactureYear ?? '',
      color: v.color || '',
      vin: v.vin || '',
      engineNumber: v.engineNumber || '',
      currentOdometer: v.currentOdometer ?? 0,
      notes: v.notes || '',
      isActive: v.isActive !== false,
      customerId: '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        registrationNumber: form.registrationNumber,
        manufacturer: form.manufacturer,
        model: form.model,
        variant: form.variant || null,
        fuelType: form.fuelType,
        manufactureYear: form.manufactureYear ? Number(form.manufactureYear) : null,
        color: form.color || null,
        vin: form.vin?.trim() ? form.vin.trim() : null,
        engineNumber: form.engineNumber?.trim() ? form.engineNumber.trim() : null,
        currentOdometer: Number(form.currentOdometer || 0),
        notes: form.notes || null,
      };

      if (editing) {
        await apiRequest(`/admin/vehicles/${editing.id}`, {
          method: 'PUT',
          body: { ...payload, isActive: Boolean(form.isActive) },
        });
      } else {
        await apiRequest('/admin/vehicles', {
          method: 'POST',
          body: { ...payload, customerId: form.customerId || null },
        });
      }
      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_VEHICLE);
      await load(search);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (!transferTarget || !newOwnerId) return;
    setSaving(true);
    try {
      await apiRequest(`/admin/vehicles/${transferTarget.id}/transfer`, {
        method: 'POST',
        body: { newCustomerId: newOwnerId },
      });
      setTransferTarget(null);
      setNewOwnerId('');
      await load(search);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Fleet & Registry"
        title="Vehicles"
        subtitle="Register vehicles, edit full vehicle specifications (admin only), link customer accounts, and maintain ownership history."
        actions={
          canEdit && (
            <button type="button" onClick={openCreate} className="btn-primary !py-2.5 !px-5">
              <Plus className="h-4 w-4" />
              Register Vehicle
            </button>
          )
        }
      />

      <ErrorBanner message={error} onRetry={() => load(search)} />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gujappa-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load(search)}
            placeholder="Search registration number, make or model…"
            className={`${inputClass} pl-10`}
          />
        </div>
        <button type="button" onClick={() => load(search)} className="rounded-lg bg-gujappa-navy px-5 py-2.5 font-heading text-xs font-semibold uppercase tracking-[0.1em] text-white">
          Search
        </button>
      </div>

      {loading ? (
        <LoadingBlock />
      ) : vehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title="No vehicles registered"
          description="Register vehicles and link them with customers to track service visits and ownership history."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gujappa-border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gujappa-border bg-gujappa-silver/70 font-heading text-[10.5px] uppercase tracking-[0.1em] text-gujappa-navy">
                <tr>
                  <th className="px-4 py-3">Reg. Number</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Fuel / Odo</th>
                  <th className="px-4 py-3">Current Owner</th>
                  <th className="px-4 py-3">History</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gujappa-border">
                {vehicles.map((v) => {
                  const currentOwner = v.ownerships?.find((o) => o.isCurrent);
                  const prevOwners = v.ownerships?.filter((o) => !o.isCurrent) || [];
                  return (
                    <tr key={v.id} className="hover:bg-gujappa-silver/40">
                      <td className="px-4 py-3">
                        <p className="font-heading text-xs font-bold text-gujappa-navy">{v.registrationNumber}</p>
                        {!v.isActive && (
                          <div className="mt-1">
                            <StatusPill status="CANCELLED">Inactive</StatusPill>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gujappa-navy">{v.manufacturer} {v.model}</p>
                        <p className="text-xs text-gujappa-muted">
                          {v.variant || 'Standard'}
                          {v.manufactureYear ? ` · ${v.manufactureYear}` : ''}
                          {v.color ? ` · ${v.color}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="font-semibold text-gujappa-text">{v.fuelType}</span>
                        <span className="block text-gujappa-muted">{(v.currentOdometer || 0).toLocaleString('en-IN')} km</span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {currentOwner ? (
                          <div>
                            <p className="font-semibold text-gujappa-navy">{currentOwner.customer.fullName}</p>
                            <p className="text-gujappa-muted">{currentOwner.customer.mobile}</p>
                            {prevOwners.length > 0 && (
                              <p className="mt-0.5 text-[10px] text-gujappa-orange">{prevOwners.length} prior owner(s)</p>
                            )}
                          </div>
                        ) : (
                          <span className="text-gujappa-muted">Unlinked</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-gujappa-navy">{v._count?.serviceHistories ?? 0} visits</td>
                      <td className="px-4 py-3 text-right">
                        {canEdit ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(v)}
                              className="inline-flex items-center gap-1 rounded-md border border-gujappa-border px-2.5 py-1 text-[11px] font-semibold text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                              title="Edit vehicle details"
                            >
                              <Edit2 className="h-3 w-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setTransferTarget(v);
                                setNewOwnerId('');
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-gujappa-border px-2.5 py-1 text-[11px] font-semibold text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                              title="Transfer ownership"
                            >
                              <ArrowRightLeft className="h-3 w-3" />
                              Transfer
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-gujappa-muted">Read only</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Vehicle Modal (Admin Only) */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? `Edit Vehicle — ${editing.registrationNumber}` : 'Register Vehicle'}
        subtitle={
          editing
            ? 'All edits are restricted to administrators and logged in Audit Logs.'
            : 'Register a new vehicle and optionally link it to a customer.'
        }
      >
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Registration Number *</label>
            <input required className={inputClass} placeholder="TN55AB1234" value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Fuel Type</label>
            <select className={inputClass} value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value })}>
              {['PETROL', 'DIESEL', 'CNG', 'LPG', 'HYBRID', 'ELECTRIC', 'OTHER'].map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Manufacturer *</label>
            <input required className={inputClass} placeholder="e.g. Toyota, Hyundai" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Model *</label>
            <input required className={inputClass} placeholder="e.g. Innova Crysta" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Variant</label>
            <input className={inputClass} value={form.variant} onChange={(e) => setForm({ ...form, variant: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Year / Color</label>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min="1960" max="2035" placeholder="Year" className={inputClass} value={form.manufactureYear} onChange={(e) => setForm({ ...form, manufactureYear: e.target.value })} />
              <input placeholder="Color" className={inputClass} value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
            </div>
          </div>
          <div>
            <label className={labelClass}>VIN / Chassis Number</label>
            <input className={inputClass} placeholder="Optional" value={form.vin} onChange={(e) => setForm({ ...form, vin: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Engine Number</label>
            <input className={inputClass} placeholder="Optional" value={form.engineNumber} onChange={(e) => setForm({ ...form, engineNumber: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Odometer (km)</label>
            <input type="number" min="0" className={inputClass} value={form.currentOdometer} onChange={(e) => setForm({ ...form, currentOdometer: e.target.value })} />
          </div>
          {editing ? (
            <div className="flex items-end pb-2.5">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-gujappa-navy">
                <input
                  type="checkbox"
                  checked={Boolean(form.isActive)}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Vehicle Active
              </label>
            </div>
          ) : (
            <div>
              <label className={labelClass}>Link Customer</label>
              <select className={inputClass} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
                <option value="">Select owner (optional)</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.fullName} ({c.mobile})</option>
                ))}
              </select>
            </div>
          )}
          <div className="sm:col-span-2">
            <label className={labelClass}>Notes</label>
            <textarea rows={2} className={inputClass} placeholder="Optional vehicle notes…" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                setEditing(null);
              }}
              className="btn-outline-navy !py-2.5 !px-5"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5 !px-5">
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Register'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(transferTarget)}
        onClose={() => setTransferTarget(null)}
        title={`Transfer Ownership — ${transferTarget?.registrationNumber || ''}`}
        subtitle="Preserves previous ownership record in PostgreSQL history."
        size="sm"
      >
        <form onSubmit={handleTransfer} className="space-y-4">
          {transferTarget?.ownerships?.length > 0 && (
            <div className="rounded-lg bg-gujappa-silver/70 p-3 text-xs">
              <p className="font-bold text-gujappa-navy">Ownership Trail:</p>
              {transferTarget.ownerships.map((o) => (
                <p key={o.id} className="mt-1 text-gujappa-muted">
                  {o.customer.fullName} · {formatDate(o.startDate)} {o.endDate ? `→ ${formatDate(o.endDate)}` : '(Current)'}
                </p>
              ))}
            </div>
          )}
          <div>
            <label className={labelClass}>New Owner *</label>
            <select required className={inputClass} value={newOwnerId} onChange={(e) => setNewOwnerId(e.target.value)}>
              <option value="">Choose customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.fullName} ({c.mobile})</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setTransferTarget(null)} className="btn-outline-navy !py-2.5 !px-4">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5 !px-4">Confirm Transfer</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
