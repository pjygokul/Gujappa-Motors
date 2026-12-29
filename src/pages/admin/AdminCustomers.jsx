import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Users, Edit2, Eye, Phone, Car } from 'lucide-react';
import { apiRequest } from '../../platform/api';
import { formatDate, formatINR } from '../../platform/format';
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

const EMPTY_FORM = {
  fullName: '',
  mobile: '',
  altMobile: '',
  email: '',
  address: '',
  city: 'Pudukkottai',
  state: 'Tamil Nadu',
  gstNumber: '',
  notes: '',
};

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [detail, setDetail] = useState(null);

  const load = useCallback(async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/admin/customers${q ? `?search=${encodeURIComponent(q)}` : ''}`);
      setCustomers(res.data || []);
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
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      fullName: c.fullName || '',
      mobile: c.mobile || '',
      altMobile: c.altMobile || '',
      email: c.email || '',
      address: c.address || '',
      city: c.city || 'Pudukkottai',
      state: c.state || 'Tamil Nadu',
      gstNumber: c.gstNumber || '',
      notes: c.notes || '',
      isActive: c.isActive !== false,
    });
    setModalOpen(true);
  };

  const openDetail = async (id) => {
    try {
      const res = await apiRequest(`/admin/customers/${id}`);
      setDetail(res.data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await apiRequest(`/admin/customers/${editing.id}`, { method: 'PUT', body: form });
      } else {
        await apiRequest('/admin/customers', { method: 'POST', body: form });
      }
      setModalOpen(false);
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
        eyebrow="Customer Directory"
        title="Customers"
        subtitle="Manage customer profiles, registered mobile numbers (for OTP portal login), vehicles and service history."
        actions={
          <button type="button" onClick={openCreate} className="btn-primary !py-2.5 !px-5">
            <Plus className="h-4 w-4" />
            Add Customer
          </button>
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
            placeholder="Search by name, mobile, code or email…"
            className={`${inputClass} pl-10`}
          />
        </div>
        <button
          type="button"
          onClick={() => load(search)}
          className="rounded-lg bg-gujappa-navy px-5 py-2.5 font-heading text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-gujappa-navy-deep"
        >
          Search
        </button>
      </div>

      {loading ? (
        <LoadingBlock />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers found"
          description="Register your first customer to start linking vehicles, job cards, invoices and OTP portal access."
          action={
            <button type="button" onClick={openCreate} className="btn-primary">
              <Plus className="h-4 w-4" />
              Add First Customer
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gujappa-border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gujappa-border bg-gujappa-silver/70 font-heading text-[10.5px] uppercase tracking-[0.1em] text-gujappa-navy">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3">Vehicles</th>
                  <th className="px-4 py-3">Visits</th>
                  <th className="px-4 py-3">Invoices</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gujappa-border">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-gujappa-silver/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gujappa-navy">{c.fullName}</p>
                      <p className="text-xs text-gujappa-muted">{c.customerCode}{c.city ? ` · ${c.city}` : ''}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-gujappa-text">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-gujappa-orange" />
                        {c.mobile}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {c.ownerships?.length ? (
                        <div className="flex flex-wrap gap-1">
                          {c.ownerships.map((o) => (
                            <span key={o.id} className="inline-flex items-center gap-1 rounded bg-gujappa-navy-soft px-2 py-0.5 font-heading text-[10px] font-bold text-gujappa-navy">
                              <Car className="h-3 w-3" />
                              {o.vehicle.registrationNumber}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gujappa-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-gujappa-navy">{c._count?.serviceHistories ?? 0}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-gujappa-navy">{c._count?.invoices ?? 0}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => openDetail(c.id)} className="rounded-md border border-gujappa-border p-1.5 text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange" title="View history">
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => openEdit(c)} className="rounded-md border border-gujappa-border p-1.5 text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange" title="Edit">
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Customer' : 'Add New Customer'}
        subtitle="Mobile numbers are normalized to E.164 (+91XXXXXXXXXX) for OTP authentication."
      >
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Full Name *</label>
            <input required className={inputClass} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Mobile Number *</label>
            <input required className={inputClass} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="9876543210" />
          </div>
          <div>
            <label className={labelClass}>Alt Mobile</label>
            <input className={inputClass} value={form.altMobile} onChange={(e) => setForm({ ...form, altMobile: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>GST Number</label>
            <input className={inputClass} value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Address</label>
            <input className={inputClass} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>City</label>
            <input className={inputClass} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>State</label>
            <input className={inputClass} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Notes</label>
            <textarea rows={2} className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          {editing && (
            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-gujappa-navy">
                <input
                  type="checkbox"
                  checked={form.isActive !== false}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Customer Account Active
              </label>
            </div>
          )}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline-navy !py-2.5 !px-5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5 !px-5">{saving ? 'Saving…' : 'Save Customer'}</button>
          </div>
        </form>
      </Modal>

      {/* Customer Profile / History Detail Modal */}
      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.fullName || 'Customer Profile'}
        subtitle={detail ? `${detail.customerCode} · ${detail.mobile}` : ''}
        size="xl"
      >
        {detail && (
          <div className="space-y-5">
            <div>
              <h3 className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-gujappa-orange">Linked Vehicles</h3>
              {detail.ownerships?.length ? (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {detail.ownerships.map((o) => (
                    <div key={o.id} className="rounded-lg border border-gujappa-border bg-gujappa-silver/50 p-3 text-xs">
                      <p className="font-heading font-bold text-gujappa-navy">{o.vehicle.registrationNumber}</p>
                      <p className="text-gujappa-muted">{o.vehicle.manufacturer} {o.vehicle.model} {o.vehicle.variant || ''}</p>
                      <p className="mt-1 text-[10px] font-semibold uppercase text-gujappa-orange">{o.isCurrent ? 'Current Owner' : 'Previous Owner'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-gujappa-muted">No vehicles linked yet.</p>
              )}
            </div>

            <div>
              <h3 className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-gujappa-orange">Recent Service History</h3>
              {detail.serviceHistories?.length ? (
                <div className="mt-2 space-y-2">
                  {detail.serviceHistories.map((h) => (
                    <div key={h.id} className="flex items-center justify-between rounded-lg border border-gujappa-border p-3 text-xs">
                      <div>
                        <p className="font-semibold text-gujappa-navy">{h.serviceType} · {h.vehicle.registrationNumber}</p>
                        <p className="text-gujappa-muted">{formatDate(h.serviceDate)} · {h.branch.name}</p>
                      </div>
                      <p className="font-heading font-bold text-gujappa-navy">{formatINR(h.invoiceAmount)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-gujappa-muted">No service visits logged yet.</p>
              )}
            </div>

            <div>
              <h3 className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-gujappa-orange">Recent Invoices</h3>
              {detail.invoices?.length ? (
                <div className="mt-2 space-y-2">
                  {detail.invoices.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between rounded-lg border border-gujappa-border p-3 text-xs">
                      <div>
                        <p className="font-semibold text-gujappa-navy">{inv.invoiceNumber}</p>
                        <p className="text-gujappa-muted">{formatDate(inv.issuedAt)} · {inv.branch.name}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusPill status={inv.paymentStatus} />
                        <span className="font-heading font-bold text-gujappa-navy">{formatINR(inv.totalAmount)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-gujappa-muted">No invoices recorded yet.</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
