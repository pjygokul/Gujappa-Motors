import { Router } from 'express';
import { prisma } from '../config/prisma';
import { requireCustomer } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { forbidden, notFound } from '../utils/errors';
import { routeParam, toNumber } from '../utils/normalize';
import {
  streamInvoicePdf,
  streamServiceRecordPdf,
  streamVehicleHistoryPdf,
} from '../services/pdf.service';

const router = Router();

// All customer portal routes strictly require a verified customer session
router.use(requireCustomer);

async function assertVehicleOwnership(customerId: string, vehicleId: string) {
  const link = await prisma.vehicleOwnership.findFirst({
    where: { customerId, vehicleId },
    include: { vehicle: true },
  });
  if (!link) {
    throw forbidden('You do not have permission to access this vehicle.', 'VEHICLE_ACCESS_DENIED');
  }
  return link.vehicle;
}

router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const customerId = req.auth!.sub;

    const [customer, ownerships, totalVisits, recentHistories, recentInvoices] = await Promise.all([
      prisma.customer.findUnique({
        where: { id: customerId },
        select: {
          id: true,
          customerCode: true,
          fullName: true,
          mobile: true,
          email: true,
          address: true,
          city: true,
          state: true,
        },
      }),
      prisma.vehicleOwnership.findMany({
        where: { customerId, isCurrent: true },
        include: { vehicle: true },
        orderBy: { startDate: 'desc' },
      }),
      prisma.serviceHistory.count({ where: { customerId } }),
      prisma.serviceHistory.findMany({
        where: { customerId },
        include: {
          vehicle: { select: { id: true, registrationNumber: true, manufacturer: true, model: true } },
          branch: { select: { id: true, name: true } },
          advisor: { select: { fullName: true, designation: true } },
        },
        orderBy: { serviceDate: 'desc' },
        take: 5,
      }),
      prisma.invoice.findMany({
        where: { customerId, paymentStatus: { not: 'CANCELLED' } },
        include: {
          vehicle: { select: { id: true, registrationNumber: true, manufacturer: true, model: true } },
          branch: { select: { id: true, name: true } },
        },
        orderBy: { issuedAt: 'desc' },
        take: 5,
      }),
    ]);

    if (!customer) throw notFound('Customer not found');

    res.json({
      success: true,
      data: {
        profile: customer,
        vehicles: ownerships.map((o) => o.vehicle),
        totalVehicles: ownerships.length,
        totalServiceVisits: totalVisits,
        recentServiceHistory: recentHistories,
        recentInvoices: recentInvoices.map((inv) => ({
          ...inv,
          totalAmount: toNumber(inv.totalAmount),
          paidAmount: toNumber(inv.paidAmount),
          balanceAmount: toNumber(inv.balanceAmount),
        })),
      },
    });
  })
);

router.get(
  '/vehicles',
  asyncHandler(async (req, res) => {
    const customerId = req.auth!.sub;
    const ownerships = await prisma.vehicleOwnership.findMany({
      where: { customerId },
      include: {
        vehicle: {
          include: {
            _count: { select: { serviceHistories: true, invoices: true } },
          },
        },
      },
      orderBy: [{ isCurrent: 'desc' }, { startDate: 'desc' }],
    });

    res.json({
      success: true,
      data: ownerships.map((o) => ({
        ...o.vehicle,
        isCurrentOwner: o.isCurrent,
        ownershipStart: o.startDate,
        ownershipEnd: o.endDate,
      })),
    });
  })
);

router.get(
  '/vehicles/:vehicleId/history',
  asyncHandler(async (req, res) => {
    const customerId = req.auth!.sub;
    const vehicle = await assertVehicleOwnership(customerId, routeParam(req.params.vehicleId));

    const histories = await prisma.serviceHistory.findMany({
      where: { vehicleId: vehicle.id, customerId },
      include: {
        branch: { select: { id: true, name: true, address: true, phone: true } },
        advisor: { select: { fullName: true, designation: true } },
        invoice: { select: { id: true, invoiceNumber: true, paymentStatus: true, totalAmount: true } },
      },
      orderBy: { serviceDate: 'desc' },
    });

    res.json({
      success: true,
      data: {
        vehicle,
        history: histories.map((h) => ({
          ...h,
          labourCharges: toNumber(h.labourCharges),
          partsCharges: toNumber(h.partsCharges),
          invoiceAmount: toNumber(h.invoiceAmount),
        })),
      },
    });
  })
);

router.get(
  '/vehicles/:vehicleId/history/pdf',
  asyncHandler(async (req, res) => {
    const customerId = req.auth!.sub;
    const vehicle = await assertVehicleOwnership(customerId, routeParam(req.params.vehicleId));
    const customer = await prisma.customer.findUniqueOrThrow({
      where: { id: customerId },
      select: { fullName: true, mobile: true },
    });

    const histories = await prisma.serviceHistory.findMany({
      where: { vehicleId: vehicle.id, customerId },
      include: {
        branch: { select: { name: true, address: true, phone: true } },
        customer: { select: { fullName: true, mobile: true } },
        vehicle: {
          select: {
            registrationNumber: true,
            manufacturer: true,
            model: true,
            variant: true,
            fuelType: true,
          },
        },
        advisor: { select: { fullName: true, designation: true } },
      },
      orderBy: { serviceDate: 'desc' },
    });

    streamVehicleHistoryPdf(res, vehicle, customer, histories);
  })
);

router.get(
  '/service-records/:id/pdf',
  asyncHandler(async (req, res) => {
    const customerId = req.auth!.sub;
    const rec = await prisma.serviceHistory.findUnique({
      where: { id: routeParam(req.params.id) },
      include: {
        branch: { select: { name: true, address: true, phone: true } },
        customer: { select: { fullName: true, mobile: true } },
        vehicle: {
          select: {
            registrationNumber: true,
            manufacturer: true,
            model: true,
            variant: true,
            fuelType: true,
          },
        },
        advisor: { select: { fullName: true, designation: true } },
      },
    });
    if (!rec) throw notFound('Service record not found');
    if (rec.customerId !== customerId) {
      throw forbidden('You can only download service records linked to your account.');
    }
    streamServiceRecordPdf(res, rec);
  })
);

router.get(
  '/invoices',
  asyncHandler(async (req, res) => {
    const customerId = req.auth!.sub;
    const invoices = await prisma.invoice.findMany({
      where: { customerId, paymentStatus: { not: 'CANCELLED' } },
      include: {
        branch: { select: { id: true, name: true } },
        vehicle: { select: { id: true, registrationNumber: true, manufacturer: true, model: true } },
        items: true,
        payments: true,
      },
      orderBy: { issuedAt: 'desc' },
    });

    res.json({
      success: true,
      data: invoices.map((inv) => ({
        ...inv,
        subtotal: toNumber(inv.subtotal),
        discountAmount: toNumber(inv.discountAmount),
        taxAmount: toNumber(inv.taxAmount),
        totalAmount: toNumber(inv.totalAmount),
        paidAmount: toNumber(inv.paidAmount),
        balanceAmount: toNumber(inv.balanceAmount),
      })),
    });
  })
);

router.get(
  '/invoices/:id/pdf',
  asyncHandler(async (req, res) => {
    const customerId = req.auth!.sub;
    const invoice = await prisma.invoice.findUnique({
      where: { id: routeParam(req.params.id) },
      include: {
        branch: true,
        customer: true,
        vehicle: true,
        items: true,
        payments: { orderBy: { paidAt: 'asc' } },
      },
    });
    if (!invoice) throw notFound('Invoice not found');
    if (invoice.customerId !== customerId) {
      throw forbidden('You can only download invoices linked to your account.');
    }
    streamInvoicePdf(res, invoice);
  })
);

export default router;
