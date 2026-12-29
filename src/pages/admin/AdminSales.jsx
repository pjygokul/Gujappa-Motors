import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Receipt, Download, CreditCard, Trash2, Edit2 } from 'lucide-react';
import { apiRequest, downloadAuthenticatedFile } from '../../platform/api';
import { usePlatformAuth } from '../../platform/AuthContext';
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

export default function AdminSales() {
  const { hasPermission } = usePlatformAuth();
  const canEdit = hasPermission('invoices.write');

  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [payTarget, setPayTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ notes: '', dueAt: '', paymentStatus: 'UNPAID' });
  const [payForm, setPayForm] = useState({ amount: '', method: 'UPI', referenceNo: '' });
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    isGst: true,
    customerId: '',
    vehicleId: '',
    branchId: '',
    discountAmount: 0,
    notes: '',
    items: [{ itemType: 'SERVICE', description: 'Car Servicing', quantity: 1, unitPrice: 2500, discount: 0, gstRate: 18 }],
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [iRes, cRes, vRes, bRes] = await Promise.all([
        apiRequest('/admin/invoices'),
        apiRequest('/admin/customers'),
        apiRequest('/admin/vehicles'),
        apiRequest('/admin/branches'),
      ]);
      setInvoices(iRes.data || []);
      setCustomers(cRes.data || []);
      setVehicles(vRes.data || []);
      setBranches(bRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const previewSubtotal = form.items.reduce((s, it) => s + Number(it.quantity || 0) * Number(it.unitPrice || 0), 0);
  const previewTax = form.isGst
    ? form.items.reduce((s, it) => {
        const net = Math.max(0, Number(it.quantity || 0) * Number(it.unitPrice || 0) - Number(it.discount || 0));
        return s + (net * Number(it.gstRate || 0)) / 100;
      }, 0)
    : 0;
  const previewGrand = Math.max(0, previewSubtotal - Number(form.discountAmount || 0) + previewTax);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/admin/invoices', {
        method: 'POST',
        body: {
          ...form,
          vehicleId: form.vehicleId || null,
          discountAmount: Number(form.discountAmount || 0),
          items: form.items.map((it) => ({
            ...it,
            quantity: Number(it.quantity),
            unitPrice: Number(it.unitPrice),
            discount: Number(it.discount || 0),
            gstRate: Number(it.gstRate || 0),
          })),
        },
      });
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateInvoice = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/admin/invoices/${editTarget.id}`, {
        method: 'PUT',
        body: {
          notes: editForm.notes || null,
          dueAt: editForm.dueAt || null,
          paymentStatus: editForm.paymentStatus,
        },
      });
      setEditTarget(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!payTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/admin/invoices/${payTarget.id}/payments`, {
        method: 'POST',
        body: {
          amount: Number(payForm.amount),
          method: payForm.method,
          referenceNo: payForm.referenceNo || undefined,
        },
      });
      setPayTarget(null);
      setPayForm({ amount: '', method: 'UPI', referenceNo: '' });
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
        eyebrow="Sales & Billing"
        title="Invoices & Payments"
        subtitle="Generate GST and non-GST invoices, record payments, and download brand-styled PDF invoices."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary !py-2.5 !px-5">
            <Plus className="h-4 w-4" />
            Create Invoice
          </button>
        }
      />

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingBlock />
      ) : invoices.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No invoices generated yet"
          description="Create GST or non-GST invoices to track sales, payments, outstanding balances and live analytics."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gujappa-border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gujappa-border bg-gujappa-silver/70 font-heading text-[10.5px] uppercase tracking-[0.1em] text-gujappa-navy">
                <tr>
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Customer / Vehicle</th>
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Balance</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gujappa-border">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gujappa-silver/40">
                    <td className="px-4 py-3">
                      <p className="font-heading text-xs font-bold text-gujappa-navy">{inv.invoiceNumber}</p>
                      <p className="text-[11px] text-gujappa-muted">{formatDate(inv.issuedAt)} · {inv.isGst ? 'GST' : 'Non-GST'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-gujappa-navy">{inv.customer?.fullName}</p>
                      <p className="text-gujappa-muted">{inv.vehicle?.registrationNumber || '—'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gujappa-muted">{inv.branch?.name}</td>
                    <td className="px-4 py-3 font-heading text-xs font-bold text-gujappa-navy">{formatINR(inv.totalAmount)}</td>
                    <td className="px-4 py-3 font-heading text-xs font-bold text-red-600">{formatINR(inv.balanceAmount)}</td>
                    <td className="px-4 py-3"><StatusPill status={inv.paymentStatus} /></td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditTarget(inv);
                              setEditForm({
                                notes: inv.notes || '',
                                dueAt: inv.dueAt ? String(inv.dueAt).slice(0, 10) : '',
                                paymentStatus: inv.paymentStatus || 'UNPAID',
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-gujappa-border px-2 py-1 text-[10px] font-bold text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                            title="Edit invoice"
                          >
                            <Edit2 className="h-3 w-3" />
                            Edit
                          </button>
                        )}
                        {inv.balanceAmount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setPayTarget(inv);
                              setPayForm({ amount: String(inv.balanceAmount), method: 'UPI', referenceNo: '' });
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-gujappa-orange/50 bg-gujappa-orange-soft px-2 py-1 text-[10px] font-bold text-gujappa-orange hover:bg-gujappa-orange hover:text-white"
                          >
                            <CreditCard className="h-3 w-3" />
                            Pay
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => downloadAuthenticatedFile(`/admin/invoices/${inv.id}/pdf`, `GUJAPPA-${inv.invoiceNumber}.pdf`, 'admin')}
                          className="inline-flex items-center gap-1 rounded-md border border-gujappa-border px-2 py-1 text-[10px] font-bold text-gujappa-navy hover:border-gujappa-orange"
                        >
                          <Download className="h-3 w-3" />
                          PDF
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Invoice" size="xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Customer *</label>
              <select required className={inputClass} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
                <option value="">Select customer</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.fullName} ({c.mobile})</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Branch *</label>
              <select required className={inputClass} value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })}>
                <option value="">Select branch</option>
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Vehicle (optional)</label>
              <select className={inputClass} value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}>
                <option value="">None</option>
                {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registrationNumber} — {v.manufacturer} {v.model}</option>)}
              </select>
            </div>
            <div className="flex items-end gap-5 pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-gujappa-navy">
                <input type="checkbox" checked={form.isGst} onChange={(e) => setForm({ ...form, isGst: e.target.checked })} />
                GST Tax Invoice
              </label>
            </div>
          </div>

          <div className="border-t border-gujappa-border pt-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-gujappa-navy">Line Items</span>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, items: [...p.items, { itemType: 'PART', description: '', quantity: 1, unitPrice: 0, discount: 0, gstRate: 18 }] }))}
                className="text-xs font-semibold text-gujappa-orange hover:underline"
              >
                + Add Item
              </button>
            </div>
            <div className="space-y-2">
              {form.items.map((it, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <input className="col-span-5 rounded-lg border border-gujappa-border px-2.5 py-2 text-xs" placeholder="Service / Part description" value={it.description} onChange={(e) => setForm((p) => ({ ...p, items: p.items.map((x, i) => i === idx ? { ...x, description: e.target.value } : x) }))} />
                  <input type="number" step="0.01" className="col-span-2 rounded-lg border border-gujappa-border px-2 py-2 text-xs" placeholder="Qty" value={it.quantity} onChange={(e) => setForm((p) => ({ ...p, items: p.items.map((x, i) => i === idx ? { ...x, quantity: e.target.value } : x) }))} />
                  <input type="number" step="0.01" className="col-span-2 rounded-lg border border-gujappa-border px-2 py-2 text-xs" placeholder="Rate" value={it.unitPrice} onChange={(e) => setForm((p) => ({ ...p, items: p.items.map((x, i) => i === idx ? { ...x, unitPrice: e.target.value } : x) }))} />
                  <input type="number" step="0.01" className="col-span-2 rounded-lg border border-gujappa-border px-2 py-2 text-xs" placeholder="GST%" disabled={!form.isGst} value={it.gstRate} onChange={(e) => setForm((p) => ({ ...p, items: p.items.map((x, i) => i === idx ? { ...x, gstRate: e.target.value } : x) }))} />
                  <button type="button" onClick={() => setForm((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))} className="col-span-1 flex items-center justify-center rounded-lg border border-gujappa-border text-red-500 hover:bg-red-50">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-gujappa-silver/70 p-4 text-xs">
            <div className="flex justify-between"><span>Subtotal</span><span className="font-semibold">{formatINR(previewSubtotal, true)}</span></div>
            {form.isGst && <div className="mt-1 flex justify-between"><span>Estimated GST</span><span className="font-semibold">{formatINR(previewTax, true)}</span></div>}
            <div className="mt-2 flex justify-between border-t border-gujappa-border pt-2 font-heading text-sm font-bold text-gujappa-navy">
              <span>Grand Total</span><span>{formatINR(previewGrand, true)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline-navy !py-2.5 !px-5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5 !px-5">{saving ? 'Generating…' : 'Create Invoice'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(editTarget)} onClose={() => setEditTarget(null)} title={`Edit Invoice — ${editTarget?.invoiceNumber || ''}`} size="sm">
        <form onSubmit={handleUpdateInvoice} className="space-y-4">
          <div>
            <label className={labelClass}>Payment Status</label>
            <select className={inputClass} value={editForm.paymentStatus} onChange={(e) => setEditForm({ ...editForm, paymentStatus: e.target.value })}>
              {['UNPAID', 'PARTIAL', 'PAID', 'CANCELLED'].map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Due Date</label>
            <input type="date" className={inputClass} value={editForm.dueAt} onChange={(e) => setEditForm({ ...editForm, dueAt: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Notes</label>
            <textarea rows={3} className={inputClass} value={editForm.notes} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditTarget(null)} className="btn-outline-navy !py-2 !px-4">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2 !px-4">{saving ? 'Saving…' : 'Save Changes'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(payTarget)} onClose={() => setPayTarget(null)} title={`Record Payment — ${payTarget?.invoiceNumber || ''}`} size="sm">
        <form onSubmit={handlePayment} className="space-y-4">
          <div>
            <label className={labelClass}>Amount (INR) *</label>
            <input type="number" step="0.01" required className={inputClass} value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Method</label>
            <select className={inputClass} value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
              {['UPI', 'CASH', 'CARD', 'BANK_TRANSFER', 'INSURANCE', 'CHEQUE', 'OTHER'].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Reference / UTR</label>
            <input className={inputClass} value={payForm.referenceNo} onChange={(e) => setPayForm({ ...payForm, referenceNo: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPayTarget(null)} className="btn-outline-navy !py-2 !px-4">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2 !px-4">Record Payment</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
