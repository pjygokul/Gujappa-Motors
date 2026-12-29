import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Receipt, Download, CreditCard, Trash2, Edit2, Printer, Eye, CheckCircle2 } from 'lucide-react';
import { apiRequest, downloadAuthenticatedFile, printAuthenticatedPdf } from '../../platform/api';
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

const STATUS_FILTERS = ['ALL', 'UNPAID', 'PARTIAL', 'PAID', 'CANCELLED'];

export default function AdminSales() {
  const { adminUser, hasPermission } = usePlatformAuth();
  const canEdit = hasPermission('invoices.write');
  const lockedBranchId = adminUser?.branch?.id || '';

  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [branches, setBranches] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewTarget, setViewTarget] = useState(null);
  const [payTarget, setPayTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ notes: '', dueAt: '', paymentStatus: 'UNPAID' });
  const [payForm, setPayForm] = useState({ amount: '', method: 'UPI', referenceNo: '', markFull: false });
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

  const load = useCallback(async (st = 'ALL') => {
    setLoading(true);
    setError('');
    try {
      const [iRes, cRes, vRes, bRes] = await Promise.all([
        apiRequest(`/admin/invoices${st !== 'ALL' ? `?status=${st}` : ''}`),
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
    load(statusFilter);
  }, [load, statusFilter]);

  const previewSubtotal = form.items.reduce((s, it) => s + Number(it.quantity || 0) * Number(it.unitPrice || 0), 0);
  const previewTax = form.isGst
    ? form.items.reduce((s, it) => {
        const net = Math.max(0, Number(it.quantity || 0) * Number(it.unitPrice || 0) - Number(it.discount || 0));
        return s + (net * Number(it.gstRate || 0)) / 100;
      }, 0)
    : 0;
  const previewGrand = Math.max(0, previewSubtotal - Number(form.discountAmount || 0) + previewTax);

  const unpaidCount = invoices.filter((i) => i.paymentStatus === 'UNPAID' || i.paymentStatus === 'PARTIAL').length;

  // Only show vehicles currently owned by the selected customer
  const customerVehicles = form.customerId
    ? vehicles.filter((v) =>
        (v.ownerships || []).some(
          (o) => o.isCurrent && (o.customerId === form.customerId || o.customer?.id === form.customerId)
        )
      )
    : [];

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
      await load(statusFilter);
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
    setError('');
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
      await load(statusFilter);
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
    setError('');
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
      setViewTarget(null);
      setPayForm({ amount: '', method: 'UPI', referenceNo: '', markFull: false });
      await load(statusFilter);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openMarkPaid = (inv) => {
    setPayTarget(inv);
    setPayForm({
      amount: String(inv.balanceAmount),
      method: 'UPI',
      referenceNo: '',
      markFull: true,
    });
  };

  const handlePrint = async (inv) => {
    setError('');
    try {
      await printAuthenticatedPdf(`/admin/invoices/${inv.id}/pdf`, 'admin');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Sales & Billing"
        title="Invoices & Payments"
        subtitle="Completed job cards automatically arrive here as UNPAID bills with all service items. Print the bill and mark Paid only after payment is received."
        actions={
          canEdit && (
            <button
              type="button"
              onClick={() => {
                setForm((p) => ({ ...p, branchId: lockedBranchId || p.branchId }));
                setModalOpen(true);
              }}
              className="btn-primary !py-2.5 !px-5"
            >
              <Plus className="h-4 w-4" />
              Create Invoice
            </button>
          )
        }
      />

      <ErrorBanner message={error} onRetry={() => load(statusFilter)} />

      {/* Filter Tabs */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.06em] transition-colors ${
                statusFilter === st
                  ? 'bg-gujappa-navy text-white'
                  : 'border border-gujappa-border bg-white text-gujappa-navy hover:border-gujappa-orange'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        {statusFilter === 'ALL' && unpaidCount > 0 && (
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            {unpaidCount} bill{unpaidCount === 1 ? '' : 's'} awaiting payment
          </span>
        )}
      </div>

      {loading ? (
        <LoadingBlock />
      ) : invoices.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No invoices found"
          description="Completed job cards appear here automatically as UNPAID invoices, or create a manual invoice above."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gujappa-border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gujappa-border bg-gujappa-silver/70 font-heading text-[10.5px] uppercase tracking-[0.1em] text-gujappa-navy">
                <tr>
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Customer / Vehicle</th>
                  <th className="px-4 py-3">Items</th>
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
                      {inv.jobCard && (
                        <span className="mt-1 inline-block rounded bg-gujappa-navy-soft px-1.5 py-0.5 font-heading text-[9.5px] font-bold text-gujappa-navy">
                          Job: {inv.jobCard.jobNumber}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-gujappa-navy">{inv.customer?.fullName}</p>
                      <p className="text-gujappa-muted">{inv.vehicle?.registrationNumber || '—'} · {inv.branch?.name}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-gujappa-navy">{inv.items?.length || 0} item(s)</p>
                      <p className="max-w-[180px] truncate text-[11px] text-gujappa-muted">
                        {inv.items?.map((i) => i.description).join(', ') || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-heading text-xs font-bold text-gujappa-navy">{formatINR(inv.totalAmount)}</td>
                    <td className="px-4 py-3 font-heading text-xs font-bold text-red-600">{formatINR(inv.balanceAmount)}</td>
                    <td className="px-4 py-3"><StatusPill status={inv.paymentStatus} /></td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewTarget(inv)}
                          className="inline-flex items-center gap-1 rounded-md border border-gujappa-border px-2 py-1 text-[10px] font-bold text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                          title="View itemized bill"
                        >
                          <Eye className="h-3 w-3" />
                          Bill
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePrint(inv)}
                          className="inline-flex items-center gap-1 rounded-md border border-gujappa-border px-2 py-1 text-[10px] font-bold text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                          title="Print invoice PDF"
                        >
                          <Printer className="h-3 w-3" />
                          Print
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadAuthenticatedFile(`/admin/invoices/${inv.id}/pdf`, `GUJAPPA-${inv.invoiceNumber}.pdf`, 'admin')}
                          className="inline-flex items-center gap-1 rounded-md border border-gujappa-border px-2 py-1 text-[10px] font-bold text-gujappa-navy hover:border-gujappa-orange"
                          title="Download PDF"
                        >
                          <Download className="h-3 w-3" />
                          PDF
                        </button>
                        {canEdit && inv.balanceAmount > 0 && inv.paymentStatus !== 'CANCELLED' && (
                          <button
                            type="button"
                            onClick={() => openMarkPaid(inv)}
                            className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white"
                            title="Confirm payment received & mark paid"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Mark Paid
                          </button>
                        )}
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
                            title="Edit invoice notes/status"
                          >
                            <Edit2 className="h-3 w-3" />
                            Edit
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Itemized Bill Preview Modal */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={`Bill Details — ${viewTarget?.invoiceNumber || ''}`}
        subtitle={viewTarget ? `${viewTarget.customer?.fullName || ''} · ${viewTarget.vehicle?.registrationNumber || ''}${viewTarget.jobCard ? ` · Job ${viewTarget.jobCard.jobNumber}` : ''}` : ''}
        size="xl"
      >
        {viewTarget && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusPill status={viewTarget.paymentStatus} />
              <div className="flex gap-2">
                <button type="button" onClick={() => handlePrint(viewTarget)} className="btn-outline-navy !py-2 !px-3.5 !text-[11px]">
                  <Printer className="h-3.5 w-3.5" />
                  Print Bill
                </button>
                <button
                  type="button"
                  onClick={() => downloadAuthenticatedFile(`/admin/invoices/${viewTarget.id}/pdf`, `GUJAPPA-${viewTarget.invoiceNumber}.pdf`, 'admin')}
                  className="btn-outline-navy !py-2 !px-3.5 !text-[11px]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </button>
                {canEdit && viewTarget.balanceAmount > 0 && viewTarget.paymentStatus !== 'CANCELLED' && (
                  <button type="button" onClick={() => openMarkPaid(viewTarget)} className="btn-primary !py-2 !px-3.5 !text-[11px]">
                    <CreditCard className="h-3.5 w-3.5" />
                    Record Payment / Mark Paid
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-gujappa-border">
              <table className="w-full text-left text-xs">
                <thead className="bg-gujappa-navy text-[10px] uppercase text-white">
                  <tr>
                    <th className="px-3 py-2.5">Description</th>
                    <th className="px-3 py-2.5">Type</th>
                    <th className="px-3 py-2.5 text-right">Qty</th>
                    <th className="px-3 py-2.5 text-right">Rate</th>
                    <th className="px-3 py-2.5 text-right">GST</th>
                    <th className="px-3 py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gujappa-border bg-white">
                  {(viewTarget.items || []).map((it) => (
                    <tr key={it.id}>
                      <td className="px-3 py-2 font-medium text-gujappa-navy">{it.description}</td>
                      <td className="px-3 py-2 text-gujappa-muted">{it.itemType}</td>
                      <td className="px-3 py-2 text-right">{it.quantity}</td>
                      <td className="px-3 py-2 text-right">{formatINR(it.unitPrice, true)}</td>
                      <td className="px-3 py-2 text-right">{viewTarget.isGst ? `${it.gstRate}%` : '—'}</td>
                      <td className="px-3 py-2 text-right font-bold text-gujappa-navy">{formatINR(it.lineTotal, true)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl bg-gujappa-silver/70 p-4 text-xs">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(viewTarget.subtotal, true)}</span></div>
              {viewTarget.discountAmount > 0 && <div className="mt-1 flex justify-between"><span>Discount</span><span>- {formatINR(viewTarget.discountAmount, true)}</span></div>}
              {viewTarget.isGst && <div className="mt-1 flex justify-between"><span>Tax (CGST + SGST / IGST)</span><span>{formatINR(viewTarget.taxAmount, true)}</span></div>}
              <div className="mt-2 flex justify-between border-t border-gujappa-border pt-2 font-heading text-sm font-bold text-gujappa-navy">
                <span>Grand Total</span><span>{formatINR(viewTarget.totalAmount, true)}</span>
              </div>
              <div className="mt-1 flex justify-between text-emerald-700"><span>Paid Amount</span><span className="font-semibold">{formatINR(viewTarget.paidAmount, true)}</span></div>
              <div className="mt-1 flex justify-between font-bold text-red-600"><span>Balance Due</span><span>{formatINR(viewTarget.balanceAmount, true)}</span></div>
            </div>

            {viewTarget.payments?.length > 0 && (
              <div>
                <h4 className="font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-gujappa-navy">Payments Recorded</h4>
                <div className="mt-2 space-y-1.5 text-xs">
                  {viewTarget.payments.map((p) => (
                    <div key={p.id} className="flex justify-between rounded-lg border border-gujappa-border px-3 py-2">
                      <span>{formatDate(p.paidAt)} · <strong>{p.method}</strong>{p.referenceNo ? ` (${p.referenceNo})` : ''}</span>
                      <span className="font-bold text-emerald-700">{formatINR(p.amount, true)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Manual Invoice Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Invoice" size="xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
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
              <label className={labelClass}>Vehicle (optional)</label>
              <select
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

      {/* Edit Metadata Modal (cannot bypass payment to mark PAID) */}
      <Modal open={Boolean(editTarget)} onClose={() => setEditTarget(null)} title={`Edit Invoice — ${editTarget?.invoiceNumber || ''}`} size="sm">
        <form onSubmit={handleUpdateInvoice} className="space-y-4">
          <div>
            <label className={labelClass}>Status</label>
            <select className={inputClass} value={editForm.paymentStatus} onChange={(e) => setEditForm({ ...editForm, paymentStatus: e.target.value })}>
              <option value="UNPAID">UNPAID</option>
              <option value="PARTIAL">PARTIAL</option>
              {editTarget?.balanceAmount === 0 && <option value="PAID">PAID</option>}
              <option value="CANCELLED">CANCELLED</option>
            </select>
            {editTarget?.balanceAmount > 0 && (
              <p className="mt-1 text-[10.5px] text-gujappa-muted">
                Use <strong>Mark Paid</strong> after payment is received so the payment ledger stays accurate.
              </p>
            )}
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

      {/* Confirm Payment Received & Mark Paid Modal */}
      <Modal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title={`Confirm Payment Received — ${payTarget?.invoiceNumber || ''}`}
        subtitle={`Remaining balance: ${formatINR(payTarget?.balanceAmount || 0, true)}`}
        size="sm"
      >
        <form onSubmit={handlePayment} className="space-y-4">
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            Only submit this form <strong>after payment has actually been received</strong> from the customer.
          </div>
          <div>
            <label className={labelClass}>Amount Received (INR) *</label>
            <input type="number" step="0.01" min="0.01" max={payTarget?.balanceAmount} required className={inputClass} value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Payment Method</label>
            <select className={inputClass} value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
              {['UPI', 'CASH', 'CARD', 'BANK_TRANSFER', 'INSURANCE', 'CHEQUE', 'OTHER'].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Reference / UTR (optional)</label>
            <input className={inputClass} value={payForm.referenceNo} onChange={(e) => setPayForm({ ...payForm, referenceNo: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPayTarget(null)} className="btn-outline-navy !py-2 !px-4">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2 !px-4">
              {saving ? 'Recording…' : 'Confirm Paid'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
