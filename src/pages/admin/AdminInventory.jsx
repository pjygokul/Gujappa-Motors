import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Package, AlertTriangle, Truck, ArrowUpDown, Edit2 } from 'lucide-react';
import { apiRequest } from '../../platform/api';
import { usePlatformAuth } from '../../platform/AuthContext';
import { formatINR } from '../../platform/format';
import {
  EmptyState,
  ErrorBanner,
  LoadingBlock,
  Modal,
  PageHeader,
  inputClass,
  labelClass,
} from '../../platform/PlatformUI';

export default function AdminInventory() {
  const { hasPermission } = usePlatformAuth();
  const canEdit = hasPermission('inventory.write');

  const [products, setProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [productModal, setProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [supplierModal, setSupplierModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [moveTarget, setMoveTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const [pForm, setPForm] = useState({
    sku: '',
    name: '',
    category: 'Spare Parts',
    brand: '',
    unit: 'PCS',
    costPrice: '',
    sellingPrice: '',
    gstRate: 18,
    supplierId: '',
    branchId: '',
    initialStock: 0,
    reorderLevel: 5,
    isActive: true,
  });

  const [sForm, setSForm] = useState({ name: '', contactPerson: '', mobile: '', email: '', gstNumber: '' });
  const [mForm, setMForm] = useState({ branchId: '', type: 'PURCHASE', quantity: 1, unitCost: '', reference: '' });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [invRes, supRes, brRes] = await Promise.all([
        apiRequest('/admin/inventory'),
        apiRequest('/admin/suppliers'),
        apiRequest('/admin/branches'),
      ]);
      setProducts(invRes.data?.products || []);
      setLowStock(invRes.data?.lowStockAlerts || []);
      setSuppliers(supRes.data || []);
      setBranches(brRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openEditProduct = (p) => {
    setEditingProduct(p);
    setPForm({
      sku: p.sku || '',
      name: p.name || '',
      category: p.category || 'Spare Parts',
      brand: p.brand || '',
      unit: p.unit || 'PCS',
      costPrice: p.costPrice ?? '',
      sellingPrice: p.sellingPrice ?? '',
      gstRate: p.gstRate ?? 18,
      supplierId: p.supplierId || p.supplier?.id || '',
      branchId: '',
      initialStock: 0,
      reorderLevel: 5,
      isActive: p.isActive !== false,
    });
    setProductModal(true);
  };

  const openEditSupplier = (s) => {
    setEditingSupplier(s);
    setSForm({
      name: s.name || '',
      contactPerson: s.contactPerson || '',
      mobile: s.mobile || '',
      email: s.email || '',
      gstNumber: s.gstNumber || '',
    });
    setSupplierModal(true);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const base = {
        sku: pForm.sku,
        name: pForm.name,
        category: pForm.category,
        brand: pForm.brand || null,
        unit: pForm.unit || 'PCS',
        costPrice: Number(pForm.costPrice),
        sellingPrice: Number(pForm.sellingPrice),
        gstRate: Number(pForm.gstRate),
        supplierId: pForm.supplierId || null,
      };
      if (editingProduct) {
        await apiRequest(`/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          body: { ...base, isActive: Boolean(pForm.isActive) },
        });
      } else {
        await apiRequest('/admin/products', {
          method: 'POST',
          body: {
            ...base,
            initialStock: Number(pForm.initialStock),
            reorderLevel: Number(pForm.reorderLevel),
            branchId: pForm.branchId || undefined,
          },
        });
      }
      setProductModal(false);
      setEditingProduct(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddSupplier = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingSupplier) {
        await apiRequest(`/admin/suppliers/${editingSupplier.id}`, { method: 'PUT', body: sForm });
      } else {
        await apiRequest('/admin/suppliers', { method: 'POST', body: sForm });
      }
      setSupplierModal(false);
      setEditingSupplier(null);
      setSForm({ name: '', contactPerson: '', mobile: '', email: '', gstNumber: '' });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleMovement = async (e) => {
    e.preventDefault();
    if (!moveTarget) return;
    setSaving(true);
    try {
      await apiRequest('/admin/inventory/movements', {
        method: 'POST',
        body: {
          productId: moveTarget.id,
          branchId: mForm.branchId,
          type: mForm.type,
          quantity: Number(mForm.quantity),
          unitCost: mForm.unitCost ? Number(mForm.unitCost) : undefined,
          reference: mForm.reference || undefined,
        },
      });
      setMoveTarget(null);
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
        eyebrow="Spare Parts & Accessories"
        title="Inventory & Suppliers"
        subtitle="Track branch-wise stock levels, record purchases/adjustments, manage suppliers and monitor low-stock alerts."
        actions={
          <>
            <button type="button" onClick={() => setSupplierModal(true)} className="btn-outline-navy !py-2.5 !px-4">
              <Truck className="h-4 w-4" />
              Add Supplier
            </button>
            <button type="button" onClick={() => setProductModal(true)} className="btn-primary !py-2.5 !px-5">
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          </>
        }
      />

      <ErrorBanner message={error} onRetry={load} />

      {lowStock.length > 0 && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-[0.1em] text-amber-800">
            <AlertTriangle className="h-4 w-4" />
            <span>{lowStock.length} Low-Stock Alert{lowStock.length === 1 ? '' : 's'}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {lowStock.map((a) => (
              <span key={a.inventoryId} className="rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-amber-900">
                {a.name} ({a.branchName}): <strong>{a.stockQty}</strong> left (min {a.reorderLevel})
              </span>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <LoadingBlock />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No inventory products yet"
          description="Add spare parts, oils, tyres or accessories to track real-time stock across branches."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gujappa-border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gujappa-border bg-gujappa-silver/70 font-heading text-[10.5px] uppercase tracking-[0.1em] text-gujappa-navy">
                <tr>
                  <th className="px-4 py-3">SKU / Product</th>
                  <th className="px-4 py-3">Category / Supplier</th>
                  <th className="px-4 py-3">Cost / Sell</th>
                  <th className="px-4 py-3">Branch Stock</th>
                  <th className="px-4 py-3 text-right">Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gujappa-border">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gujappa-silver/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gujappa-navy">{p.name}</p>
                      <p className="text-[11px] text-gujappa-muted">{p.sku}{p.brand ? ` · ${p.brand}` : ''}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-medium text-gujappa-text">{p.category}</p>
                      <p className="text-gujappa-muted">{p.supplier?.name || 'No supplier'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="text-gujappa-muted">Cost: {formatINR(p.costPrice)}</p>
                      <p className="font-semibold text-gujappa-navy">Sell: {formatINR(p.sellingPrice)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {p.inventory?.length ? (
                        <div className="space-y-1">
                          {p.inventory.map((inv) => (
                            <div key={inv.id} className="flex items-center gap-2">
                              <span className="text-gujappa-muted">{inv.branch.code}:</span>
                              <span className={`font-bold ${inv.stockQty <= inv.reorderLevel ? 'text-red-600' : 'text-emerald-700'}`}>
                                {inv.stockQty} {p.unit}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gujappa-muted">0</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canEdit && (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="inline-flex items-center gap-1 rounded-md border border-gujappa-border px-2.5 py-1 text-[11px] font-semibold text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                          >
                            <Edit2 className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMoveTarget(p);
                              setMForm({ branchId: branches[0]?.id || '', type: 'PURCHASE', quantity: 5, unitCost: String(p.costPrice), reference: '' });
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-gujappa-border px-2.5 py-1 text-[11px] font-semibold text-gujappa-navy hover:border-gujappa-orange"
                          >
                            <ArrowUpDown className="h-3 w-3" />
                            Stock
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Suppliers Strip */}
      <div className="mt-6 rounded-xl border border-gujappa-border bg-white p-5 shadow-sm">
        <h3 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-gujappa-navy">
          Registered Suppliers ({suppliers.length})
        </h3>
        {suppliers.length === 0 ? (
          <p className="mt-2 text-xs text-gujappa-muted">No suppliers added yet.</p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {suppliers.map((s) => (
              <div key={s.id} className="flex items-start justify-between gap-2 rounded-lg border border-gujappa-border bg-gujappa-silver/50 p-3 text-xs">
                <div>
                  <p className="font-bold text-gujappa-navy">{s.name}</p>
                  <p className="text-gujappa-muted">{s.contactPerson || '—'} · {s.mobile || '—'}</p>
                  <p className="mt-1 text-[10px] font-semibold text-gujappa-orange">{s._count?.products ?? 0} linked product(s)</p>
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => openEditSupplier(s)}
                    className="rounded-md border border-gujappa-border bg-white p-1.5 text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                    title="Edit supplier"
                  >
                    <Edit2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={productModal}
        onClose={() => {
          setProductModal(false);
          setEditingProduct(null);
        }}
        title={editingProduct ? `Edit Product — ${editingProduct.sku}` : 'Add Product to Inventory'}
      >
        <form onSubmit={handleAddProduct} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>SKU *</label>
            <input required className={inputClass} value={pForm.sku} onChange={(e) => setPForm({ ...pForm, sku: e.target.value })} placeholder="OIL-5W30-4L" />
          </div>
          <div>
            <label className={labelClass}>Category *</label>
            <input required className={inputClass} value={pForm.category} onChange={(e) => setPForm({ ...pForm, category: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Product Name *</label>
            <input required className={inputClass} value={pForm.name} onChange={(e) => setPForm({ ...pForm, name: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Cost Price *</label>
            <input required type="number" step="0.01" className={inputClass} value={pForm.costPrice} onChange={(e) => setPForm({ ...pForm, costPrice: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Selling Price *</label>
            <input required type="number" step="0.01" className={inputClass} value={pForm.sellingPrice} onChange={(e) => setPForm({ ...pForm, sellingPrice: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Supplier</label>
            <select className={inputClass} value={pForm.supplierId} onChange={(e) => setPForm({ ...pForm, supplierId: e.target.value })}>
              <option value="">None</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Initial Branch</label>
            <select className={inputClass} value={pForm.branchId} onChange={(e) => setPForm({ ...pForm, branchId: e.target.value })}>
              <option value="">Assign later</option>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Initial Stock Qty</label>
            <input type="number" min="0" className={inputClass} value={pForm.initialStock} onChange={(e) => setPForm({ ...pForm, initialStock: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Reorder Level</label>
            <input type="number" min="0" className={inputClass} value={pForm.reorderLevel} onChange={(e) => setPForm({ ...pForm, reorderLevel: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setProductModal(false)} className="btn-outline-navy !py-2.5 !px-5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5 !px-5">Save Product</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={supplierModal}
        onClose={() => {
          setSupplierModal(false);
          setEditingSupplier(null);
        }}
        title={editingSupplier ? `Edit Supplier — ${editingSupplier.name}` : 'Add Supplier'}
        size="sm"
      >
        <form onSubmit={handleAddSupplier} className="space-y-4">
          <div><label className={labelClass}>Supplier Name *</label><input required className={inputClass} value={sForm.name} onChange={(e) => setSForm({ ...sForm, name: e.target.value })} /></div>
          <div><label className={labelClass}>Contact Person</label><input className={inputClass} value={sForm.contactPerson} onChange={(e) => setSForm({ ...sForm, contactPerson: e.target.value })} /></div>
          <div><label className={labelClass}>Mobile</label><input className={inputClass} value={sForm.mobile} onChange={(e) => setSForm({ ...sForm, mobile: e.target.value })} /></div>
          <div><label className={labelClass}>GSTIN</label><input className={inputClass} value={sForm.gstNumber} onChange={(e) => setSForm({ ...sForm, gstNumber: e.target.value })} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSupplierModal(false)} className="btn-outline-navy !py-2 !px-4">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2 !px-4">Save Supplier</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(moveTarget)} onClose={() => setMoveTarget(null)} title={`Stock Movement — ${moveTarget?.name || ''}`} size="sm">
        <form onSubmit={handleMovement} className="space-y-4">
          <div>
            <label className={labelClass}>Branch *</label>
            <select required className={inputClass} value={mForm.branchId} onChange={(e) => setMForm({ ...mForm, branchId: e.target.value })}>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Type</label>
            <select className={inputClass} value={mForm.type} onChange={(e) => setMForm({ ...mForm, type: e.target.value })}>
              {['PURCHASE', 'RETURN', 'ADJUSTMENT', 'JOB_ISSUE', 'SALE'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Quantity *</label>
            <input required type="number" className={inputClass} value={mForm.quantity} onChange={(e) => setMForm({ ...mForm, quantity: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Reference / PO #</label>
            <input className={inputClass} value={mForm.reference} onChange={(e) => setMForm({ ...mForm, reference: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMoveTarget(null)} className="btn-outline-navy !py-2 !px-4">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2 !px-4">Apply Movement</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
