import React, { useCallback, useEffect, useState } from 'react';
import { Plus, UserCog } from 'lucide-react';
import { apiRequest } from '../../platform/api';
import { EmptyState, ErrorBanner, LoadingBlock, Modal, PageHeader, StatusPill, inputClass, labelClass } from '../../platform/PlatformUI';

export default function AdminEmployees() {
  const [employees, setEmployees] = useState([]);
  const [branches, setBranches] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    designation: 'Service Advisor',
    specialization: '',
    branchId: '',
    roleId: '',
    salary: '',
    createLogin: false,
    username: '',
    password: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [eRes, bRes, rRes] = await Promise.all([
        apiRequest('/admin/employees'),
        apiRequest('/admin/branches'),
        apiRequest('/admin/roles'),
      ]);
      setEmployees(eRes.data || []);
      setBranches(bRes.data || []);
      setRoles(rRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/admin/employees', {
        method: 'POST',
        body: {
          ...form,
          salary: form.salary ? Number(form.salary) : null,
          username: form.createLogin ? form.username : undefined,
          password: form.createLogin ? form.password : undefined,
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

  return (
    <div>
      <PageHeader
        eyebrow="Workforce & RBAC"
        title="Employees"
        subtitle="Manage advisors, technicians, accountants and managers with branch assignments and role-based portal logins."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary !py-2.5 !px-5">
            <Plus className="h-4 w-4" />
            Add Employee
          </button>
        }
      />

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingBlock />
      ) : employees.length === 0 ? (
        <EmptyState icon={UserCog} title="No employees added yet" description="Add service advisors, technicians and managers to assign job cards and logins." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gujappa-border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gujappa-border bg-gujappa-silver/70 font-heading text-[10.5px] uppercase tracking-[0.1em] text-gujappa-navy">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Role / Login</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gujappa-border">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gujappa-silver/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gujappa-navy">{emp.fullName}</p>
                      <p className="text-xs text-gujappa-muted">{emp.employeeCode} · {emp.mobile}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-gujappa-text">{emp.designation}</p>
                      <p className="text-gujappa-muted">{emp.specialization || 'General'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gujappa-muted">{emp.branch?.name}</td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-gujappa-navy">{emp.role?.displayName}</p>
                      <p className="text-gujappa-muted">{emp.user ? `Login: ${emp.user.username}` : 'No portal login'}</p>
                    </td>
                    <td className="px-4 py-3"><StatusPill status={emp.isActive ? 'ACTIVE' : 'CANCELLED'}>{emp.isActive ? 'Active' : 'Inactive'}</StatusPill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Employee">
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className={labelClass}>Full Name *</label><input required className={inputClass} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
          <div><label className={labelClass}>Mobile *</label><input required className={inputClass} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></div>
          <div><label className={labelClass}>Email</label><input type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className={labelClass}>Designation *</label><input required className={inputClass} value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></div>
          <div><label className={labelClass}>Specialization</label><input className={inputClass} value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} /></div>
          <div>
            <label className={labelClass}>Branch *</label>
            <select required className={inputClass} value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })}>
              <option value="">Select branch</option>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Role *</label>
            <select required className={inputClass} value={form.roleId} onChange={(e) => setForm({ ...form, roleId: e.target.value })}>
              <option value="">Select role</option>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.displayName}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-gujappa-navy">
              <input type="checkbox" checked={form.createLogin} onChange={(e) => setForm({ ...form, createLogin: e.target.checked })} />
              Create Admin Portal Login for this staff member
            </label>
          </div>
          {form.createLogin && (
            <>
              <div><label className={labelClass}>Username *</label><input required className={inputClass} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></div>
              <div><label className={labelClass}>Password (min 8) *</label><input required type="password" minLength={8} className={inputClass} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
            </>
          )}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline-navy !py-2.5 !px-5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5 !px-5">Save Employee</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
