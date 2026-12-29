import React, { useCallback, useEffect, useState } from 'react';
import { Sparkles, Send, RefreshCw, TrendingUp, AlertTriangle, Users, Database, Building2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { apiRequest } from '../../platform/api';
import { usePlatformAuth } from '../../platform/AuthContext';
import { formatINR } from '../../platform/format';
import { ErrorBanner, LoadingBlock, PageHeader, StatusPill, inputClass } from '../../platform/PlatformUI';

const MASTER_QUESTIONS = [
  "What is today's total sales?",
  'Which branch generated the highest revenue this month?',
  'Which services generate the most revenue?',
  'Compare this month with the previous month.',
  'Which products need restocking?',
  'What are the projected sales for next month?',
];

const BRANCH_QUESTIONS = [
  "What is today's total sales?",
  'Which services generate the most revenue?',
  'Compare this month with the previous month.',
  'Which products need restocking?',
  'What are the projected sales for next month?',
  'How many pending jobs are there?',
];

export default function AdminAiAnalysis() {
  const { adminUser } = usePlatformAuth();
  const isMasterAdmin = !adminUser?.branch && adminUser?.role === 'SUPER_ADMIN';

  const [branches, setBranches] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState('ALL');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [chat, setChat] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      classification: 'ACTUAL',
      text: isMasterAdmin
        ? 'I am GUJAPPA’s grounded AI Business Assistant. As Master Admin, you can analyze all 4 branches together or filter by any individual branch above. Actual results are tagged ACTUAL, forecasts are tagged PREDICTION.'
        : `I am GUJAPPA’s grounded AI Business Assistant, scoped exclusively to ${adminUser?.branch?.name || 'your branch'}. Actual results are tagged ACTUAL, forecasts are tagged PREDICTION.`,
    },
  ]);

  const SAMPLE_QUESTIONS = isMasterAdmin && selectedBranchId === 'ALL' ? MASTER_QUESTIONS : BRANCH_QUESTIONS;

  useEffect(() => {
    if (!isMasterAdmin) return;
    apiRequest('/admin/branches')
      .then((res) => setBranches(res.data || []))
      .catch(() => {});
  }, [isMasterAdmin]);

  const load = useCallback(async (brId = selectedBranchId) => {
    setLoading(true);
    setError('');
    try {
      const qs = isMasterAdmin && brId && brId !== 'ALL' ? `?branchId=${encodeURIComponent(brId)}` : '';
      const res = await apiRequest(`/admin/ai/analysis${qs}`);
      setAnalysis(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isMasterAdmin, selectedBranchId]);

  useEffect(() => {
    load(selectedBranchId);
  }, [load, selectedBranchId]);

  const ask = async (qText) => {
    const q = (qText ?? question).trim();
    if (!q || asking) return;
    setChat((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }]);
    setQuestion('');
    setAsking(true);
    try {
      const body = {
        question: q,
        ...(isMasterAdmin && selectedBranchId !== 'ALL' ? { branchId: selectedBranchId } : {}),
      };
      const res = await apiRequest('/admin/ai/ask', { method: 'POST', body });
      setChat((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          classification: res.data.classification,
          text: res.data.answer,
          source: res.data.source,
        },
      ]);
    } catch (err) {
      setChat((prev) => [...prev, { id: `e-${Date.now()}`, role: 'assistant', classification: 'ACTUAL', text: err.message }]);
    } finally {
      setAsking(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Grounded Database Intelligence"
        title="AI Business Analysis"
        subtitle="Live analytics and statistical forecasts derived strictly from PostgreSQL. Actual figures and predictions are explicitly separated."
        actions={
          <button type="button" onClick={() => load(selectedBranchId)} className="inline-flex items-center gap-2 rounded-lg border border-gujappa-border bg-white px-4 py-2 font-heading text-xs font-semibold text-gujappa-navy hover:border-gujappa-orange">
            <RefreshCw className="h-3.5 w-3.5" />
            Re-run Analysis
          </button>
        }
      />

      <ErrorBanner message={error} onRetry={() => load(selectedBranchId)} />

      {/* Scope Bar: Master Admin switches between All 4 Branches or any individual branch; Branch Admin sees locked scope */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-gujappa-navy-soft px-3 py-1.5 font-heading text-[10.5px] font-bold uppercase tracking-[0.08em] text-gujappa-navy">
          <Building2 className="h-3.5 w-3.5 text-gujappa-orange" />
          {isMasterAdmin ? 'Master Admin Scope:' : `Branch Scope: ${adminUser?.branch?.name || 'Assigned Branch'}`}
        </span>
        {isMasterAdmin && (
          <>
            <button
              type="button"
              onClick={() => setSelectedBranchId('ALL')}
              className={`rounded-full px-3.5 py-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.06em] transition-colors ${
                selectedBranchId === 'ALL'
                  ? 'bg-gujappa-orange text-white shadow-sm'
                  : 'border border-gujappa-border bg-white text-gujappa-navy hover:border-gujappa-orange'
              }`}
            >
              All 4 Branches
            </button>
            {branches.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBranchId(b.id)}
                className={`rounded-full px-3.5 py-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.06em] transition-colors ${
                  selectedBranchId === b.id
                    ? 'bg-gujappa-orange text-white shadow-sm'
                    : 'border border-gujappa-border bg-white text-gujappa-navy hover:border-gujappa-orange'
                }`}
              >
                {b.name.replace(' — Pudukkottai', '').replace('GUJAPPA ', '')}
              </button>
            ))}
          </>
        )}
      </div>

      {loading && !analysis ? (
        <LoadingBlock label="Analysing live PostgreSQL records…" />
      ) : analysis ? (
        <div className="space-y-6">
          {/* Executive Summary + Forecast Cards */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-gujappa-border bg-white p-6 shadow-sm lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-[0.12em] text-gujappa-navy">
                  <Sparkles className="h-4 w-4 text-gujappa-orange" />
                  Business Performance Summary
                </span>
                <StatusPill status="ACTUAL">ACTUAL DATA</StatusPill>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-gujappa-text">
                {analysis.summary.highlights.map((line, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gujappa-orange" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-gujappa-orange/35 bg-gujappa-navy p-6 text-white shadow-card lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-[0.12em] text-gujappa-orange">
                  <TrendingUp className="h-4 w-4" />
                  Revenue Forecast ({analysis.forecast.data.periodLabel})
                </span>
                <StatusPill status="PREDICTION">PREDICTION</StatusPill>
              </div>
              <p className="mt-4 font-heading text-3xl font-bold">
                {analysis.forecast.data.projectedRevenue !== null
                  ? formatINR(analysis.forecast.data.projectedRevenue)
                  : 'Insufficient Data'}
              </p>
              {analysis.forecast.data.projectedRevenue !== null && (
                <p className="mt-1 text-xs text-slate-300">
                  Confidence range: {formatINR(analysis.forecast.data.lowerBound)} – {formatINR(analysis.forecast.data.upperBound)}
                </p>
              )}
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                {analysis.forecast.data.confidenceNote}
              </p>
              <p className="mt-3 rounded-lg bg-white/10 px-3 py-2 text-[10.5px] text-orange-200">
                Method: {analysis.forecast.data.method} · {analysis.forecast.disclaimer}
              </p>
            </div>
          </div>

          {/* Interactive AI Business Assistant */}
          <div className="overflow-hidden rounded-2xl border border-gujappa-border bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gujappa-border bg-gujappa-navy px-5 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-gujappa-orange" />
                <div>
                  <h2 className="font-heading text-sm font-bold">AI Business Assistant</h2>
                  <p className="text-[10.5px] text-slate-300">Controlled SQL/Prisma queries — zero hallucinated figures</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-1 text-[10px] font-semibold">
                <Database className="h-3 w-3 text-gujappa-orange" />
                PostgreSQL Live
              </span>
            </div>

            <div className="max-h-[320px] space-y-3 overflow-y-auto bg-gujappa-silver/50 p-5">
              {chat.map((m) =>
                m.role === 'user' ? (
                  <div key={m.id} className="flex justify-end">
                    <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-gujappa-navy px-4 py-2.5 text-sm text-white">
                      {m.text}
                    </div>
                  </div>
                ) : (
                  <div key={m.id} className="flex justify-start">
                    <div className="max-w-[88%] rounded-2xl rounded-bl-sm border border-gujappa-border bg-white px-4 py-3 text-sm text-gujappa-text shadow-sm">
                      {m.classification && (
                        <div className="mb-1.5"><StatusPill status={m.classification} /></div>
                      )}
                      <p className="leading-relaxed">{m.text}</p>
                      {m.source && <p className="mt-1.5 text-[10px] text-gujappa-muted">Source: {m.source}</p>}
                    </div>
                  </div>
                )
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-gujappa-border bg-white px-4 py-2.5">
              {SAMPLE_QUESTIONS.map((sq) => (
                <button
                  key={sq}
                  type="button"
                  onClick={() => ask(sq)}
                  className="rounded-full border border-gujappa-border bg-gujappa-silver px-3 py-1 text-[11px] font-medium text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
                >
                  {sq}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask();
              }}
              className="flex gap-2 border-t border-gujappa-border bg-white p-3"
            >
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about sales, branches, services, retention, restocking or next-month projection…"
                className={inputClass}
              />
              <button
                type="submit"
                disabled={asking}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-gujappa-orange px-4 py-2.5 font-heading text-xs font-bold text-white hover:bg-gujappa-orange-hover disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                Ask
              </button>
            </form>
          </div>

          {/* Charts + Retention + Inventory Recs */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-gujappa-border bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-heading text-sm font-bold text-gujappa-navy">6-Month Sales vs Expenses</h3>
                <StatusPill status="ACTUAL" />
              </div>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis.salesTrend.data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                    <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip formatter={(v) => formatINR(v)} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="revenue" name="Revenue" fill="#092B59" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#F47700" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-gujappa-border bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="inline-flex items-center gap-2 font-heading text-sm font-bold text-gujappa-navy">
                    <Users className="h-4 w-4 text-gujappa-orange" />
                    Customer Retention
                  </h3>
                  <StatusPill status="ACTUAL" />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg bg-gujappa-silver/70 p-3">
                    <p className="font-heading text-xl font-bold text-gujappa-navy">{analysis.customerRetention.data.totalCustomers}</p>
                    <p className="text-[10px] text-gujappa-muted">Total</p>
                  </div>
                  <div className="rounded-lg bg-gujappa-silver/70 p-3">
                    <p className="font-heading text-xl font-bold text-gujappa-navy">{analysis.customerRetention.data.repeatCustomers}</p>
                    <p className="text-[10px] text-gujappa-muted">Repeat</p>
                  </div>
                  <div className="rounded-lg bg-gujappa-orange-soft p-3">
                    <p className="font-heading text-xl font-bold text-gujappa-orange">{analysis.customerRetention.data.repeatRatePercent}%</p>
                    <p className="text-[10px] text-gujappa-muted">Repeat Rate</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-gujappa-border bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="inline-flex items-center gap-2 font-heading text-sm font-bold text-gujappa-navy">
                    <AlertTriangle className="h-4 w-4 text-gujappa-orange" />
                    Inventory Restock Recommendations
                  </h3>
                  <StatusPill status="ACTUAL" />
                </div>
                {analysis.inventoryRecommendations.data.length === 0 ? (
                  <p className="mt-3 text-xs text-gujappa-muted">All tracked inventory items are above reorder levels.</p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {analysis.inventoryRecommendations.data.slice(0, 5).map((rec) => (
                      <div key={rec.inventoryId} className="flex items-center justify-between rounded-lg border border-gujappa-border p-2.5 text-xs">
                        <div>
                          <p className="font-semibold text-gujappa-navy">{rec.productName}</p>
                          <p className="text-[10px] text-gujappa-muted">{rec.branchName} · Stock: {rec.stockQty} / Min {rec.reorderLevel}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusPill status={rec.urgency} />
                          <span className="font-heading font-bold text-gujappa-navy">+{rec.suggestedReorderQty}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
