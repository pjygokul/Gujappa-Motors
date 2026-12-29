import { Router } from 'express';
import { z } from 'zod';
import {
  ExpenseCategory,
  FuelType,
  InvoicePaymentStatus,
  JobCardStatus,
  JobItemType,
  PaymentMethod,
  Prisma,
  StockMovementType,
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { requireAdmin, requirePermission } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { validateBody } from '../middleware/validate';
import { badRequest, conflict, forbidden, notFound } from '../utils/errors';
import {
  generateCode,
  monthKey,
  normalizeMobile,
  normalizeRegNumber,
  round2,
  routeParam,
  sanitizeCsvCell,
  startOfDay,
  startOfMonth,
  startOfYear,
  toNumber,
} from '../utils/normalize';
import { hashPassword } from '../utils/crypto';
import { logAudit } from '../services/audit.service';
import { streamInvoicePdf } from '../services/pdf.service';
import {
  answerBusinessQuestion,
  generateBusinessAnalysis,
} from '../services/ai-analytics.service';

const router = Router();
router.use(requireAdmin);

/**
 * Management Admin (SUPER_ADMIN) has global access (`undefined`).
 * Branch Admins (BRANCH_MANAGER / branch-linked staff) are strictly scoped to their assigned branch.
 */
function getBranchScope(req: import('express').Request): string | undefined {
  if (!req.auth || req.auth.role === 'SUPER_ADMIN') return undefined;
  return req.auth.branchId || undefined;
}

function assertBranchAccess(req: import('express').Request, targetBranchId: string) {
  const scope = getBranchScope(req);
  if (scope && targetBranchId !== scope) {
    throw forbidden('You can only access records belonging to your assigned branch.', 'BRANCH_ACCESS_DENIED');
  }
}

// ============================================================
// DASHBOARD KPIS & CHARTS
// ============================================================

router.get(
  '/dashboard',
  requirePermission('dashboard.read'),
  asyncHandler(async (req, res) => {
    const scopeBranchId = getBranchScope(req);
    const brFilter = scopeBranchId ? { branchId: scopeBranchId } : {};

    const now = new Date();
    const todayStart = startOfDay(now);
    const monthStart = startOfMonth(now);
    const yearStart = startOfYear(now);
    const fourteenDaysAgo = new Date(todayStart.getTime() - 13 * 86400000);
    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const [
      totalCustomers,
      totalVehicles,
      allSalesAgg,
      todaySalesAgg,
      monthSalesAgg,
      yearSalesAgg,
      outstandingAgg,
      totalExpensesAgg,
      pendingJobs,
      completedJobs,
      inWorkshopJobs,
      recentInvoices,
      recentExpenses,
      branches,
      customerGrowthRows,
      invoiceItems,
      lowStockCount,
    ] = await Promise.all([
      prisma.customer.count({ where: { isActive: true } }),
      prisma.vehicle.count({ where: { isActive: true } }),
      prisma.invoice.aggregate({ where: { ...brFilter, paymentStatus: { not: 'CANCELLED' } }, _sum: { totalAmount: true }, _count: true }),
      prisma.invoice.aggregate({ where: { ...brFilter, paymentStatus: { not: 'CANCELLED' }, issuedAt: { gte: todayStart } }, _sum: { totalAmount: true } }),
      prisma.invoice.aggregate({ where: { ...brFilter, paymentStatus: { not: 'CANCELLED' }, issuedAt: { gte: monthStart } }, _sum: { totalAmount: true } }),
      prisma.invoice.aggregate({ where: { ...brFilter, paymentStatus: { not: 'CANCELLED' }, issuedAt: { gte: yearStart } }, _sum: { totalAmount: true } }),
      prisma.invoice.aggregate({ where: { ...brFilter, paymentStatus: { in: ['UNPAID', 'PARTIAL'] } }, _sum: { balanceAmount: true } }),
      prisma.expense.aggregate({ where: brFilter, _sum: { amount: true } }),
      prisma.jobCard.count({ where: { ...brFilter, status: { in: ['PENDING', 'INSPECTION', 'WAITING_PARTS'] } } }),
      prisma.jobCard.count({ where: { ...brFilter, status: 'COMPLETED' } }),
      prisma.jobCard.count({ where: { ...brFilter, status: { in: ['INSPECTION', 'IN_PROGRESS', 'WAITING_PARTS', 'QUALITY_CHECK', 'READY_FOR_DELIVERY'] } } }),
      prisma.invoice.findMany({
        where: { ...brFilter, paymentStatus: { not: 'CANCELLED' }, issuedAt: { gte: twelveMonthsAgo } },
        select: { issuedAt: true, totalAmount: true, branchId: true },
      }),
      prisma.expense.findMany({
        where: { ...brFilter, expenseDate: { gte: twelveMonthsAgo } },
        select: { expenseDate: true, amount: true },
      }),
      prisma.branch.findMany({ where: scopeBranchId ? { id: scopeBranchId } : {}, select: { id: true, name: true, code: true } }),
      prisma.customer.findMany({
        where: { createdAt: { gte: twelveMonthsAgo } },
        select: { createdAt: true },
      }),
      prisma.invoiceItem.findMany({
        where: { invoice: { ...brFilter, paymentStatus: { not: 'CANCELLED' }, issuedAt: { gte: twelveMonthsAgo } } },
        include: { service: { select: { category: true } }, product: { select: { category: true } } },
      }),
      prisma.inventory.findMany({ where: brFilter, select: { stockQty: true, reorderLevel: true } }).then((rows) =>
        rows.filter((r) => r.stockQty <= r.reorderLevel).length
      ),
    ]);

    // 1) Daily sales (last 14 days)
    const dailyMap = new Map<string, number>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(todayStart.getTime() - i * 86400000);
      dailyMap.set(d.toISOString().slice(0, 10), 0);
    }
    for (const inv of recentInvoices) {
      if (inv.issuedAt >= fourteenDaysAgo) {
        const key = inv.issuedAt.toISOString().slice(0, 10);
        if (dailyMap.has(key)) dailyMap.set(key, round2((dailyMap.get(key) ?? 0) + toNumber(inv.totalAmount)));
      }
    }
    const dailySales = Array.from(dailyMap.entries()).map(([date, sales]) => ({
      label: date.slice(5),
      date,
      sales,
    }));

    // 2) Monthly sales vs expenses + annual + customer growth (last 12 months)
    const months: string[] = [];
    for (let i = 11; i >= 0; i--) {
      months.push(monthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)));
    }
    const mSales = new Map(months.map((m) => [m, 0]));
    const mExp = new Map(months.map((m) => [m, 0]));
    const mCust = new Map(months.map((m) => [m, 0]));
    const annualMap = new Map<number, number>();
    const branchMap = new Map(branches.map((b) => [b.id, { name: b.name.replace(' — Pudukkottai', ''), revenue: 0 }]));

    for (const inv of recentInvoices) {
      const mk = monthKey(inv.issuedAt);
      const amt = toNumber(inv.totalAmount);
      if (mSales.has(mk)) mSales.set(mk, round2((mSales.get(mk) ?? 0) + amt));
      const yr = inv.issuedAt.getFullYear();
      annualMap.set(yr, round2((annualMap.get(yr) ?? 0) + amt));
      const br = branchMap.get(inv.branchId);
      if (br) br.revenue = round2(br.revenue + amt);
    }
    for (const exp of recentExpenses) {
      const mk = monthKey(exp.expenseDate);
      if (mExp.has(mk)) mExp.set(mk, round2((mExp.get(mk) ?? 0) + toNumber(exp.amount)));
    }
    for (const c of customerGrowthRows) {
      const mk = monthKey(c.createdAt);
      if (mCust.has(mk)) mCust.set(mk, (mCust.get(mk) ?? 0) + 1);
    }

    const monthlySalesVsExpenses = months.map((period) => ({
      period,
      sales: mSales.get(period) ?? 0,
      expenses: mExp.get(period) ?? 0,
    }));

    const customerGrowth = months.map((period) => ({
      period,
      newCustomers: mCust.get(period) ?? 0,
    }));

    const annualRevenue = Array.from(annualMap.entries())
      .sort(([a], [b]) => a - b)
      .map(([year, revenue]) => ({ year: String(year), revenue }));

    const branchRevenue = Array.from(branchMap.values());

    // 3) Service category performance
    const catMap = new Map<string, number>();
    for (const item of invoiceItems) {
      const cat = item.service?.category ?? item.product?.category ?? item.itemType;
      catMap.set(cat, round2((catMap.get(cat) ?? 0) + toNumber(item.lineTotal)));
    }
    const serviceCategoryPerformance = Array.from(catMap.entries())
      .map(([category, revenue]) => ({ category, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);

    res.json({
      success: true,
      data: {
        kpis: {
          totalCustomers,
          totalVehicles,
          totalSales: toNumber(allSalesAgg._sum.totalAmount),
          totalInvoices: allSalesAgg._count,
          todayRevenue: toNumber(todaySalesAgg._sum.totalAmount),
          monthlyRevenue: toNumber(monthSalesAgg._sum.totalAmount),
          yearlyRevenue: toNumber(yearSalesAgg._sum.totalAmount),
          pendingServiceJobs: pendingJobs,
          completedServiceJobs: completedJobs,
          vehiclesInWorkshop: inWorkshopJobs,
          outstandingPayments: toNumber(outstandingAgg._sum.balanceAmount),
          totalExpenses: toNumber(totalExpensesAgg._sum.amount),
          lowStockAlerts: lowStockCount,
        },
        charts: {
          dailySales,
          monthlySales: monthlySalesVsExpenses.map((m) => ({ period: m.period, sales: m.sales })),
          annualRevenue,
          branchRevenue,
          serviceCategoryPerformance,
          customerGrowth,
          salesVsExpenses: monthlySalesVsExpenses,
        },
      },
    });
  })
);

// ============================================================
// CUSTOMERS
// ============================================================

const customerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(10).max(16),
  altMobile: z.string().trim().max(16).optional().nullable(),
  email: z.string().trim().email().optional().nullable().or(z.literal('')),
  address: z.string().trim().max(300).optional().nullable(),
  city: z.string().trim().max(80).optional().nullable(),
  state: z.string().trim().max(80).optional().nullable(),
  gstNumber: z.string().trim().max(25).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
  isActive: z.boolean().optional(),
});

router.get(
  '/customers',
  requirePermission('customers.read'),
  asyncHandler(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where: Prisma.CustomerWhereInput = search
      ? {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' } },
            { mobile: { contains: search } },
            { customerCode: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const customers = await prisma.customer.findMany({
      where,
      include: {
        _count: { select: { ownerships: true, jobCards: true, invoices: true, serviceHistories: true } },
        ownerships: {
          where: { isCurrent: true },
          include: { vehicle: { select: { id: true, registrationNumber: true, manufacturer: true, model: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    res.json({ success: true, data: customers });
  })
);

router.get(
  '/customers/:id',
  requirePermission('customers.read'),
  asyncHandler(async (req, res) => {
    const customer = await prisma.customer.findUnique({
      where: { id: routeParam(req.params.id) },
      include: {
        ownerships: { include: { vehicle: true }, orderBy: { startDate: 'desc' } },
        jobCards: { include: { branch: true, vehicle: true }, orderBy: { createdAt: 'desc' }, take: 30 },
        invoices: { include: { branch: true, vehicle: true }, orderBy: { issuedAt: 'desc' }, take: 30 },
        serviceHistories: { include: { branch: true, vehicle: true }, orderBy: { serviceDate: 'desc' }, take: 30 },
      },
    });
    if (!customer) throw notFound('Customer not found');
    res.json({ success: true, data: customer });
  })
);

router.post(
  '/customers',
  requirePermission('customers.write'),
  validateBody(customerSchema),
  asyncHandler(async (req, res) => {
    const data = req.body as z.infer<typeof customerSchema>;
    const normalized = normalizeMobile(data.mobile);
    const customer = await prisma.customer.create({
      data: {
        customerCode: generateCode('CUST'),
        fullName: data.fullName,
        mobile: normalized,
        altMobile: data.altMobile ? normalizeMobile(data.altMobile) : null,
        email: data.email || null,
        address: data.address || null,
        city: data.city || 'Pudukkottai',
        state: data.state || 'Tamil Nadu',
        gstNumber: data.gstNumber || null,
        notes: data.notes || null,
      },
    });
    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'CUSTOMER_CREATE',
      entityType: 'Customer',
      entityId: customer.id,
      metadata: { mobile: normalized, fullName: customer.fullName },
      ipAddress: req.ip,
    });
    res.status(201).json({ success: true, data: customer });
  })
);

router.put(
  '/customers/:id',
  requirePermission('customers.write'),
  validateBody(customerSchema.partial()),
  asyncHandler(async (req, res) => {
    const data = req.body as Partial<z.infer<typeof customerSchema>>;
    const updated = await prisma.customer.update({
      where: { id: routeParam(req.params.id) },
      data: {
        ...(data.fullName !== undefined ? { fullName: data.fullName } : {}),
        ...(data.mobile !== undefined ? { mobile: normalizeMobile(data.mobile) } : {}),
        ...(data.altMobile !== undefined ? { altMobile: data.altMobile ? normalizeMobile(data.altMobile) : null } : {}),
        ...(data.email !== undefined ? { email: data.email || null } : {}),
        ...(data.address !== undefined ? { address: data.address || null } : {}),
        ...(data.city !== undefined ? { city: data.city || null } : {}),
        ...(data.state !== undefined ? { state: data.state || null } : {}),
        ...(data.gstNumber !== undefined ? { gstNumber: data.gstNumber || null } : {}),
        ...(data.notes !== undefined ? { notes: data.notes || null } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });
    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'CUSTOMER_UPDATE',
      entityType: 'Customer',
      entityId: updated.id,
      ipAddress: req.ip,
    });
    res.json({ success: true, data: updated });
  })
);

// ============================================================
// VEHICLES & OWNERSHIP HISTORY
// ============================================================

const vehicleSchema = z.object({
  registrationNumber: z.string().trim().min(4).max(20),
  manufacturer: z.string().trim().min(2).max(80),
  model: z.string().trim().min(1).max(80),
  variant: z.string().trim().max(80).optional().nullable(),
  fuelType: z.nativeEnum(FuelType).default('PETROL'),
  manufactureYear: z.coerce.number().int().min(1960).max(2035).optional().nullable(),
  color: z.string().trim().max(40).optional().nullable(),
  vin: z.string().trim().max(40).optional().nullable(),
  engineNumber: z.string().trim().max(40).optional().nullable(),
  currentOdometer: z.coerce.number().int().min(0).default(0),
  notes: z.string().trim().max(1000).optional().nullable(),
  isActive: z.boolean().optional(),
  customerId: z.string().optional().nullable(),
});

router.get(
  '/vehicles',
  requirePermission('vehicles.read'),
  asyncHandler(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where: Prisma.VehicleWhereInput = search
      ? {
          OR: [
            { registrationNumber: { contains: normalizeRegNumber(search), mode: 'insensitive' } },
            { manufacturer: { contains: search, mode: 'insensitive' } },
            { model: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const vehicles = await prisma.vehicle.findMany({
      where,
      include: {
        ownerships: {
          include: { customer: { select: { id: true, fullName: true, mobile: true } } },
          orderBy: [{ isCurrent: 'desc' }, { startDate: 'desc' }],
        },
        _count: { select: { serviceHistories: true, jobCards: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    res.json({ success: true, data: vehicles });
  })
);

router.post(
  '/vehicles',
  requirePermission('vehicles.write'),
  validateBody(vehicleSchema),
  asyncHandler(async (req, res) => {
    const data = req.body as z.infer<typeof vehicleSchema>;
    const regNo = normalizeRegNumber(data.registrationNumber);

    const vehicle = await prisma.$transaction(async (tx) => {
      const created = await tx.vehicle.create({
        data: {
          registrationNumber: regNo,
          manufacturer: data.manufacturer,
          model: data.model,
          variant: data.variant || null,
          fuelType: data.fuelType,
          manufactureYear: data.manufactureYear ?? null,
          color: data.color || null,
          vin: data.vin || null,
          engineNumber: data.engineNumber || null,
          currentOdometer: data.currentOdometer ?? 0,
          notes: data.notes || null,
        },
      });
      if (data.customerId) {
        await tx.vehicleOwnership.create({
          data: { vehicleId: created.id, customerId: data.customerId, isCurrent: true },
        });
      }
      return created;
    });

    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'VEHICLE_CREATE',
      entityType: 'Vehicle',
      entityId: vehicle.id,
      metadata: { registrationNumber: regNo },
      ipAddress: req.ip,
    });
    res.status(201).json({ success: true, data: vehicle });
  })
);

router.put(
  '/vehicles/:id',
  requirePermission('vehicles.write'),
  validateBody(vehicleSchema.partial()),
  asyncHandler(async (req, res) => {
    const data = req.body as Partial<z.infer<typeof vehicleSchema>>;
    const vehicleId = routeParam(req.params.id);
    const updated = await prisma.vehicle.update({
      where: { id: vehicleId },
      data: {
        ...(data.registrationNumber !== undefined ? { registrationNumber: normalizeRegNumber(data.registrationNumber) } : {}),
        ...(data.manufacturer !== undefined ? { manufacturer: data.manufacturer } : {}),
        ...(data.model !== undefined ? { model: data.model } : {}),
        ...(data.variant !== undefined ? { variant: data.variant || null } : {}),
        ...(data.fuelType !== undefined ? { fuelType: data.fuelType } : {}),
        ...(data.manufactureYear !== undefined ? { manufactureYear: data.manufactureYear ?? null } : {}),
        ...(data.color !== undefined ? { color: data.color || null } : {}),
        ...(data.vin !== undefined ? { vin: data.vin?.trim() ? data.vin.trim().toUpperCase() : null } : {}),
        ...(data.engineNumber !== undefined ? { engineNumber: data.engineNumber?.trim() ? data.engineNumber.trim().toUpperCase() : null } : {}),
        ...(data.currentOdometer !== undefined ? { currentOdometer: data.currentOdometer } : {}),
        ...(data.notes !== undefined ? { notes: data.notes || null } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });
    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'VEHICLE_UPDATE',
      entityType: 'Vehicle',
      entityId: updated.id,
      metadata: { registrationNumber: updated.registrationNumber, fields: Object.keys(data) },
      ipAddress: req.ip,
    });
    res.json({ success: true, data: updated });
  })
);

const transferSchema = z.object({
  newCustomerId: z.string().min(1),
  notes: z.string().max(300).optional(),
});

router.post(
  '/vehicles/:id/transfer',
  requirePermission('vehicles.write'),
  validateBody(transferSchema),
  asyncHandler(async (req, res) => {
    const { newCustomerId, notes } = req.body as z.infer<typeof transferSchema>;
    const vehicleId = routeParam(req.params.id);
    const customer = await prisma.customer.findUnique({ where: { id: newCustomerId } });
    if (!customer) throw notFound('Target customer not found');

    const ownership = await prisma.$transaction(async (tx) => {
      await tx.vehicleOwnership.updateMany({
        where: { vehicleId, isCurrent: true },
        data: { isCurrent: false, endDate: new Date() },
      });
      return tx.vehicleOwnership.create({
        data: { vehicleId, customerId: newCustomerId, isCurrent: true, notes: notes ?? 'Ownership transfer' },
      });
    });

    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'VEHICLE_TRANSFER',
      entityType: 'Vehicle',
      entityId: vehicleId,
      metadata: { newCustomerId },
      ipAddress: req.ip,
    });
    res.json({ success: true, data: ownership });
  })
);

// ============================================================
// BRANCHES, VERTICALS & SERVICES
// ============================================================

router.get(
  '/branches',
  requirePermission('branches.read'),
  asyncHandler(async (req, res) => {
    const scopeBranchId = getBranchScope(req);
    const branches = await prisma.branch.findMany({
      where: scopeBranchId ? { id: scopeBranchId } : {},
      include: {
        vertical: true,
        _count: { select: { employees: true, jobCards: true, invoices: true } },
      },
      orderBy: { vertical: { sortOrder: 'asc' } },
    });
    res.json({ success: true, data: branches });
  })
);

const branchUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  address: z.string().trim().min(3).max(250).optional(),
  phone: z.string().trim().max(25).optional().nullable(),
  secondaryPhone: z.string().trim().max(25).optional().nullable(),
  email: z.string().trim().max(120).optional().nullable(),
  gstNumber: z.string().trim().max(25).optional().nullable(),
  hoursMonSat: z.string().trim().max(60).optional().nullable(),
  hoursSunday: z.string().trim().max(60).optional().nullable(),
  isActive: z.boolean().optional(),
});

router.put(
  '/branches/:id',
  requirePermission('branches.write'),
  validateBody(branchUpdateSchema),
  asyncHandler(async (req, res) => {
    assertBranchAccess(req, routeParam(req.params.id));
    const updated = await prisma.branch.update({
      where: { id: routeParam(req.params.id) },
      data: req.body as z.infer<typeof branchUpdateSchema>,
    });
    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'BRANCH_UPDATE',
      entityType: 'Branch',
      entityId: updated.id,
      metadata: { fields: Object.keys(req.body ?? {}) },
      ipAddress: req.ip,
    });
    res.json({ success: true, data: updated });
  })
);

router.get(
  '/services-catalog',
  requirePermission('services.read'),
  asyncHandler(async (_req, res) => {
    const services = await prisma.service.findMany({
      include: { vertical: true },
      orderBy: [{ vertical: { sortOrder: 'asc' } }, { category: 'asc' }],
    });
    res.json({
      success: true,
      data: services.map((s) => ({
        ...s,
        basePrice: toNumber(s.basePrice),
        gstRate: toNumber(s.gstRate),
      })),
    });
  })
);

// ============================================================
// EMPLOYEES & ROLES
// ============================================================

router.get(
  '/roles',
  requirePermission('employees.read'),
  asyncHandler(async (_req, res) => {
    const roles = await prisma.role.findMany({
      include: { permissions: { include: { permission: true } } },
      orderBy: { name: 'asc' },
    });
    res.json({ success: true, data: roles });
  })
);

const employeeSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(10).max(16),
  email: z.string().trim().email().optional().nullable().or(z.literal('')),
  designation: z.string().trim().min(2).max(100),
  specialization: z.string().trim().max(120).optional().nullable(),
  branchId: z.string().min(1),
  roleId: z.string().min(1),
  salary: z.coerce.number().min(0).optional().nullable(),
  isActive: z.boolean().optional(),
  createLogin: z.boolean().optional(),
  username: z.string().trim().min(3).max(60).optional(),
  password: z.string().min(8).max(128).optional(),
});

router.get(
  '/employees',
  requirePermission('employees.read'),
  asyncHandler(async (req, res) => {
    const scopeBranchId = getBranchScope(req);
    const employees = await prisma.employee.findMany({
      where: scopeBranchId ? { branchId: scopeBranchId } : {},
      include: {
        branch: { select: { id: true, name: true, code: true } },
        role: { select: { id: true, name: true, displayName: true } },
        user: { select: { id: true, username: true, isActive: true, lastLoginAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({
      success: true,
      data: employees.map((e) => ({ ...e, salary: e.salary ? toNumber(e.salary) : null })),
    });
  })
);

router.post(
  '/employees',
  requirePermission('employees.write'),
  validateBody(employeeSchema),
  asyncHandler(async (req, res) => {
    const data = req.body as z.infer<typeof employeeSchema>;
    const normalized = normalizeMobile(data.mobile);

    const emp = await prisma.$transaction(async (tx) => {
      const created = await tx.employee.create({
        data: {
          employeeCode: generateCode('EMP'),
          fullName: data.fullName,
          mobile: normalized,
          email: data.email || null,
          designation: data.designation,
          specialization: data.specialization || null,
          branchId: data.branchId,
          roleId: data.roleId,
          salary: data.salary ?? null,
          joinedAt: new Date(),
        },
      });
      if (data.createLogin) {
        if (!data.username || !data.password) {
          throw badRequest('Username and password (min 8 chars) are required to create staff login.');
        }
        const passwordHash = await hashPassword(data.password);
        await tx.user.create({
          data: {
            username: data.username,
            email: data.email || null,
            fullName: data.fullName,
            passwordHash,
            roleId: data.roleId,
            employeeId: created.id,
          },
        });
      }
      return created;
    });

    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'EMPLOYEE_CREATE',
      entityType: 'Employee',
      entityId: emp.id,
      ipAddress: req.ip,
    });
    res.status(201).json({ success: true, data: emp });
  })
);

router.put(
  '/employees/:id',
  requirePermission('employees.write'),
  validateBody(employeeSchema.partial()),
  asyncHandler(async (req, res) => {
    const data = req.body as Partial<z.infer<typeof employeeSchema>>;
    const updated = await prisma.employee.update({
      where: { id: routeParam(req.params.id) },
      data: {
        ...(data.fullName !== undefined ? { fullName: data.fullName } : {}),
        ...(data.mobile !== undefined ? { mobile: normalizeMobile(data.mobile) } : {}),
        ...(data.email !== undefined ? { email: data.email || null } : {}),
        ...(data.designation !== undefined ? { designation: data.designation } : {}),
        ...(data.specialization !== undefined ? { specialization: data.specialization || null } : {}),
        ...(data.branchId !== undefined ? { branchId: data.branchId } : {}),
        ...(data.roleId !== undefined ? { roleId: data.roleId } : {}),
        ...(data.salary !== undefined ? { salary: data.salary ?? null } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });
    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'EMPLOYEE_UPDATE',
      entityType: 'Employee',
      entityId: updated.id,
      metadata: { fields: Object.keys(data) },
      ipAddress: req.ip,
    });
    res.json({ success: true, data: updated });
  })
);

// ============================================================
// SERVICE MANAGEMENT (JOB CARDS & AUTO SERVICE HISTORY)
// ============================================================

const jobItemSchema = z.object({
  itemType: z.nativeEnum(JobItemType),
  serviceId: z.string().optional().nullable(),
  productId: z.string().optional().nullable(),
  description: z.string().trim().min(1).max(200),
  quantity: z.coerce.number().positive(),
  unitPrice: z.coerce.number().min(0),
  gstRate: z.coerce.number().min(0).max(28).default(18),
});

const jobCardSchema = z.object({
  customerId: z.string().min(1),
  vehicleId: z.string().min(1),
  branchId: z.string().min(1),
  advisorId: z.string().optional().nullable(),
  technicianId: z.string().optional().nullable(),
  serviceType: z.string().trim().min(2).max(120),
  status: z.nativeEnum(JobCardStatus).optional(),
  odometerIn: z.coerce.number().int().min(0).default(0),
  complaints: z.string().trim().min(2).max(2000),
  inspectionNotes: z.string().trim().max(2000).optional().nullable(),
  repairsPerformed: z.string().trim().max(2000).optional().nullable(),
  isInsuranceClaim: z.boolean().optional(),
  insuranceProvider: z.string().trim().max(120).optional().nullable(),
  claimNumber: z.string().trim().max(80).optional().nullable(),
  promisedAt: z.string().optional().nullable(),
  items: z.array(jobItemSchema).optional(),
});

router.get(
  '/job-cards',
  requirePermission('services.read'),
  asyncHandler(async (req, res) => {
    const scopeBranchId = getBranchScope(req);
    const status = typeof req.query.status === 'string' && req.query.status !== 'ALL'
      ? (req.query.status as JobCardStatus)
      : undefined;
    const reqBranchId = typeof req.query.branchId === 'string' && req.query.branchId ? req.query.branchId : undefined;
    const branchId = scopeBranchId ?? reqBranchId;

    const jobs = await prisma.jobCard.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(branchId ? { branchId } : {}),
      },
      include: {
        customer: { select: { id: true, fullName: true, mobile: true } },
        vehicle: { select: { id: true, registrationNumber: true, manufacturer: true, model: true } },
        branch: { select: { id: true, name: true, code: true } },
        advisor: { select: { id: true, fullName: true } },
        technician: { select: { id: true, fullName: true } },
        items: true,
        invoice: { select: { id: true, invoiceNumber: true, paymentStatus: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    res.json({
      success: true,
      data: jobs.map((j) => ({
        ...j,
        estimatedAmount: toNumber(j.estimatedAmount),
        items: j.items.map((it) => ({
          ...it,
          quantity: toNumber(it.quantity),
          unitPrice: toNumber(it.unitPrice),
          lineTotal: toNumber(it.lineTotal),
        })),
      })),
    });
  })
);

router.post(
  '/job-cards',
  requirePermission('services.write'),
  validateBody(jobCardSchema),
  asyncHandler(async (req, res) => {
    const data = req.body as z.infer<typeof jobCardSchema>;
    const effectiveBranchId = getBranchScope(req) ?? data.branchId;
    const items = data.items ?? [];
    const estimated = round2(items.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0));

    const job = await prisma.$transaction(async (tx) => {
      const created = await tx.jobCard.create({
        data: {
          jobNumber: generateCode('JC'),
          customerId: data.customerId,
          vehicleId: data.vehicleId,
          branchId: effectiveBranchId,
          advisorId: data.advisorId || null,
          technicianId: data.technicianId || null,
          serviceType: data.serviceType,
          status: data.status ?? 'PENDING',
          odometerIn: data.odometerIn,
          complaints: data.complaints,
          inspectionNotes: data.inspectionNotes || null,
          repairsPerformed: data.repairsPerformed || null,
          estimatedAmount: estimated,
          isInsuranceClaim: data.isInsuranceClaim ?? false,
          insuranceProvider: data.insuranceProvider || null,
          claimNumber: data.claimNumber || null,
          promisedAt: data.promisedAt ? new Date(data.promisedAt) : null,
          items: {
            create: items.map((it) => ({
              itemType: it.itemType,
              serviceId: it.serviceId || null,
              productId: it.productId || null,
              description: it.description,
              quantity: it.quantity,
              unitPrice: it.unitPrice,
              gstRate: it.gstRate,
              lineTotal: round2(it.quantity * it.unitPrice),
            })),
          },
        },
        include: { items: true, customer: true, vehicle: true, branch: true },
      });

      // Keep latest odometer synced on Vehicle
      if (data.odometerIn > 0) {
        const v = await tx.vehicle.findUnique({ where: { id: data.vehicleId }, select: { currentOdometer: true } });
        if (v && data.odometerIn > v.currentOdometer) {
          await tx.vehicle.update({
            where: { id: data.vehicleId },
            data: { currentOdometer: data.odometerIn },
          });
        }
      }
      return created;
    });

    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'JOBCARD_CREATE',
      entityType: 'JobCard',
      entityId: job.id,
      metadata: { jobNumber: job.jobNumber },
      ipAddress: req.ip,
    });
    res.status(201).json({ success: true, data: job });
  })
);

router.put(
  '/job-cards/:id',
  requirePermission('services.write'),
  validateBody(jobCardSchema.partial()),
  asyncHandler(async (req, res) => {
    const data = req.body as Partial<z.infer<typeof jobCardSchema>>;
    const existing = await prisma.jobCard.findUnique({
      where: { id: routeParam(req.params.id) },
      include: { items: true, invoice: true },
    });
    if (!existing) throw notFound('Job card not found');
    assertBranchAccess(req, existing.branchId);

    const result = await prisma.$transaction(async (tx) => {
      if (data.items) {
        await tx.jobCardItem.deleteMany({ where: { jobCardId: existing.id } });
        await tx.jobCardItem.createMany({
          data: data.items.map((it) => ({
            jobCardId: existing.id,
            itemType: it.itemType,
            serviceId: it.serviceId || null,
            productId: it.productId || null,
            description: it.description,
            quantity: it.quantity,
            unitPrice: it.unitPrice,
            gstRate: it.gstRate,
            lineTotal: round2(it.quantity * it.unitPrice),
          })),
        });
      }

      const nextItems = await tx.jobCardItem.findMany({ where: { jobCardId: existing.id } });
      const estimated = round2(nextItems.reduce((s, i) => s + toNumber(i.lineTotal), 0));
      const becomingCompleted = data.status === 'COMPLETED' && existing.status !== 'COMPLETED';

      const jc = await tx.jobCard.update({
        where: { id: existing.id },
        data: {
          ...(data.branchId !== undefined ? { branchId: data.branchId } : {}),
          ...(data.advisorId !== undefined ? { advisorId: data.advisorId || null } : {}),
          ...(data.technicianId !== undefined ? { technicianId: data.technicianId || null } : {}),
          ...(data.serviceType !== undefined ? { serviceType: data.serviceType } : {}),
          ...(data.status !== undefined ? { status: data.status } : {}),
          ...(data.odometerIn !== undefined ? { odometerIn: data.odometerIn } : {}),
          ...(data.complaints !== undefined ? { complaints: data.complaints } : {}),
          ...(data.inspectionNotes !== undefined ? { inspectionNotes: data.inspectionNotes || null } : {}),
          ...(data.repairsPerformed !== undefined ? { repairsPerformed: data.repairsPerformed || null } : {}),
          ...(data.isInsuranceClaim !== undefined ? { isInsuranceClaim: data.isInsuranceClaim } : {}),
          ...(data.insuranceProvider !== undefined ? { insuranceProvider: data.insuranceProvider || null } : {}),
          ...(data.claimNumber !== undefined ? { claimNumber: data.claimNumber || null } : {}),
          estimatedAmount: estimated,
          ...(becomingCompleted ? { completedAt: new Date() } : {}),
        },
        include: { items: true },
      });

      let generatedInvoice: { id: string; invoiceNumber: string; totalAmount: number; paymentStatus: string } | null = null;

      // Automatically create an UNPAID invoice in Sales & Billing AND write immutable ServiceHistory when job completes!
      if (becomingCompleted) {
        let linkedInvoiceId = existing.invoice?.id ?? null;
        let linkedInvoiceTotal = existing.invoice ? toNumber(existing.invoice.totalAmount) : estimated;

        if (!existing.invoice) {
          const billableItems =
            nextItems.length > 0
              ? nextItems.map((it) => {
                  const qty = toNumber(it.quantity);
                  const rate = toNumber(it.unitPrice);
                  const gstRate = toNumber(it.gstRate);
                  const gross = round2(qty * rate);
                  const tax = round2((gross * gstRate) / 100);
                  return {
                    itemType: it.itemType,
                    serviceId: it.serviceId,
                    productId: it.productId,
                    description: it.description,
                    quantity: qty,
                    unitPrice: rate,
                    discount: 0,
                    gstRate,
                    taxAmount: tax,
                    lineTotal: round2(gross + tax),
                    gross,
                  };
                })
              : [
                  {
                    itemType: 'SERVICE' as JobItemType,
                    serviceId: null,
                    productId: null,
                    description: jc.serviceType,
                    quantity: 1,
                    unitPrice: 0,
                    discount: 0,
                    gstRate: 18,
                    taxAmount: 0,
                    lineTotal: 0,
                    gross: 0,
                  },
                ];

          const subtotal = round2(billableItems.reduce((s, i) => s + i.gross, 0));
          const taxAmount = round2(billableItems.reduce((s, i) => s + i.taxAmount, 0));
          const cgstAmount = round2(taxAmount / 2);
          const sgstAmount = round2(taxAmount - cgstAmount);
          const totalAmount = round2(subtotal + taxAmount);

          const autoInv = await tx.invoice.create({
            data: {
              invoiceNumber: generateCode('GJ-GST'),
              isGst: true,
              customerId: jc.customerId,
              vehicleId: jc.vehicleId,
              branchId: jc.branchId,
              jobCardId: jc.id,
              subtotal,
              discountAmount: 0,
              taxableAmount: subtotal,
              cgstAmount,
              sgstAmount,
              igstAmount: 0,
              taxAmount,
              totalAmount,
              paidAmount: 0,
              balanceAmount: totalAmount,
              paymentStatus: 'UNPAID',
              notes: `Auto-generated from completed Job Card ${jc.jobNumber} (${jc.serviceType}). Mark as Paid once payment is received.`,
              items: {
                create: billableItems.map((bi) => ({
                  itemType: bi.itemType,
                  serviceId: bi.serviceId,
                  productId: bi.productId,
                  description: bi.description,
                  quantity: bi.quantity,
                  unitPrice: bi.unitPrice,
                  discount: bi.discount,
                  gstRate: bi.gstRate,
                  taxAmount: bi.taxAmount,
                  lineTotal: bi.lineTotal,
                })),
              },
            },
          });

          // Deduct stock for any inventory products consumed on this job card
          for (const bi of billableItems) {
            if (bi.productId) {
              const invRow = await tx.inventory.findUnique({
                where: { productId_branchId: { productId: bi.productId, branchId: jc.branchId } },
              });
              if (invRow) {
                await tx.inventory.update({
                  where: { id: invRow.id },
                  data: { stockQty: Math.max(0, invRow.stockQty - Math.round(bi.quantity)) },
                });
                await tx.stockMovement.create({
                  data: {
                    productId: bi.productId,
                    branchId: jc.branchId,
                    type: 'JOB_ISSUE',
                    quantity: -Math.round(bi.quantity),
                    reference: autoInv.invoiceNumber,
                    createdById: req.auth!.sub,
                  },
                });
              }
            }
          }

          linkedInvoiceId = autoInv.id;
          linkedInvoiceTotal = totalAmount;
          generatedInvoice = {
            id: autoInv.id,
            invoiceNumber: autoInv.invoiceNumber,
            totalAmount,
            paymentStatus: autoInv.paymentStatus,
          };
        }

        const parts = nextItems
          .filter((i) => i.itemType === 'PART' || i.itemType === 'ACCESSORY' || i.itemType === 'CONSUMABLE')
          .map((i) => ({ name: i.description, quantity: toNumber(i.quantity), unitPrice: toNumber(i.unitPrice) }));
        const partsCharges = round2(parts.reduce((s, p) => s + p.quantity * p.unitPrice, 0));
        const labourCharges = round2(
          nextItems
            .filter((i) => i.itemType === 'LABOUR' || i.itemType === 'SERVICE')
            .reduce((s, i) => s + toNumber(i.lineTotal), 0)
        );
        await tx.serviceHistory.upsert({
          where: { jobCardId: jc.id },
          update: {
            odometerReading: jc.odometerIn,
            serviceType: jc.serviceType,
            complaints: jc.complaints,
            inspectionNotes: jc.inspectionNotes,
            repairsPerformed: jc.repairsPerformed,
            partsReplaced: parts,
            labourCharges,
            partsCharges,
            invoiceId: linkedInvoiceId,
            invoiceAmount: linkedInvoiceTotal,
          },
          create: {
            vehicleId: jc.vehicleId,
            customerId: jc.customerId,
            branchId: jc.branchId,
            jobCardId: jc.id,
            invoiceId: linkedInvoiceId,
            advisorId: jc.advisorId,
            serviceDate: new Date(),
            odometerReading: jc.odometerIn,
            serviceType: jc.serviceType,
            complaints: jc.complaints,
            inspectionNotes: jc.inspectionNotes,
            repairsPerformed: jc.repairsPerformed,
            partsReplaced: parts,
            labourCharges,
            partsCharges,
            invoiceAmount: linkedInvoiceTotal,
          },
        });
      }
      return { jc, generatedInvoice };
    });

    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'JOBCARD_UPDATE',
      entityType: 'JobCard',
      entityId: result.jc.id,
      metadata: {
        status: result.jc.status,
        ...(result.generatedInvoice ? { autoInvoiceNumber: result.generatedInvoice.invoiceNumber } : {}),
      },
      ipAddress: req.ip,
    });
    res.json({ success: true, data: result.jc, generatedInvoice: result.generatedInvoice });
  })
);

// ============================================================
// SALES, INVOICES & PAYMENTS
// ============================================================

const invoiceItemInputSchema = z.object({
  itemType: z.nativeEnum(JobItemType).default('SERVICE'),
  serviceId: z.string().optional().nullable(),
  productId: z.string().optional().nullable(),
  description: z.string().trim().min(1).max(200),
  hsnSac: z.string().trim().max(20).optional().nullable(),
  quantity: z.coerce.number().positive(),
  unitPrice: z.coerce.number().min(0),
  discount: z.coerce.number().min(0).default(0),
  gstRate: z.coerce.number().min(0).max(28).default(18),
});

const invoiceCreateSchema = z.object({
  isGst: z.boolean().default(true),
  isInterstate: z.boolean().default(false),
  customerId: z.string().min(1),
  vehicleId: z.string().optional().nullable(),
  branchId: z.string().min(1),
  jobCardId: z.string().optional().nullable(),
  discountAmount: z.coerce.number().min(0).default(0),
  notes: z.string().trim().max(1000).optional().nullable(),
  dueAt: z.string().optional().nullable(),
  items: z.array(invoiceItemInputSchema).min(1),
  initialPayment: z
    .object({
      amount: z.coerce.number().positive(),
      method: z.nativeEnum(PaymentMethod),
      referenceNo: z.string().trim().max(100).optional(),
    })
    .optional(),
});

router.get(
  '/invoices',
  requirePermission('invoices.read'),
  asyncHandler(async (req, res) => {
    const scopeBranchId = getBranchScope(req);
    const status = typeof req.query.status === 'string' && req.query.status !== 'ALL'
      ? (req.query.status as InvoicePaymentStatus)
      : undefined;

    const invoices = await prisma.invoice.findMany({
      where: {
        ...(scopeBranchId ? { branchId: scopeBranchId } : {}),
        ...(status ? { paymentStatus: status } : {}),
      },
      include: {
        customer: { select: { id: true, fullName: true, mobile: true } },
        vehicle: { select: { id: true, registrationNumber: true, manufacturer: true, model: true } },
        branch: { select: { id: true, name: true, code: true } },
        jobCard: { select: { id: true, jobNumber: true, serviceType: true } },
        items: true,
        payments: { orderBy: { paidAt: 'desc' } },
      },
      orderBy: { issuedAt: 'desc' },
      take: 200,
    });

    res.json({
      success: true,
      data: invoices.map((inv) => ({
        ...inv,
        subtotal: toNumber(inv.subtotal),
        discountAmount: toNumber(inv.discountAmount),
        taxableAmount: toNumber(inv.taxableAmount),
        cgstAmount: toNumber(inv.cgstAmount),
        sgstAmount: toNumber(inv.sgstAmount),
        igstAmount: toNumber(inv.igstAmount),
        taxAmount: toNumber(inv.taxAmount),
        totalAmount: toNumber(inv.totalAmount),
        paidAmount: toNumber(inv.paidAmount),
        balanceAmount: toNumber(inv.balanceAmount),
        items: inv.items.map((it) => ({
          ...it,
          quantity: toNumber(it.quantity),
          unitPrice: toNumber(it.unitPrice),
          discount: toNumber(it.discount),
          gstRate: toNumber(it.gstRate),
          taxAmount: toNumber(it.taxAmount),
          lineTotal: toNumber(it.lineTotal),
        })),
        payments: inv.payments.map((p) => ({
          ...p,
          amount: toNumber(p.amount),
        })),
      })),
    });
  })
);

router.post(
  '/invoices',
  requirePermission('invoices.write'),
  validateBody(invoiceCreateSchema),
  asyncHandler(async (req, res) => {
    const data = req.body as z.infer<typeof invoiceCreateSchema>;
    const effectiveBranchId = getBranchScope(req) ?? data.branchId;

    const computedItems = data.items.map((it) => {
      const gross = round2(it.quantity * it.unitPrice);
      const net = Math.max(0, round2(gross - it.discount));
      const tax = data.isGst ? round2((net * it.gstRate) / 100) : 0;
      const lineTotal = round2(net + tax);
      return { ...it, gross, net, tax, lineTotal };
    });

    const subtotal = round2(computedItems.reduce((s, i) => s + i.gross, 0));
    const itemDiscounts = round2(computedItems.reduce((s, i) => s + i.discount, 0));
    const totalDiscount = round2(itemDiscounts + data.discountAmount);
    const taxableAmount = Math.max(0, round2(subtotal - totalDiscount));
    const taxAmount = data.isGst ? round2(computedItems.reduce((s, i) => s + i.tax, 0)) : 0;
    const cgstAmount = data.isGst && !data.isInterstate ? round2(taxAmount / 2) : 0;
    const sgstAmount = data.isGst && !data.isInterstate ? round2(taxAmount - cgstAmount) : 0;
    const igstAmount = data.isGst && data.isInterstate ? taxAmount : 0;
    const totalAmount = round2(taxableAmount + taxAmount);

    const paidInit = data.initialPayment ? Math.min(data.initialPayment.amount, totalAmount) : 0;
    const balanceAmount = Math.max(0, round2(totalAmount - paidInit));
    const paymentStatus: InvoicePaymentStatus =
      balanceAmount === 0 && totalAmount > 0 ? 'PAID' : paidInit > 0 ? 'PARTIAL' : 'UNPAID';

    const invoice = await prisma.$transaction(async (tx) => {
      const created = await tx.invoice.create({
        data: {
          invoiceNumber: generateCode(data.isGst ? 'GJ-GST' : 'GJ-INV'),
          isGst: data.isGst,
          customerId: data.customerId,
          vehicleId: data.vehicleId || null,
          branchId: effectiveBranchId,
          jobCardId: data.jobCardId || null,
          subtotal,
          discountAmount: totalDiscount,
          taxableAmount,
          cgstAmount,
          sgstAmount,
          igstAmount,
          taxAmount,
          totalAmount,
          paidAmount: paidInit,
          balanceAmount,
          paymentStatus,
          notes: data.notes || null,
          dueAt: data.dueAt ? new Date(data.dueAt) : null,
          items: {
            create: computedItems.map((ci) => ({
              itemType: ci.itemType,
              serviceId: ci.serviceId || null,
              productId: ci.productId || null,
              description: ci.description,
              hsnSac: ci.hsnSac || null,
              quantity: ci.quantity,
              unitPrice: ci.unitPrice,
              discount: ci.discount,
              gstRate: data.isGst ? ci.gstRate : 0,
              taxAmount: ci.tax,
              lineTotal: ci.lineTotal,
            })),
          },
        },
        include: { items: true, payments: true, customer: true, vehicle: true, branch: true },
      });

      if (data.initialPayment && paidInit > 0) {
        await tx.payment.create({
          data: {
            invoiceId: created.id,
            amount: paidInit,
            method: data.initialPayment.method,
            referenceNo: data.initialPayment.referenceNo || null,
            recordedById: req.auth!.sub,
          },
        });
      }

      // Deduct inventory for sold products
      for (const ci of computedItems) {
        if (ci.productId) {
          const invRow = await tx.inventory.findUnique({
            where: { productId_branchId: { productId: ci.productId, branchId: effectiveBranchId } },
          });
          if (invRow) {
            await tx.inventory.update({
              where: { id: invRow.id },
              data: { stockQty: Math.max(0, invRow.stockQty - Math.round(ci.quantity)) },
            });
            await tx.stockMovement.create({
              data: {
                productId: ci.productId,
                branchId: effectiveBranchId,
                type: 'SALE',
                quantity: -Math.round(ci.quantity),
                reference: created.invoiceNumber,
                createdById: req.auth!.sub,
              },
            });
          }
        }
      }

      // Link invoice to existing ServiceHistory if jobCardId provided
      if (data.jobCardId) {
        await tx.serviceHistory.updateMany({
          where: { jobCardId: data.jobCardId },
          data: { invoiceId: created.id, invoiceAmount: totalAmount },
        });
      }

      return created;
    });

    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'INVOICE_CREATE',
      entityType: 'Invoice',
      entityId: invoice.id,
      metadata: { invoiceNumber: invoice.invoiceNumber, totalAmount },
      ipAddress: req.ip,
    });
    res.status(201).json({ success: true, data: invoice });
  })
);

const paymentSchema = z.object({
  amount: z.coerce.number().positive(),
  method: z.nativeEnum(PaymentMethod),
  referenceNo: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(400).optional(),
});

router.post(
  '/invoices/:id/payments',
  requirePermission('invoices.write'),
  validateBody(paymentSchema),
  asyncHandler(async (req, res) => {
    const { amount, method, referenceNo, notes } = req.body as z.infer<typeof paymentSchema>;
    const invoice = await prisma.invoice.findUnique({ where: { id: routeParam(req.params.id) } });
    if (!invoice) throw notFound('Invoice not found');
    assertBranchAccess(req, invoice.branchId);
    if (invoice.paymentStatus === 'CANCELLED') throw badRequest('Cannot record payment on a cancelled invoice.');

    const nextPaid = round2(toNumber(invoice.paidAmount) + amount);
    const total = toNumber(invoice.totalAmount);
    if (nextPaid > total + 0.01) {
      throw conflict('Payment amount exceeds remaining invoice balance.');
    }
    const nextBalance = Math.max(0, round2(total - nextPaid));
    const nextStatus: InvoicePaymentStatus = nextBalance === 0 ? 'PAID' : 'PARTIAL';

    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          invoiceId: invoice.id,
          amount,
          method,
          referenceNo: referenceNo || null,
          notes: notes || null,
          recordedById: req.auth!.sub,
        },
      });
      const updatedInv = await tx.invoice.update({
        where: { id: invoice.id },
        data: { paidAmount: nextPaid, balanceAmount: nextBalance, paymentStatus: nextStatus },
      });
      return { payment, invoice: updatedInv };
    });

    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'PAYMENT_RECORDED',
      entityType: 'Invoice',
      entityId: invoice.id,
      metadata: { amount, method },
      ipAddress: req.ip,
    });
    res.status(201).json({ success: true, data: result });
  })
);

router.get(
  '/invoices/:id/pdf',
  requirePermission('invoices.read'),
  asyncHandler(async (req, res) => {
    const invoice = await prisma.invoice.findUnique({
      where: { id: routeParam(req.params.id) },
      include: { branch: true, customer: true, vehicle: true, items: true, payments: true },
    });
    if (!invoice) throw notFound('Invoice not found');
    assertBranchAccess(req, invoice.branchId);
    streamInvoicePdf(res, invoice);
  })
);

const invoiceUpdateSchema = z.object({
  notes: z.string().trim().max(1000).optional().nullable(),
  dueAt: z.string().optional().nullable(),
  paymentStatus: z.enum(['UNPAID', 'PARTIAL', 'PAID', 'CANCELLED']).optional(),
});

router.put(
  '/invoices/:id',
  requirePermission('invoices.write'),
  validateBody(invoiceUpdateSchema),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof invoiceUpdateSchema>;
    const existing = await prisma.invoice.findUnique({ where: { id: routeParam(req.params.id) } });
    if (!existing) throw notFound('Invoice not found');
    assertBranchAccess(req, existing.branchId);

    // Enforce real payment ledger: cannot manually flip to PAID without recording payment received
    if (d.paymentStatus === 'PAID' && toNumber(existing.balanceAmount) > 0) {
      throw badRequest(
        'Cannot mark invoice as PAID without recording the payment received. Use "Mark Paid / Record Payment" instead.',
        'PAYMENT_REQUIRED'
      );
    }

    const updated = await prisma.invoice.update({
      where: { id: existing.id },
      data: {
        ...(d.notes !== undefined ? { notes: d.notes || null } : {}),
        ...(d.dueAt !== undefined ? { dueAt: d.dueAt ? new Date(d.dueAt) : null } : {}),
        ...(d.paymentStatus !== undefined ? { paymentStatus: d.paymentStatus } : {}),
      },
    });
    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'INVOICE_UPDATE',
      entityType: 'Invoice',
      entityId: updated.id,
      metadata: { fields: Object.keys(d) },
      ipAddress: req.ip,
    });
    res.json({ success: true, data: updated });
  })
);

// ============================================================
// SUPPLIERS, PRODUCTS & INVENTORY
// ============================================================

const supplierSchema = z.object({
  name: z.string().trim().min(2).max(120),
  contactPerson: z.string().trim().max(100).optional().nullable(),
  mobile: z.string().trim().max(20).optional().nullable(),
  email: z.string().trim().email().optional().nullable().or(z.literal('')),
  address: z.string().trim().max(250).optional().nullable(),
  gstNumber: z.string().trim().max(25).optional().nullable(),
});

router.get(
  '/suppliers',
  requirePermission('inventory.read'),
  asyncHandler(async (_req, res) => {
    const suppliers = await prisma.supplier.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    });
    res.json({ success: true, data: suppliers });
  })
);

router.post(
  '/suppliers',
  requirePermission('inventory.write'),
  validateBody(supplierSchema),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof supplierSchema>;
    const supplier = await prisma.supplier.create({
      data: {
        name: d.name,
        contactPerson: d.contactPerson || null,
        mobile: d.mobile ? normalizeMobile(d.mobile) : null,
        email: d.email || null,
        address: d.address || null,
        gstNumber: d.gstNumber || null,
      },
    });
    res.status(201).json({ success: true, data: supplier });
  })
);

router.put(
  '/suppliers/:id',
  requirePermission('inventory.write'),
  validateBody(supplierSchema.partial()),
  asyncHandler(async (req, res) => {
    const d = req.body as Partial<z.infer<typeof supplierSchema>>;
    const updated = await prisma.supplier.update({
      where: { id: routeParam(req.params.id) },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.contactPerson !== undefined ? { contactPerson: d.contactPerson || null } : {}),
        ...(d.mobile !== undefined ? { mobile: d.mobile ? normalizeMobile(d.mobile) : null } : {}),
        ...(d.email !== undefined ? { email: d.email || null } : {}),
        ...(d.address !== undefined ? { address: d.address || null } : {}),
        ...(d.gstNumber !== undefined ? { gstNumber: d.gstNumber || null } : {}),
      },
    });
    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'SUPPLIER_UPDATE',
      entityType: 'Supplier',
      entityId: updated.id,
      ipAddress: req.ip,
    });
    res.json({ success: true, data: updated });
  })
);

const productSchema = z.object({
  sku: z.string().trim().min(2).max(40),
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80),
  brand: z.string().trim().max(80).optional().nullable(),
  hsnCode: z.string().trim().max(20).optional().nullable(),
  unit: z.string().trim().max(20).default('PCS'),
  costPrice: z.coerce.number().min(0),
  sellingPrice: z.coerce.number().min(0),
  gstRate: z.coerce.number().min(0).max(28).default(18),
  supplierId: z.string().optional().nullable(),
  description: z.string().trim().max(500).optional().nullable(),
  branchId: z.string().optional(),
  initialStock: z.coerce.number().int().min(0).optional(),
  reorderLevel: z.coerce.number().int().min(0).optional(),
});

router.get(
  '/inventory',
  requirePermission('inventory.read'),
  asyncHandler(async (req, res) => {
    const scopeBranchId = getBranchScope(req);
    const [products, stockRows] = await Promise.all([
      prisma.product.findMany({
        include: {
          supplier: { select: { id: true, name: true } },
          inventory: {
            where: scopeBranchId ? { branchId: scopeBranchId } : {},
            include: { branch: { select: { id: true, name: true, code: true } } },
          },
        },
        orderBy: { name: 'asc' },
      }),
      prisma.inventory.findMany({
        where: scopeBranchId ? { branchId: scopeBranchId } : {},
        include: {
          product: { select: { id: true, sku: true, name: true, category: true } },
          branch: { select: { id: true, name: true } },
        },
      }),
    ]);

    const lowStockAlerts = stockRows
      .filter((r) => r.stockQty <= r.reorderLevel)
      .map((r) => ({
        inventoryId: r.id,
        productId: r.productId,
        sku: r.product.sku,
        name: r.product.name,
        category: r.product.category,
        branchName: r.branch.name,
        stockQty: r.stockQty,
        reorderLevel: r.reorderLevel,
      }));

    res.json({
      success: true,
      data: {
        products: products.map((p) => ({
          ...p,
          costPrice: toNumber(p.costPrice),
          sellingPrice: toNumber(p.sellingPrice),
          gstRate: toNumber(p.gstRate),
        })),
        lowStockAlerts,
      },
    });
  })
);

router.post(
  '/products',
  requirePermission('inventory.write'),
  validateBody(productSchema),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof productSchema>;
    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          sku: d.sku.toUpperCase(),
          name: d.name,
          category: d.category,
          brand: d.brand || null,
          hsnCode: d.hsnCode || null,
          unit: d.unit,
          costPrice: d.costPrice,
          sellingPrice: d.sellingPrice,
          gstRate: d.gstRate,
          supplierId: d.supplierId || null,
          description: d.description || null,
        },
      });
      if (d.branchId) {
        const qty = d.initialStock ?? 0;
        await tx.inventory.create({
          data: {
            productId: created.id,
            branchId: d.branchId,
            stockQty: qty,
            reorderLevel: d.reorderLevel ?? 5,
            lastRestockedAt: qty > 0 ? new Date() : null,
          },
        });
        if (qty > 0) {
          await tx.stockMovement.create({
            data: {
              productId: created.id,
              branchId: d.branchId,
              type: 'PURCHASE',
              quantity: qty,
              unitCost: d.costPrice,
              reference: 'INITIAL_STOCK',
              createdById: req.auth!.sub,
            },
          });
        }
      }
      return created;
    });
    res.status(201).json({ success: true, data: product });
  })
);

const productUpdateSchema = productSchema.partial().extend({
  isActive: z.boolean().optional(),
});

router.put(
  '/products/:id',
  requirePermission('inventory.write'),
  validateBody(productUpdateSchema),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof productUpdateSchema>;
    const updated = await prisma.product.update({
      where: { id: routeParam(req.params.id) },
      data: {
        ...(d.sku !== undefined ? { sku: d.sku.toUpperCase() } : {}),
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.brand !== undefined ? { brand: d.brand || null } : {}),
        ...(d.hsnCode !== undefined ? { hsnCode: d.hsnCode || null } : {}),
        ...(d.unit !== undefined ? { unit: d.unit } : {}),
        ...(d.costPrice !== undefined ? { costPrice: d.costPrice } : {}),
        ...(d.sellingPrice !== undefined ? { sellingPrice: d.sellingPrice } : {}),
        ...(d.gstRate !== undefined ? { gstRate: d.gstRate } : {}),
        ...(d.supplierId !== undefined ? { supplierId: d.supplierId || null } : {}),
        ...(d.description !== undefined ? { description: d.description || null } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
      },
    });
    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'PRODUCT_UPDATE',
      entityType: 'Product',
      entityId: updated.id,
      ipAddress: req.ip,
    });
    res.json({ success: true, data: updated });
  })
);

const stockAdjustSchema = z.object({
  productId: z.string().min(1),
  branchId: z.string().min(1),
  type: z.nativeEnum(StockMovementType),
  quantity: z.coerce.number().int().refine((n) => n !== 0, 'Quantity must be non-zero'),
  unitCost: z.coerce.number().min(0).optional(),
  reference: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(300).optional(),
  reorderLevel: z.coerce.number().int().min(0).optional(),
});

router.post(
  '/inventory/movements',
  requirePermission('inventory.write'),
  validateBody(stockAdjustSchema),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof stockAdjustSchema>;
    const delta =
      d.type === 'SALE' || d.type === 'JOB_ISSUE' ? -Math.abs(d.quantity) : d.quantity;

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.inventory.findUnique({
        where: { productId_branchId: { productId: d.productId, branchId: d.branchId } },
      });
      const currentQty = existing?.stockQty ?? 0;
      const nextQty = Math.max(0, currentQty + delta);

      const inv = await tx.inventory.upsert({
        where: { productId_branchId: { productId: d.productId, branchId: d.branchId } },
        update: {
          stockQty: nextQty,
          ...(d.reorderLevel !== undefined ? { reorderLevel: d.reorderLevel } : {}),
          ...(delta > 0 ? { lastRestockedAt: new Date() } : {}),
        },
        create: {
          productId: d.productId,
          branchId: d.branchId,
          stockQty: nextQty,
          reorderLevel: d.reorderLevel ?? 5,
          lastRestockedAt: delta > 0 ? new Date() : null,
        },
      });
      await tx.stockMovement.create({
        data: {
          productId: d.productId,
          branchId: d.branchId,
          type: d.type,
          quantity: delta,
          unitCost: d.unitCost ?? null,
          reference: d.reference || null,
          notes: d.notes || null,
          createdById: req.auth!.sub,
        },
      });
      return inv;
    });
    res.status(201).json({ success: true, data: updated });
  })
);

// ============================================================
// EXPENSES
// ============================================================

const expenseSchema = z.object({
  branchId: z.string().min(1),
  category: z.nativeEnum(ExpenseCategory),
  title: z.string().trim().min(2).max(160),
  vendor: z.string().trim().max(120).optional().nullable(),
  amount: z.coerce.number().positive(),
  expenseDate: z.string().optional(),
  referenceNo: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().max(500).optional().nullable(),
});

router.get(
  '/expenses',
  requirePermission('expenses.read'),
  asyncHandler(async (req, res) => {
    const scopeBranchId = getBranchScope(req);
    const expenses = await prisma.expense.findMany({
      where: scopeBranchId ? { branchId: scopeBranchId } : {},
      include: { branch: { select: { id: true, name: true } } },
      orderBy: { expenseDate: 'desc' },
      take: 200,
    });
    res.json({
      success: true,
      data: expenses.map((e) => ({ ...e, amount: toNumber(e.amount) })),
    });
  })
);

router.post(
  '/expenses',
  requirePermission('expenses.write'),
  validateBody(expenseSchema),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof expenseSchema>;
    const effectiveBranchId = getBranchScope(req) ?? d.branchId;
    const expense = await prisma.expense.create({
      data: {
        branchId: effectiveBranchId,
        category: d.category,
        title: d.title,
        vendor: d.vendor || null,
        amount: d.amount,
        expenseDate: d.expenseDate ? new Date(d.expenseDate) : new Date(),
        referenceNo: d.referenceNo || null,
        description: d.description || null,
        recordedById: req.auth!.sub,
      },
    });
    res.status(201).json({ success: true, data: { ...expense, amount: toNumber(expense.amount) } });
  })
);

// ============================================================
// REPORTS & CSV EXPORT
// ============================================================

router.get(
  '/reports/:type',
  requirePermission('reports.read'),
  asyncHandler(async (req, res) => {
    const scopeBranchId = getBranchScope(req);
    const type = req.params.type;
    const format = req.query.format === 'csv' ? 'csv' : 'json';
    const from = typeof req.query.from === 'string' && req.query.from ? new Date(req.query.from) : undefined;
    const to = typeof req.query.to === 'string' && req.query.to ? new Date(req.query.to) : undefined;

    let headers: string[] = [];
    let rows: Array<Array<string | number>> = [];

    if (type === 'sales' || type === 'revenue') {
      const invoices = await prisma.invoice.findMany({
        where: {
          ...(scopeBranchId ? { branchId: scopeBranchId } : {}),
          paymentStatus: { not: 'CANCELLED' },
          ...(from || to ? { issuedAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : {}),
        },
        include: { customer: true, branch: true, vehicle: true },
        orderBy: { issuedAt: 'desc' },
      });
      headers = ['Invoice #', 'Date', 'Branch', 'Customer', 'Vehicle', 'GST', 'Subtotal', 'Tax', 'Total', 'Paid', 'Balance', 'Status'];
      rows = invoices.map((i) => [
        i.invoiceNumber,
        i.issuedAt.toISOString().slice(0, 10),
        i.branch.name,
        i.customer.fullName,
        i.vehicle?.registrationNumber ?? '',
        i.isGst ? 'YES' : 'NO',
        toNumber(i.subtotal),
        toNumber(i.taxAmount),
        toNumber(i.totalAmount),
        toNumber(i.paidAmount),
        toNumber(i.balanceAmount),
        i.paymentStatus,
      ]);
    } else if (type === 'expenses') {
      const expenses = await prisma.expense.findMany({
        where: {
          ...(scopeBranchId ? { branchId: scopeBranchId } : {}),
          ...(from || to ? { expenseDate: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : {}),
        },
        include: { branch: true },
        orderBy: { expenseDate: 'desc' },
      });
      headers = ['Date', 'Branch', 'Category', 'Title', 'Vendor', 'Amount', 'Reference'];
      rows = expenses.map((e) => [
        e.expenseDate.toISOString().slice(0, 10),
        e.branch.name,
        e.category,
        e.title,
        e.vendor ?? '',
        toNumber(e.amount),
        e.referenceNo ?? '',
      ]);
    } else if (type === 'customers') {
      const customers = await prisma.customer.findMany({
        include: { _count: { select: { ownerships: true, serviceHistories: true, invoices: true } } },
        orderBy: { createdAt: 'desc' },
      });
      headers = ['Code', 'Name', 'Mobile', 'Email', 'City', 'Vehicles', 'Service Visits', 'Invoices'];
      rows = customers.map((c) => [
        c.customerCode,
        c.fullName,
        c.mobile,
        c.email ?? '',
        c.city ?? '',
        c._count.ownerships,
        c._count.serviceHistories,
        c._count.invoices,
      ]);
    } else if (type === 'services') {
      const jobs = await prisma.jobCard.findMany({
        where: scopeBranchId ? { branchId: scopeBranchId } : {},
        include: { branch: true, customer: true, vehicle: true, technician: true },
        orderBy: { createdAt: 'desc' },
      });
      headers = ['Job #', 'Date', 'Branch', 'Customer', 'Vehicle', 'Service Type', 'Technician', 'Status', 'Estimate'];
      rows = jobs.map((j) => [
        j.jobNumber,
        j.createdAt.toISOString().slice(0, 10),
        j.branch.name,
        j.customer.fullName,
        j.vehicle.registrationNumber,
        j.serviceType,
        j.technician?.fullName ?? '',
        j.status,
        toNumber(j.estimatedAmount),
      ]);
    } else if (type === 'inventory') {
      const items = await prisma.inventory.findMany({
        where: scopeBranchId ? { branchId: scopeBranchId } : {},
        include: { product: { include: { supplier: true } }, branch: true },
        orderBy: { stockQty: 'asc' },
      });
      headers = ['SKU', 'Product', 'Category', 'Branch', 'Stock Qty', 'Reorder Level', 'Cost', 'Selling Price', 'Supplier'];
      rows = items.map((i) => [
        i.product.sku,
        i.product.name,
        i.product.category,
        i.branch.name,
        i.stockQty,
        i.reorderLevel,
        toNumber(i.product.costPrice),
        toNumber(i.product.sellingPrice),
        i.product.supplier?.name ?? '',
      ]);
    } else {
      throw badRequest('Invalid report type. Use: sales, revenue, expenses, customers, services, inventory');
    }

    if (format === 'csv') {
      const csv = [headers.map(sanitizeCsvCell).join(','), ...rows.map((r) => r.map(sanitizeCsvCell).join(','))].join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="gujappa-${type}-report.csv"`);
      res.send(csv);
      return;
    }

    res.json({ success: true, data: { type, headers, rows, totalRows: rows.length } });
  })
);

// ============================================================
// AI BUSINESS ANALYSIS & ASSISTANT
// ============================================================

router.get(
  '/ai/analysis',
  requirePermission('ai.read'),
  asyncHandler(async (req, res) => {
    const scopeBranchId = getBranchScope(req);
    const reqBranchId = typeof req.query.branchId === 'string' && req.query.branchId && req.query.branchId !== 'ALL'
      ? req.query.branchId
      : undefined;
    // Branch Admins are ALWAYS locked to their own branch; Master Admin can view ALL or filter to one branch
    const effectiveBranchId = scopeBranchId ?? reqBranchId;
    const report = await generateBusinessAnalysis(effectiveBranchId);
    res.json({ success: true, data: report });
  })
);

const aiAskSchema = z.object({
  question: z.string().trim().min(2).max(500),
  branchId: z.string().optional().nullable(),
});

router.post(
  '/ai/ask',
  requirePermission('ai.read'),
  validateBody(aiAskSchema),
  asyncHandler(async (req, res) => {
    const { question, branchId } = req.body as z.infer<typeof aiAskSchema>;
    const scopeBranchId = getBranchScope(req);
    const effectiveBranchId = scopeBranchId ?? (branchId && branchId !== 'ALL' ? branchId : undefined);
    const answer = await answerBusinessQuestion(question, effectiveBranchId);
    res.json({ success: true, data: answer });
  })
);

// ============================================================
// SETTINGS & AUDIT LOGS
// ============================================================

router.get(
  '/settings',
  requirePermission('settings.manage'),
  asyncHandler(async (_req, res) => {
    const settings = await prisma.setting.findMany({ orderBy: { key: 'asc' } });
    res.json({ success: true, data: settings });
  })
);

const settingUpdateSchema = z.object({
  settings: z.array(z.object({ key: z.string().min(1).max(80), value: z.string().max(500) })),
});

router.put(
  '/settings',
  requirePermission('settings.manage'),
  validateBody(settingUpdateSchema),
  asyncHandler(async (req, res) => {
    const { settings } = req.body as z.infer<typeof settingUpdateSchema>;
    for (const s of settings) {
      await prisma.setting.upsert({
        where: { key: s.key },
        update: { value: s.value },
        create: { key: s.key, value: s.value },
      });
    }
    await logAudit({
      actorType: 'ADMIN',
      actorId: req.auth!.sub,
      userId: req.auth!.sub,
      action: 'SETTINGS_UPDATE',
      entityType: 'Setting',
      metadata: { keys: settings.map((s) => s.key) },
      ipAddress: req.ip,
    });
    res.json({ success: true, message: 'Settings saved.' });
  })
);

router.get(
  '/audit-logs',
  requirePermission('settings.manage'),
  asyncHandler(async (_req, res) => {
    const logs = await prisma.auditLog.findMany({
      include: { user: { select: { username: true, fullName: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json({ success: true, data: logs });
  })
);

export default router;
