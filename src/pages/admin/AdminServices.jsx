import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Wrench, Trash2, Edit2 } from 'lucide-react';
import { apiRequest } from '../../platform/api';
import { usePlatformAuth } from '../../platform/AuthContext';
import { formatDate, formatINR, labelize } from '../../platform/format';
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

const STATUSES = ['PENDING', 'INSPECTION', 'IN_PROGRESS', 'WAITING_PARTS', 'QUALITY_CHECK', 'READY_FOR_DELIVERY', 'COMPLETED', 'CANCELLED'];

const EMPTY_JOB = {
  customerId: '',
  vehicleId: '',
  branchId: '',
  advisorId: '',
  technicianId: '',
  serviceType: 'Periodic Maintenance Service',
  status: 'PENDING',
  odometerIn: 0,
  complaints: '',
  inspectionNotes: '',
  repairsPerformed: '',
  isInsuranceClaim: false,
  insuranceProvider: '',
  claimNumber: '',
  items: [{ itemType: 'SERVICE', description: 'General Service Labour', quantity: 1, unitPrice: 1500, gstRate: 18 }],
};

export default function AdminServices() {
  const { adminUser, hasPermission } = usePlatformAuth();
  const canEdit = hasPermission('services.write');
  const lockedBranchId = adminUser?.branch?.id || '';

  const [jobs, setJobs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [branches, setBranches] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);

  const load = useCallback(async (st = 'ALL') => {
    setLoading(true);
    setError('');
    try {
      const [jRes, cRes, vRes, bRes, eRes] = await Promise.all([
        apiRequest(`/admin/job-cards${st !== 'ALL' ? `?status=${st}` : ''}`),
        apiRequest('/admin/customers'),
        apiRequest('/admin/vehicles'),
        apiRequest('/admin/branches'),
        apiRequest('/admin/employees'),
      ]);
      setJobs(jRes.data || []);
      setCustomers(cRes.data || []);
      setVehicles(vRes.data || []);
      setBranches(bRes.data || []);
      setEmployees(eRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(filterStatus);
  }, [load, filterStatus]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_JOB, branchId: lockedBranchId || '' });
    setModalOpen(true);
  };

  // Only show vehicles currently owned by the selected customer
  const customerVehicles = form.customerId
    ? vehicles.filter((v) =>
        (v.ownerships || []).some(
          (o) => o.isCurrent && (o.customerId === form.customerId || o.customer?.id === form.customerId)
        )
      )
    : [];

  const openEdit = (j) => {
    setEditing(j);
    setForm({
      customerId: j.customerId || j.customer?.id || '',
      vehicleId: j.vehicleId || j.vehicle?.id || '',
      branchId: j.branchId || j.branch?.id || '',
      advisorId: j.advisorId || j.advisor?.id || '',
      technicianId: j.technicianId || j.technician?.id || '',
      serviceType: j.serviceType || '',
      status: j.status || 'PENDING',
      odometerIn: j.odometerIn ?? 0,
      complaints: j.complaints || '',
      inspectionNotes: j.inspectionNotes || '',
      repairsPerformed: j.repairsPerformed || '',
      isInsuranceClaim: Boolean(j.isInsuranceClaim),
      insuranceProvider: j.insuranceProvider || '',
      claimNumber: j.claimNumber || '',
      items: (j.items || []).map((it) => ({
        itemType: it.itemType || 'SERVICE',
        description: it.description || '',
        quantity: Number(it.quantity || 1),
        unitPrice: Number(it.unitPrice || 0),
        gstRate: Number(it.gstRate || 18),
      })),
    });
    setModalOpen(true);
  };

  const updateItem = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, [field]: val } : it)),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        branchId: form.branchId,
        advisorId: form.advisorId || null,
        technicianId: form.technicianId || null,
        serviceType: form.serviceType,
        status: form.status,
        odometerIn: Number(form.odometerIn || 0),
        complaints: form.complaints,
        inspectionNotes: form.inspectionNotes || null,
        repairsPerformed: form.repairsPerformed || null,
        isInsuranceClaim: Boolean(form.isInsuranceClaim),
        insuranceProvider: form.insuranceProvider || null,
        claimNumber: form.claimNumber || null,
        items: form.items.map((it) => ({
          itemType: it.itemType,
          description: it.description,
          quantity: Number(it.quantity),
          unitPrice: Number(it.unitPrice),
          gstRate: Number(it.gstRate),
        })),
      };

      if (editing) {
        const res = await apiRequest(`/admin/job-cards/${editing.id}`, { method: 'PUT', body: payload });
        if (res.generatedInvoice) {
          setNotice(res.generatedInvoice);
        }
      } else {
        await apiRequest('/admin/job-cards', {
          method: 'POST',
          body: { ...payload, customerId: form.customerId, vehicleId: form.vehicleId },
        });
      }
      setModalOpen(false);
      setEditing(null);
      await load(filterStatus);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (jobId, status) => {
    try {
      const res = await apiRequest(`/admin/job-cards/${jobId}`, { method: 'PUT', body: { status } });
      if (res.generatedInvoice) {
        setNotice(res.generatedInvoice);
      }
      await load(filterStatus);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Workshop Pipeline"
        title="Service Management & Job Cards"
        subtitle="Create and edit job cards, assign advisors & technicians, log parts/labour, and auto-record vehicle service history on completion."
        actions={
          canEdit && (
            <button type="button" onClick={openCreate} className="btn-primary !py-2.5 !px-5">
              <Plus className="h-4 w-4" />
              New Job Card
            </button>
          )
        }
      />

      <ErrorBanner message={error} onRetry={() => load(filterStatus)} />

      {notice && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <span>
            <strong>Job Completed!</strong> Invoice <strong>{notice.invoiceNumber}</strong> ({formatINR(notice.totalAmount)}) was automatically created as <strong>UNPAID</strong> in Sales &amp; Billing with all service items.
          </span>
          <Link to="/admin/sales" className="rounded-lg bg-gujappa-navy px-3 py-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.08em] text-white hover:bg-gujappa-orange">
            Open Sales &amp; Billing →
          </Link>
        </div>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        {['ALL', ...STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilterStatus(st)}
            className={`rounded-full px-3 py-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.06em] transition-colors ${
              filterStatus === st
                ? 'bg-gujappa-navy text-white'
                : 'border border-gujappa-border bg-white text-gujappa-navy hover:border-gujappa-orange'
            }`}
          >
            {labelize(st)}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingBlock />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No service job cards found"
          description="Create a job card when a vehicle arrives. Marking it COMPLETED automatically writes a customer-visible Service History record."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gujappa-border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gujappa-border bg-gujappa-silver/70 font-heading text-[10.5px] uppercase tracking-[0.1em] text-gujappa-navy">
                <tr>
                  <th className="px-4 py-3">Job #</th>
                  <th className="px-4 py-3">Customer / Vehicle</th>
                  <th className="px-4 py-3">Branch &amp; Service</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">Estimate</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gujappa-border">
                {jobs.map((j) => (
                  <tr key={j.id} className="hover:bg-gujappa-silver/40">
                    <td className="px-4 py-3">
                      <p className="font-heading text-xs font-bold text-gujappa-navy">{j.jobNumber}</p>
                      <p className="text-[11px] text-gujappa-muted">{formatDate(j.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-gujappa-navy">{j.vehicle?.registrationNumber}</p>
                      <p className="text-gujappa-muted">{j.customer?.fullName}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-gujappa-navy">{j.serviceType}</p>
                      <p className="text-gujappa-muted">{j.branch?.name}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gujappa-muted">
                      <p>Adv: {j.advisor?.fullName || '—'}</p>
                      <p>Tech: {j.technician?.fullName || '—'}</p>
                    </td>
                    <td className="px-4 py-3 font-heading text-xs font-bold text-gujappa-navy">{formatINR(j.estimatedAmount)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1.5">
                        <StatusPill status={j.status} />
                        {canEdit && (
                          <select
                            value={j.status}
                            onChange={(e) => changeStatus(j.id, e.target.value)}
                            className="rounded border border-gujappa-border bg-white px-2 py-1 text-[10px] font-semibold text-gujappa-navy"
                          >
                            {STATUSES.map((st) => (
                              <option key={st} value={st}>{labelize(st)}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canEdit ? (
                        <button
                          type="button"
                          onClick={() => openEdit(j)}
                          className="inline-flex items-center gap-1 rounded-md border border-gujappa-border px-2.5 py-1 text-[11px] font-semibold text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                        >
                          <Edit2 className="h-3 w-3" />
                          Edit
                        </button>
                      ) : (
                        <span className="text-[11px] text-gujappa-muted">Read only</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? `Edit Job Card — ${editing.jobNumber}` : 'Create Service Job Card'}
        subtitle={editing ? `${editing.vehicle?.registrationNumber || ''} · ${editing.customer?.fullName || ''}` : undefined}
        size="xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {!editing && (
              <>
                <div>
                  <label className={labelClass}>Customer *</label>
                  <select
                    required
                    className={inputClass}
                    value={form.customerId}
                    onChange={(e) => setForm({ ...form, customerId: e.target.value, vehicleId: '' })}
                  >
                    <option value="">Select customer</option>
                    {customers.map((c) => <option key={c.id} value={c.id}>{c.fullName} ({c.mobile})</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Vehicle *</label>
                  <select
                    required
                    disabled={!form.customerId || customerVehicles.length === 0}
                    className={`${inputClass} disabled:bg-gujappa-silver disabled:text-gujappa-muted`}
                    value={form.vehicleId}
                    onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
                  >
                    <option value="">
                      {!form.customerId
                        ? 'Select a customer first'
                        : customerVehicles.length === 0
                        ? 'No vehicles linked to this customer'
                        : 'Select customer vehicle'}
                    </option>
                    {customerVehicles.map((v) => (
                      <option key={v.id} value={v.id}>{v.registrationNumber} — {v.manufacturer} {v.model}</option>
                    ))}
                  </select>
                  {form.customerId && customerVehicles.length === 0 && (
                    <p className="mt-1 text-[10.5px] text-amber-700">
                      Link a vehicle to this customer in <strong>Vehicles</strong> first.
                    </p>
                  )}
                </div>
              </>
            )}
            <div>
              <label className={labelClass}>Branch *</label>
              <select
                required
                disabled={Boolean(lockedBranchId)}
                className={`${inputClass} disabled:bg-gujappa-silver`}
                value={form.branchId}
                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
              >
                <option value="">Select branch</option>
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Service Type *</label>
              <input required className={inputClass} value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Service Advisor</label>
              <select className={inputClass} value={form.advisorId} onChange={(e) => setForm({ ...form, advisorId: e.target.value })}>
                <option value="">Optional</option>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.fullName} ({e.designation})</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Assigned Technician</label>
              <select className={inputClass} value={form.technicianId} onChange={(e) => setForm({ ...form, technicianId: e.target.value })}>
                <option value="">Optional</option>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.fullName} ({e.designation})</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Odometer In (km)</label>
              <input type="number" min="0" className={inputClass} value={form.odometerIn} onChange={(e) => setForm({ ...form, odometerIn: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map((st) => <option key={st} value={st}>{labelize(st)}</option>)}
              </select>
            </div>
            <div className="flex items-end pb-2 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-gujappa-navy">
                <input type="checkbox" checked={form.isInsuranceClaim} onChange={(e) => setForm({ ...form, isInsuranceClaim: e.target.checked })} />
                Insurance Claim Job
              </label>
            </div>
            {form.isInsuranceClaim && (
              <>
                <div>
                  <label className={labelClass}>Insurance Provider</label>
                  <input className={inputClass} value={form.insuranceProvider} onChange={(e) => setForm({ ...form, insuranceProvider: e.target.value })} />
                </div>
                <div>
                  <label className={labelClass}>Claim Number</label>
                  <input className={inputClass} value={form.claimNumber} onChange={(e) => setForm({ ...form, claimNumber: e.target.value })} />
                </div>
              </>
            )}
            <div className="sm:col-span-2">
              <label className={labelClass}>Customer Complaints *</label>
              <textarea required rows={2} className={inputClass} value={form.complaints} onChange={(e) => setForm({ ...form, complaints: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Inspection Notes</label>
              <textarea rows={2} className={inputClass} value={form.inspectionNotes} onChange={(e) => setForm({ ...form, inspectionNotes: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Repairs Performed</label>
              <textarea rows={2} className={inputClass} value={form.repairsPerformed} onChange={(e) => setForm({ ...form, repairsPerformed: e.target.value })} />
            </div>
          </div>

          <div className="border-t border-gujappa-border pt-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-gujappa-navy">Parts &amp; Labour Items</h3>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, items: [...p.items, { itemType: 'PART', description: '', quantity: 1, unitPrice: 0, gstRate: 18 }] }))}
                className="text-xs font-semibold text-gujappa-orange hover:underline"
              >
                + Add Line Item
              </button>
            </div>
            <div className="space-y-2">
              {form.items.map((it, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <select className="col-span-3 rounded-lg border border-gujappa-border px-2 py-2 text-xs" value={it.itemType} onChange={(e) => updateItem(idx, 'itemType', e.target.value)}>
                    {['SERVICE', 'PART', 'LABOUR', 'ACCESSORY', 'CONSUMABLE'].map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <input className="col-span-4 rounded-lg border border-gujappa-border px-2 py-2 text-xs" placeholder="Description" value={it.description} onChange={(e) => updateItem(idx, 'description', e.target.value)} />
                  <input type="number" step="0.01" className="col-span-2 rounded-lg border border-gujappa-border px-2 py-2 text-xs" placeholder="Qty" value={it.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} />
                  <input type="number" step="0.01" className="col-span-2 rounded-lg border border-gujappa-border px-2 py-2 text-xs" placeholder="Rate" value={it.unitPrice} onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)} />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))}
                    className="col-span-1 flex items-center justify-center rounded-lg border border-gujappa-border text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline-navy !py-2.5 !px-5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5 !px-5">{saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Job Card'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
