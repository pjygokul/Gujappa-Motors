import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Car,
  IndianRupee,
  TrendingUp,
  Calendar,
  Clock,
  CheckCircle2,
  Wrench,
  AlertTriangle,
  Wallet,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { apiRequest } from '../../platform/api';
import { formatINR } from '../../platform/format';
import { ErrorBanner, KpiCard, LoadingBlock, PageHeader } from '../../platform/PlatformUI';

const NAVY = '#092B59';
const ORANGE = '#F47700';
const SLATE = '#64748B';

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="rounded-xl border border-gujappa-border bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="font-heading text-sm font-bold text-gujappa-navy">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-gujappa-muted">{subtitle}</p>}
      </div>
      <div className="h-[260px] w-full">{children}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/dashboard');
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const kpis = data?.kpis;
  const charts = data?.charts;

  return (
    <div>
      <PageHeader
        eyebrow="Live Operations Overview"
        title="Executive Dashboard"
        subtitle="Real-time metrics computed directly from PostgreSQL across all four GUJAPPA divisions."
        actions={
          <>
            <button
              type="button"
              onClick={load}
              className="inline-flex items-center gap-2 rounded-lg border border-gujappa-border bg-white px-3.5 py-2 font-heading text-xs font-semibold text-gujappa-navy hover:border-gujappa-orange"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <Link
              to="/admin/ai-analysis"
              className="inline-flex items-center gap-2 rounded-lg bg-gujappa-orange px-4 py-2 font-heading text-xs font-semibold text-white shadow-sm hover:bg-gujappa-orange-hover"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Analysis
            </Link>
          </>
        }
      />

      <ErrorBanner message={error} onRetry={load} />

      {loading && !data ? (
        <LoadingBlock label="Aggregating live KPIs and charts…" />
      ) : kpis ? (
        <div className="space-y-6">
          {/* KPI Grid — all 11 required metrics */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Total Customers" value={kpis.totalCustomers.toLocaleString('en-IN')} icon={Users} accent="navy" />
            <KpiCard label="Registered Vehicles" value={kpis.totalVehicles.toLocaleString('en-IN')} icon={Car} accent="navy" />
            <KpiCard label="Total Sales" value={formatINR(kpis.totalSales)} icon={IndianRupee} accent="orange" hint={`${kpis.totalInvoices} non-cancelled invoices`} />
            <KpiCard label="Today's Revenue" value={formatINR(kpis.todayRevenue)} icon={TrendingUp} accent="emerald" />
            <KpiCard label="Monthly Revenue" value={formatINR(kpis.monthlyRevenue)} icon={Calendar} accent="orange" />
            <KpiCard label="Yearly Revenue" value={formatINR(kpis.yearlyRevenue)} icon={TrendingUp} accent="navy" />
            <KpiCard label="Pending Service Jobs" value={kpis.pendingServiceJobs} icon={Clock} accent="orange" />
            <KpiCard label="Completed Service Jobs" value={kpis.completedServiceJobs} icon={CheckCircle2} accent="emerald" />
            <KpiCard label="Vehicles in Workshop" value={kpis.vehiclesInWorkshop} icon={Wrench} accent="navy" />
            <KpiCard label="Outstanding Payments" value={formatINR(kpis.outstandingPayments)} icon={AlertTriangle} accent="red" />
            <KpiCard label="Total Expenses" value={formatINR(kpis.totalExpenses)} icon={Wallet} accent="red" />
            <KpiCard label="Low-Stock Alerts" value={kpis.lowStockAlerts} icon={AlertTriangle} accent={kpis.lowStockAlerts > 0 ? 'red' : 'emerald'} hint="At or below reorder level" />
          </div>

          {/* Interactive Charts — all 7 required charts */}
          <div className="grid gap-5 lg:grid-cols-2">
            <ChartCard title="Daily Sales (Last 14 Days)" subtitle="Billed invoice totals per day">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.dailySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: SLATE }} />
                  <YAxis tick={{ fontSize: 11, fill: SLATE }} />
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Area type="monotone" dataKey="sales" name="Sales" stroke={ORANGE} fill="#FFF4E8" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Monthly Sales (Last 12 Months)" subtitle="Actual billed revenue by month">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                  <XAxis dataKey="period" tick={{ fontSize: 10, fill: SLATE }} />
                  <YAxis tick={{ fontSize: 11, fill: SLATE }} />
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Bar dataKey="sales" name="Revenue" fill={NAVY} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Sales vs Expenses" subtitle="Monthly revenue compared with recorded expenses">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.salesVsExpenses}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                  <XAxis dataKey="period" tick={{ fontSize: 10, fill: SLATE }} />
                  <YAxis tick={{ fontSize: 11, fill: SLATE }} />
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="sales" name="Sales" fill={NAVY} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill={ORANGE} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Branch-wise Revenue" subtitle="Trailing 12 months performance across all 4 divisions">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.branchRevenue} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: SLATE }} />
                  <YAxis dataKey="name" type="category" width={135} tick={{ fontSize: 10, fill: NAVY }} />
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Bar dataKey="revenue" name="Revenue" fill={ORANGE} radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Service-Category Performance" subtitle="Top billed service & product categories">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.serviceCategoryPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                  <XAxis dataKey="category" tick={{ fontSize: 10, fill: SLATE }} />
                  <YAxis tick={{ fontSize: 11, fill: SLATE }} />
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Bar dataKey="revenue" name="Category Revenue" fill={NAVY} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Customer Growth" subtitle="New customer profiles registered per month">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.customerGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                  <XAxis dataKey="period" tick={{ fontSize: 10, fill: SLATE }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: SLATE }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="newCustomers" name="New Customers" stroke={ORANGE} strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <ChartCard title="Annual Revenue" subtitle="Aggregated yearly billed totals">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.annualRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: NAVY }} />
                <YAxis tick={{ fontSize: 11, fill: SLATE }} />
                <Tooltip formatter={(v) => formatINR(v)} />
                <Bar dataKey="revenue" name="Annual Revenue" fill={NAVY} radius={[6, 6, 0, 0]} barSize={72} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      ) : null}
    </div>
  );
}
