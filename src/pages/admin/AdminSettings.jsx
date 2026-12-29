import React, { useCallback, useEffect, useState } from 'react';
import { Save, Shield } from 'lucide-react';
import { apiRequest } from '../../platform/api';
import { formatDateTime } from '../../platform/format';
import { ErrorBanner, LoadingBlock, PageHeader, inputClass, labelClass } from '../../platform/PlatformUI';

export default function AdminSettings() {
  const [settings, setSettings] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, lRes] = await Promise.all([apiRequest('/admin/settings'), apiRequest('/admin/audit-logs')]);
      setSettings(sRes.data || []);
      setLogs(lRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    try {
      await apiRequest('/admin/settings', {
        method: 'PUT',
        body: { settings: settings.map((s) => ({ key: s.key, value: s.value })) },
      });
      setSavedMsg('Platform settings saved to PostgreSQL.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    try {
      await apiRequest('/auth/admin/change-password', { method: 'POST', body: pwdForm });
      setPwdForm({ currentPassword: '', newPassword: '' });
      setSavedMsg('Password updated successfully.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title="Platform Settings & Audit Logs"
        subtitle="Configure billing GSTIN, prefixes, security passwords and review immutable audit events."
      />
      <ErrorBanner message={error} onRetry={load} />
      {savedMsg && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {savedMsg}
        </div>
      )}

      {loading ? (
        <LoadingBlock />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleSaveSettings} className="space-y-4 rounded-2xl border border-gujappa-border bg-white p-6 shadow-sm lg:col-span-7">
            <h2 className="font-heading text-sm font-bold uppercase tracking-[0.12em] text-gujappa-navy">Company &amp; Billing Settings</h2>
            {settings.map((s, idx) => (
              <div key={s.key}>
                <label className={labelClass}>{s.key}</label>
                <input
                  className={inputClass}
                  value={s.value}
                  onChange={(e) => setSettings((prev) => prev.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))}
                />
              </div>
            ))}
            <button type="submit" className="btn-primary !py-2.5 !px-5">
              <Save className="h-4 w-4" />
              Save Settings
            </button>
          </form>

          <form onSubmit={handleChangePassword} className="space-y-4 rounded-2xl border border-gujappa-border bg-white p-6 shadow-sm lg:col-span-5">
            <h2 className="inline-flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-[0.12em] text-gujappa-navy">
              <Shield className="h-4 w-4 text-gujappa-orange" />
              Change Admin Password
            </h2>
            <div>
              <label className={labelClass}>Current Password</label>
              <input required type="password" className={inputClass} value={pwdForm.currentPassword} onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>New Password (min 8 chars)</label>
              <input required type="password" minLength={8} className={inputClass} value={pwdForm.newPassword} onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })} />
            </div>
            <button type="submit" className="btn-navy !py-2.5 !px-5">Update Password</button>
          </form>

          <div className="overflow-hidden rounded-2xl border border-gujappa-border bg-white shadow-sm lg:col-span-12">
            <div className="border-b border-gujappa-border bg-gujappa-silver/60 px-5 py-3 font-heading text-xs font-bold uppercase tracking-[0.12em] text-gujappa-navy">
              Recent Audit Logs ({logs.length})
            </div>
            <div className="max-h-[340px] overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gujappa-silver/40 text-[10px] uppercase text-gujappa-muted">
                  <tr>
                    <th className="px-4 py-2.5">Timestamp</th>
                    <th className="px-4 py-2.5">Actor</th>
                    <th className="px-4 py-2.5">Action</th>
                    <th className="px-4 py-2.5">Entity</th>
                    <th className="px-4 py-2.5">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gujappa-border">
                  {logs.map((l) => (
                    <tr key={l.id}>
                      <td className="whitespace-nowrap px-4 py-2 text-gujappa-muted">{formatDateTime(l.createdAt)}</td>
                      <td className="px-4 py-2 font-medium text-gujappa-navy">{l.user?.username || l.actorType}</td>
                      <td className="px-4 py-2 font-mono text-[11px] text-gujappa-orange">{l.action}</td>
                      <td className="px-4 py-2 text-gujappa-text">{l.entityType}{l.entityId ? ` (${l.entityId.slice(-6)})` : ''}</td>
                      <td className="px-4 py-2 text-gujappa-muted">{l.ipAddress || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
