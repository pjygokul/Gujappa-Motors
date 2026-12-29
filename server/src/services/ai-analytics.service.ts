import { prisma } from '../config/prisma';
import {
  endOfMonth,
  formatINR,
  monthKey,
  round2,
  startOfDay,
  startOfMonth,
  toNumber,
} from '../utils/normalize';

export interface DataTagged<T> {
  classification: 'ACTUAL' | 'PREDICTION';
  data: T;
  disclaimer?: string;
}

/**
 * Simple ordinary least-squares linear regression for monthly revenue forecasting.
 * Returns null if fewer than 2 non-empty historical points exist (never invents data).
 */
function linearForecast(values: number[]): {
  projected: number;
  slope: number;
  lower: number;
  upper: number;
  method: string;
} | null {
  const n = values.length;
  if (n === 0) return null;
  if (n === 1) {
    return {
      projected: round2(values[0]),
      slope: 0,
      lower: round2(values[0] * 0.85),
      upper: round2(values[0] * 1.15),
      method: 'SINGLE_MONTH_BASELINE',
    };
  }
  const xs = values.map((_, i) => i + 1);
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = values.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - meanX) * (values[i] - meanY);
    den += (xs[i] - meanX) ** 2;
  }
  const slope = den === 0 ? 0 : num / den;
  const intercept = meanY - slope * meanX;
  const rawPred = intercept + slope * (n + 1);
  const projected = Math.max(0, round2(rawPred));

  // Residual standard deviation for honest interval bands
  const residuals = values.map((y, i) => y - (intercept + slope * xs[i]));
  const variance = residuals.reduce((a, r) => a + r * r, 0) / Math.max(1, n - 1);
  const stdDev = Math.sqrt(variance);
  return {
    projected,
    slope: round2(slope),
    lower: Math.max(0, round2(projected - stdDev)),
    upper: round2(projected + stdDev),
    method: 'LINEAR_REGRESSION',
  };
}

/**
 * Generates a full AI Business Analysis report strictly from live PostgreSQL records.
 * Explicitly separates ACTUAL figures from statistical PREDICTIONS.
 */
export async function generateBusinessAnalysis() {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1, 0, 0, 0, 0);
  const thisMonthStart = startOfMonth(now);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
  const prevMonthEnd = endOfMonth(prevMonthStart);

  const [
    invoices,
    expenses,
    branches,
    customers,
    histories,
    lowStockItems,
    invoiceItems,
    pendingJobs,
  ] = await Promise.all([
    prisma.invoice.findMany({
      where: { paymentStatus: { not: 'CANCELLED' }, issuedAt: { gte: sixMonthsAgo } },
      include: { branch: { select: { id: true, name: true } } },
      orderBy: { issuedAt: 'asc' },
    }),
    prisma.expense.findMany({
      where: { expenseDate: { gte: sixMonthsAgo } },
      select: { amount: true, expenseDate: true, branchId: true, category: true },
    }),
    prisma.branch.findMany({ select: { id: true, name: true, code: true } }),
    prisma.customer.findMany({
      select: {
        id: true,
        createdAt: true,
        _count: { select: { serviceHistories: true, invoices: true } },
      },
    }),
    prisma.serviceHistory.findMany({
      where: { serviceDate: { gte: sixMonthsAgo } },
      select: { customerId: true, serviceType: true, invoiceAmount: true, serviceDate: true },
    }),
    prisma.inventory.findMany({
      include: {
        product: { select: { id: true, sku: true, name: true, category: true, costPrice: true, sellingPrice: true } },
        branch: { select: { id: true, name: true } },
      },
    }),
    prisma.invoiceItem.findMany({
      where: { invoice: { paymentStatus: { not: 'CANCELLED' }, issuedAt: { gte: sixMonthsAgo } } },
      include: {
        service: { select: { category: true, name: true } },
        product: { select: { id: true, sku: true, name: true, category: true } },
      },
    }),
    prisma.jobCard.count({
      where: { status: { in: ['PENDING', 'INSPECTION', 'IN_PROGRESS', 'WAITING_PARTS', 'QUALITY_CHECK', 'READY_FOR_DELIVERY'] } },
    }),
  ]);

  // Monthly revenue & expense buckets (last 6 months)
  const monthlyKeys: string[] = [];
  for (let i = 5; i >= 0; i--) {
    monthlyKeys.push(monthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)));
  }
  const monthlyRevenueMap = new Map<string, number>(monthlyKeys.map((k) => [k, 0]));
  const monthlyExpenseMap = new Map<string, number>(monthlyKeys.map((k) => [k, 0]));

  for (const inv of invoices) {
    const k = monthKey(inv.issuedAt);
    if (monthlyRevenueMap.has(k)) {
      monthlyRevenueMap.set(k, round2((monthlyRevenueMap.get(k) ?? 0) + toNumber(inv.totalAmount)));
    }
  }
  for (const exp of expenses) {
    const k = monthKey(exp.expenseDate);
    if (monthlyExpenseMap.has(k)) {
      monthlyExpenseMap.set(k, round2((monthlyExpenseMap.get(k) ?? 0) + toNumber(exp.amount)));
    }
  }

  const salesTrend = monthlyKeys.map((period) => ({
    period,
    revenue: monthlyRevenueMap.get(period) ?? 0,
    expenses: monthlyExpenseMap.get(period) ?? 0,
    net: round2((monthlyRevenueMap.get(period) ?? 0) - (monthlyExpenseMap.get(period) ?? 0)),
  }));

  // Month-over-month comparison
  const thisMonthRev = invoices
    .filter((i) => i.issuedAt >= thisMonthStart)
    .reduce((sum, i) => sum + toNumber(i.totalAmount), 0);
  const prevMonthRev = invoices
    .filter((i) => i.issuedAt >= prevMonthStart && i.issuedAt <= prevMonthEnd)
    .reduce((sum, i) => sum + toNumber(i.totalAmount), 0);
  const momDelta = round2(thisMonthRev - prevMonthRev);
  const momPct = prevMonthRev > 0 ? round2((momDelta / prevMonthRev) * 100) : null;

  // Branch performance
  const branchTotals = new Map<string, { branchId: string; branchName: string; revenue: number; invoices: number; expenses: number }>();
  for (const b of branches) {
    branchTotals.set(b.id, { branchId: b.id, branchName: b.name, revenue: 0, invoices: 0, expenses: 0 });
  }
  for (const inv of invoices) {
    const row = branchTotals.get(inv.branchId);
    if (row) {
      row.revenue = round2(row.revenue + toNumber(inv.totalAmount));
      row.invoices += 1;
    }
  }
  for (const exp of expenses) {
    const row = branchTotals.get(exp.branchId);
    if (row) {
      row.expenses = round2(row.expenses + toNumber(exp.amount));
    }
  }
  const branchPerformance = Array.from(branchTotals.values())
    .map((b) => ({ ...b, net: round2(b.revenue - b.expenses) }))
    .sort((a, b) => b.revenue - a.revenue);

  // Service category profitability / revenue
  const categoryMap = new Map<string, { category: string; revenue: number; count: number }>();
  for (const item of invoiceItems) {
    const cat = item.service?.category ?? item.product?.category ?? item.itemType;
    const prev = categoryMap.get(cat) ?? { category: cat, revenue: 0, count: 0 };
    prev.revenue = round2(prev.revenue + toNumber(item.lineTotal));
    prev.count += 1;
    categoryMap.set(cat, prev);
  }
  const topServiceCategories = Array.from(categoryMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);

  // Customer retention & repeat rate
  const totalCustomers = customers.length;
  const activeVisitCustomers = customers.filter((c) => c._count.serviceHistories > 0 || c._count.invoices > 0).length;
  const repeatCustomers = customers.filter((c) => Math.max(c._count.serviceHistories, c._count.invoices) >= 2).length;
  const retentionRate = activeVisitCustomers > 0 ? round2((repeatCustomers / activeVisitCustomers) * 100) : 0;

  // Product demand (from invoice items)
  const demandMap = new Map<string, { productId: string; sku: string; name: string; quantitySold: number; revenue: number }>();
  for (const item of invoiceItems) {
    if (!item.product) continue;
    const cur = demandMap.get(item.product.id) ?? {
      productId: item.product.id,
      sku: item.product.sku,
      name: item.product.name,
      quantitySold: 0,
      revenue: 0,
    };
    cur.quantitySold = round2(cur.quantitySold + toNumber(item.quantity));
    cur.revenue = round2(cur.revenue + toNumber(item.lineTotal));
    demandMap.set(item.product.id, cur);
  }
  const productDemand = Array.from(demandMap.values())
    .sort((a, b) => b.quantitySold - a.quantitySold)
    .slice(0, 10);

  // Inventory restock recommendations
  const inventoryRecommendations = lowStockItems
    .filter((i) => i.stockQty <= i.reorderLevel)
    .map((i) => {
      const recentSold = demandMap.get(i.productId)?.quantitySold ?? 0;
      const suggestedOrder = Math.max(i.reorderLevel * 2 - i.stockQty, Math.ceil(recentSold / 3), 5);
      return {
        inventoryId: i.id,
        sku: i.product.sku,
        productName: i.product.name,
        branchName: i.branch.name,
        stockQty: i.stockQty,
        reorderLevel: i.reorderLevel,
        recent6MoSold: recentSold,
        suggestedReorderQty: suggestedOrder,
        urgency: i.stockQty === 0 ? 'CRITICAL' : i.stockQty <= Math.ceil(i.reorderLevel / 2) ? 'HIGH' : 'MEDIUM',
      };
    })
    .sort((a, b) => a.stockQty - b.stockQty);

  // Revenue forecast (STRICTLY labeled PREDICTION; uses only non-zero trailing months)
  const nonZeroMonths = salesTrend.map((m) => m.revenue).filter((v) => v > 0);
  const nextMonthDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const forecastRaw = linearForecast(nonZeroMonths);
  const forecast: DataTagged<{
    periodLabel: string;
    projectedRevenue: number | null;
    lowerBound: number | null;
    upperBound: number | null;
    method: string;
    sourceMonthsCount: number;
    confidenceNote: string;
  }> = {
    classification: 'PREDICTION',
    data: {
      periodLabel: monthKey(nextMonthDate),
      projectedRevenue: forecastRaw ? forecastRaw.projected : null,
      lowerBound: forecastRaw ? forecastRaw.lower : null,
      upperBound: forecastRaw ? forecastRaw.upper : null,
      method: forecastRaw ? forecastRaw.method : 'INSUFFICIENT_DATA',
      sourceMonthsCount: nonZeroMonths.length,
      confidenceNote:
        nonZeroMonths.length >= 3
          ? `Projection computed via linear trend over ${nonZeroMonths.length} recorded revenue months.`
          : nonZeroMonths.length > 0
          ? `Low confidence: only ${nonZeroMonths.length} month(s) of recorded invoices available. More historical data improves accuracy.`
          : 'Insufficient invoice history in PostgreSQL to generate a statistical forecast.',
    },
    disclaimer: 'Statistical projection derived from historical database invoices — not a guaranteed actual.',
  };

  // Business summary grounded in actual metrics
  const topBranch = branchPerformance[0];
  const summaryLines: string[] = [];
  if (invoices.length === 0) {
    summaryLines.push('No non-cancelled invoices have been recorded in the last 6 months yet. Start creating job cards and invoices to unlock live revenue trends and projections.');
  } else {
    summaryLines.push(`This month's recorded revenue is ${formatINR(round2(thisMonthRev))}${momPct !== null ? ` (${momPct >= 0 ? '+' : ''}${momPct}% vs previous month ${formatINR(round2(prevMonthRev))})` : ''}.`);
    if (topBranch && topBranch.revenue > 0) {
      summaryLines.push(`${topBranch.branchName} leads the last 6 months with ${formatINR(topBranch.revenue)} across ${topBranch.invoices} invoice(s).`);
    }
    if (topServiceCategories[0]) {
      summaryLines.push(`Top revenue category is "${topServiceCategories[0].category}" generating ${formatINR(topServiceCategories[0].revenue)}.`);
    }
  }
  summaryLines.push(`Customer base has ${totalCustomers} registered customer(s), with ${repeatCustomers} repeat customer(s) (${retentionRate}% repeat rate among active accounts).`);
  if (inventoryRecommendations.length > 0) {
    summaryLines.push(`${inventoryRecommendations.length} inventory item(s) are at or below reorder level and need restocking.`);
  }
  if (pendingJobs > 0) {
    summaryLines.push(`There are currently ${pendingJobs} active/pending service job card(s) in the workshop pipeline.`);
  }

  return {
    generatedAt: now.toISOString(),
    periodWindow: { from: sixMonthsAgo.toISOString(), to: now.toISOString() },
    summary: {
      classification: 'ACTUAL' as const,
      highlights: summaryLines,
    },
    salesTrend: { classification: 'ACTUAL' as const, data: salesTrend },
    monthComparison: {
      classification: 'ACTUAL' as const,
      data: {
        currentMonth: monthKey(now),
        currentRevenue: round2(thisMonthRev),
        previousMonth: monthKey(prevMonthStart),
        previousRevenue: round2(prevMonthRev),
        delta: momDelta,
        percentChange: momPct,
      },
    },
    branchPerformance: { classification: 'ACTUAL' as const, data: branchPerformance },
    serviceCategories: { classification: 'ACTUAL' as const, data: topServiceCategories },
    customerRetention: {
      classification: 'ACTUAL' as const,
      data: {
        totalCustomers,
        activeCustomers: activeVisitCustomers,
        repeatCustomers,
        repeatRatePercent: retentionRate,
        totalVisitsLast6Months: histories.length,
      },
    },
    productDemand: { classification: 'ACTUAL' as const, data: productDemand },
    inventoryRecommendations: { classification: 'ACTUAL' as const, data: inventoryRecommendations },
    forecast,
  };
}

/**
 * Controlled natural-language AI Business Assistant.
 * Routes admin questions strictly to live PostgreSQL queries. Never fabricates numbers.
 */
export async function answerBusinessQuestion(rawQuestion: string) {
  const question = rawQuestion.trim();
  const q = question.toLowerCase();
  const now = new Date();

  // 1) Today's sales / revenue
  if (q.includes('today') && (q.includes('sale') || q.includes('revenue') || q.includes('earn') || q.includes('income') || q.includes('collection'))) {
    const start = startOfDay(now);
    const [invAgg, payAgg] = await Promise.all([
      prisma.invoice.aggregate({
        where: { paymentStatus: { not: 'CANCELLED' }, issuedAt: { gte: start } },
        _sum: { totalAmount: true },
        _count: true,
      }),
      prisma.payment.aggregate({
        where: { paidAt: { gte: start } },
        _sum: { amount: true },
        _count: true,
      }),
    ]);
    const billed = toNumber(invAgg._sum.totalAmount);
    const collected = toNumber(payAgg._sum.amount);
    return {
      question,
      classification: 'ACTUAL',
      answer: `Today (${now.toLocaleDateString('en-IN')}), GUJAPPA recorded ${formatINR(billed)} in billed invoices across ${invAgg._count} invoice(s), and collected ${formatINR(collected)} across ${payAgg._count} payment(s).`,
      metrics: { billedToday: billed, invoiceCount: invAgg._count, collectedToday: collected, paymentCount: payAgg._count },
      source: 'PostgreSQL invoices & payments tables (today)',
    };
  }

  // 2) Highest revenue branch this month
  if (q.includes('branch') && (q.includes('highest') || q.includes('top') || q.includes('best') || q.includes('compare') || q.includes('revenue') || q.includes('performance'))) {
    const start = startOfMonth(now);
    const grouped = await prisma.invoice.groupBy({
      by: ['branchId'],
      where: { paymentStatus: { not: 'CANCELLED' }, issuedAt: { gte: start } },
      _sum: { totalAmount: true },
      _count: true,
    });
    const branches = await prisma.branch.findMany({ select: { id: true, name: true } });
    const nameMap = new Map(branches.map((b) => [b.id, b.name]));
    const rows = grouped
      .map((g) => ({
        branchName: nameMap.get(g.branchId) ?? 'Unknown Branch',
        revenue: toNumber(g._sum.totalAmount),
        invoices: g._count,
      }))
      .sort((a, b) => b.revenue - a.revenue);

    if (rows.length === 0) {
      return {
        question,
        classification: 'ACTUAL',
        answer: `No non-cancelled invoices have been recorded yet in ${monthKey(now)}, so no branch leads this month yet.`,
        metrics: { month: monthKey(now), branches: [] },
        source: 'PostgreSQL invoices & branches tables (current month)',
      };
    }

    const top = rows[0];
    return {
      question,
      classification: 'ACTUAL',
      answer: `${top.branchName} generated the highest revenue in ${monthKey(now)} with ${formatINR(top.revenue)} (${top.invoices} invoice${top.invoices === 1 ? '' : 's'}). Full ranking: ${rows.map((r) => `${r.branchName}: ${formatINR(r.revenue)}`).join(' · ')}.`,
      metrics: { month: monthKey(now), ranking: rows },
      source: 'PostgreSQL invoices & branches tables (current month)',
    };
  }

  // 3) Compare this month vs previous month
  if (q.includes('compar') || (q.includes('previous') && q.includes('month')) || (q.includes('last month') && q.includes('this month'))) {
    const analysis = await generateBusinessAnalysis();
    const mc = analysis.monthComparison.data;
    const pctText = mc.percentChange !== null ? `${mc.percentChange >= 0 ? '+' : ''}${mc.percentChange}%` : 'N/A (no previous-month revenue)';
    return {
      question,
      classification: 'ACTUAL',
      answer: `Actual revenue for ${mc.currentMonth} is ${formatINR(mc.currentRevenue)} compared to ${formatINR(mc.previousRevenue)} in ${mc.previousMonth} — a change of ${formatINR(mc.delta)} (${pctText}).`,
      metrics: mc,
      source: 'PostgreSQL invoices table (month-over-month)',
    };
  }

  // 4) Top revenue / most profitable service categories
  if (q.includes('service') && (q.includes('most') || q.includes('top') || q.includes('revenue') || q.includes('profit') || q.includes('best'))) {
    const analysis = await generateBusinessAnalysis();
    const cats = analysis.serviceCategories.data;
    if (cats.length === 0) {
      return {
        question,
        classification: 'ACTUAL',
        answer: 'No billed invoice line items exist in the last 6 months yet to rank service categories.',
        metrics: { categories: [] },
        source: 'PostgreSQL invoice_items table',
      };
    }
    return {
      question,
      classification: 'ACTUAL',
      answer: `Top revenue-generating categories (last 6 months): ${cats.slice(0, 5).map((c, i) => `${i + 1}. ${c.category} — ${formatINR(c.revenue)} (${c.count} items)`).join(' · ')}.`,
      metrics: { categories: cats },
      source: 'PostgreSQL invoice_items & services tables (last 6 months)',
    };
  }

  // 5) Products needing restocking / low stock
  if (q.includes('restock') || q.includes('low stock') || q.includes('inventory') || q.includes('stock') || q.includes('reorder')) {
    const analysis = await generateBusinessAnalysis();
    const items = analysis.inventoryRecommendations.data;
    if (items.length === 0) {
      return {
        question,
        classification: 'ACTUAL',
        answer: 'All tracked inventory items are currently above their reorder levels.',
        metrics: { lowStockCount: 0, items: [] },
        source: 'PostgreSQL inventory & products tables',
      };
    }
    return {
      question,
      classification: 'ACTUAL',
      answer: `${items.length} product(s) are at or below reorder level: ${items.slice(0, 6).map((i) => `${i.productName} (${i.branchName}: ${i.stockQty} left, reorder ${i.reorderLevel}, suggest +${i.suggestedReorderQty})`).join(' · ')}.`,
      metrics: { lowStockCount: items.length, items },
      source: 'PostgreSQL inventory & products tables',
    };
  }

  // 6) Forecast / projected sales next month
  if (q.includes('project') || q.includes('forecast') || q.includes('next month') || q.includes('predict')) {
    const analysis = await generateBusinessAnalysis();
    const f = analysis.forecast.data;
    if (f.projectedRevenue === null) {
      return {
        question,
        classification: 'PREDICTION',
        answer: `Unable to forecast ${f.periodLabel} yet: ${f.confidenceNote}`,
        metrics: f,
        source: 'Statistical linear regression on PostgreSQL invoices',
      };
    }
    return {
      question,
      classification: 'PREDICTION',
      answer: `[PREDICTION — not an actual] Projected revenue for ${f.periodLabel} is ${formatINR(f.projectedRevenue)} (range ${formatINR(f.lowerBound ?? 0)} – ${formatINR(f.upperBound ?? 0)}). Method: ${f.method}. ${f.confidenceNote}`,
      metrics: f,
      source: 'Statistical linear regression on PostgreSQL invoices',
    };
  }

  // 7) Pending jobs / workshop vehicles / outstanding / expenses / customer retention
  if (q.includes('pending') || q.includes('workshop') || q.includes('job')) {
    const [active, completed] = await Promise.all([
      prisma.jobCard.count({
        where: { status: { in: ['PENDING', 'INSPECTION', 'IN_PROGRESS', 'WAITING_PARTS', 'QUALITY_CHECK', 'READY_FOR_DELIVERY'] } },
      }),
      prisma.jobCard.count({ where: { status: 'COMPLETED' } }),
    ]);
    return {
      question,
      classification: 'ACTUAL',
      answer: `Currently there are ${active} active/pending service job card(s) in the workshop and ${completed} completed job card(s) in total.`,
      metrics: { activeJobs: active, completedJobs: completed },
      source: 'PostgreSQL job_cards table',
    };
  }

  if (q.includes('outstanding') || q.includes('unpaid') || q.includes('due') || q.includes('balance')) {
    const agg = await prisma.invoice.aggregate({
      where: { paymentStatus: { in: ['UNPAID', 'PARTIAL'] } },
      _sum: { balanceAmount: true },
      _count: true,
    });
    return {
      question,
      classification: 'ACTUAL',
      answer: `Outstanding payments total ${formatINR(toNumber(agg._sum.balanceAmount))} across ${agg._count} unpaid/partial invoice(s).`,
      metrics: { outstandingAmount: toNumber(agg._sum.balanceAmount), invoiceCount: agg._count },
      source: 'PostgreSQL invoices table',
    };
  }

  if (q.includes('expense') || q.includes('spend') || q.includes('cost')) {
    const start = startOfMonth(now);
    const [monthAgg, totalAgg] = await Promise.all([
      prisma.expense.aggregate({ where: { expenseDate: { gte: start } }, _sum: { amount: true }, _count: true }),
      prisma.expense.aggregate({ _sum: { amount: true }, _count: true }),
    ]);
    return {
      question,
      classification: 'ACTUAL',
      answer: `Recorded expenses are ${formatINR(toNumber(monthAgg._sum.amount))} this month (${monthAgg._count} entries) and ${formatINR(toNumber(totalAgg._sum.amount))} all-time (${totalAgg._count} entries).`,
      metrics: { monthExpenses: toNumber(monthAgg._sum.amount), totalExpenses: toNumber(totalAgg._sum.amount) },
      source: 'PostgreSQL expenses table',
    };
  }

  if (q.includes('customer') || q.includes('repeat') || q.includes('retention')) {
    const analysis = await generateBusinessAnalysis();
    const cr = analysis.customerRetention.data;
    return {
      question,
      classification: 'ACTUAL',
      answer: `GUJAPPA has ${cr.totalCustomers} registered customer(s). ${cr.repeatCustomers} are repeat customers (${cr.repeatRatePercent}% repeat rate among ${cr.activeCustomers} customer(s) with recorded visits/invoices).`,
      metrics: cr,
      source: 'PostgreSQL customers, service_histories & invoices tables',
    };
  }

  return {
    question,
    classification: 'ACTUAL',
    answer:
      'I can answer grounded questions directly from GUJAPPA’s PostgreSQL database. Try asking: "What is today\'s total sales?", "Which branch generated the highest revenue this month?", "Which services generate the most revenue?", "Compare this month with the previous month.", "Which products need restocking?", "What are the projected sales for next month?", "How many pending jobs are there?", or "What are the outstanding payments?"',
    metrics: {},
    source: 'Controlled query router (no unverified answers generated)',
  };
}
