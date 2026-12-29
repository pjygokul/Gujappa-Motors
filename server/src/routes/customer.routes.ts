import { Router } from 'express';
import { Prisma } from '@prisma/client';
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

/**
 * Resolves a customer's ownership relationship(s) with a vehicle and builds
 * the exact ServiceHistory filter:
 * - Current owner: sees COMPLETE vehicle service history (including previous owners' visits).
 * - Previous owner: sees ONLY service history recorded during their ownership period.
 */
async function getOwnershipScope(customerId: string, vehicleId: string) {
  const links = await prisma.vehicleOwnership.findMany({
    where: { customerId, vehicleId },
    include: { vehicle: true },
    orderBy: [{ isCurrent: 'desc' }, { startDate: 'desc' }],
  });

  if (links.length === 0) {
    throw forbidden('You do not have permission to access this vehicle.', 'VEHICLE_ACCESS_DENIED');
  }

  const isCurrentOwner = links.some((l) => l.isCurrent);
  const vehicle = links[0].vehicle;

  let historyWhere: Prisma.ServiceHistoryWhereInput;
  if (isCurrentOwner) {
    // New/current owner gets full vehicle transparency across all past owners
    historyWhere = { vehicleId };
  } else {
    // Previous owner gets strictly records billed to them OR dated within their ownership window(s)
    const periodFilters: Prisma.ServiceHistoryWhereInput[] = links.map((l) => ({
      serviceDate: {
        gte: l.startDate,
        ...(l.endDate ? { lte: l.endDate } : {}),
      },
    }));
    historyWhere = {
      vehicleId,
      OR: [{ customerId }, ...periodFilters],
    };
  }

  return { vehicle, isCurrentOwner, links, historyWhere };
}

router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const customerId = req.auth!.sub;

    const [customer, ownerships, ownVisits, recentHistories, recentInvoices] = await Promise.all([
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
        totalServiceVisits: ownVisits,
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
      include: { vehicle: true },
      orderBy: [{ isCurrent: 'desc' }, { startDate: 'desc' }],
    });

    // Compute accurate visible service counts (full for current owner, ownership-scoped for previous owner)
    const enriched = await Promise.all(
      ownerships.map(async (o) => {
        const countWhere: Prisma.ServiceHistoryWhereInput = o.isCurrent
          ? { vehicleId: o.vehicleId }
          : {
              vehicleId: o.vehicleId,
              OR: [
                { customerId },
                {
                  serviceDate: {
                    gte: o.startDate,
                    ...(o.endDate ? { lte: o.endDate } : {}),
                  },
                },
              ],
            };

        const [visibleVisits, ownInvoices] = await Promise.all([
          prisma.serviceHistory.count({ where: countWhere }),
          prisma.invoice.count({
            where: { vehicleId: o.vehicleId, customerId, paymentStatus: { not: 'CANCELLED' } },
          }),
        ]);

        return {
          ...o.vehicle,
          isCurrentOwner: o.isCurrent,
          ownershipStart: o.startDate,
          ownershipEnd: o.endDate,
          _count: {
            serviceHistories: visibleVisits,
            invoices: ownInvoices,
          },
        };
      })
    );

    res.json({ success: true, data: enriched });
  })
);

router.get(
  '/vehicles/:vehicleId/history',
  asyncHandler(async (req, res) => {
    const customerId = req.auth!.sub;
    const { vehicle, isCurrentOwner, links, historyWhere } = await getOwnershipScope(
      customerId,
      routeParam(req.params.vehicleId)
    );

    const histories = await prisma.serviceHistory.findMany({
      where: historyWhere,
      include: {
        branch: { select: { id: true, name: true, address: true, phone: true } },
        advisor: { select: { fullName: true, designation: true } },
        invoice: { select: { id: true, invoiceNumber: true, paymentStatus: true, totalAmount: true, customerId: true } },
      },
      orderBy: { serviceDate: 'desc' },
    });

    res.json({
      success: true,
      data: {
        vehicle,
        isCurrentOwner,
        ownershipStart: links[0]?.startDate ?? null,
        ownershipEnd: links[0]?.endDate ?? null,
        history: histories.map((h) => {
          const isOwnRecord = h.customerId === customerId;
          return {
            id: h.id,
            vehicleId: h.vehicleId,
            serviceDate: h.serviceDate,
            odometerReading: h.odometerReading,
            serviceType: h.serviceType,
            complaints: h.complaints,
            inspectionNotes: h.inspectionNotes,
            repairsPerformed: h.repairsPerformed,
            partsReplaced: h.partsReplaced,
            labourCharges: toNumber(h.labourCharges),
            partsCharges: toNumber(h.partsCharges),
            invoiceAmount: toNumber(h.invoiceAmount),
            nextServiceDueKm: h.nextServiceDueKm,
            nextServiceDueAt: h.nextServiceDueAt,
            branch: h.branch,
            advisor: h.advisor,
            // Only expose invoice link if this customer was the billed party (privacy protection)
            invoice:
              h.invoice && h.invoice.customerId === customerId
                ? {
                    id: h.invoice.id,
                    invoiceNumber: h.invoice.invoiceNumber,
                    paymentStatus: h.invoice.paymentStatus,
                    totalAmount: toNumber(h.invoice.totalAmount),
                  }
                : null,
            ownershipPeriod: isOwnRecord ? 'YOUR_OWNERSHIP' : 'PREVIOUS_OWNER',
          };
        }),
      },
    });
  })
);

router.get(
  '/vehicles/:vehicleId/history/pdf',
  asyncHandler(async (req, res) => {
    const customerId = req.auth!.sub;
    const { vehicle, historyWhere } = await getOwnershipScope(
      customerId,
      routeParam(req.params.vehicleId)
    );
    const viewer = await prisma.customer.findUniqueOrThrow({
      where: { id: customerId },
      select: { fullName: true, mobile: true },
    });

    const histories = await prisma.serviceHistory.findMany({
      where: historyWhere,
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

    // Mask previous owners' personal contact info inside PDF records
    const safeRecords = histories.map((h) => ({
      ...h,
      customer:
        h.customerId === customerId
          ? viewer
          : { fullName: 'Previous Owner (Privacy Protected)', mobile: '—' },
    }));

    streamVehicleHistoryPdf(res, vehicle, viewer, safeRecords);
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

    // Allow download if billed to this customer OR if viewer is the current owner OR within their ownership window
    const { isCurrentOwner, links } = await getOwnershipScope(customerId, rec.vehicleId);
    const inOwnWindow =
      rec.customerId === customerId ||
      links.some(
        (l) =>
          rec.serviceDate >= l.startDate && (!l.endDate || rec.serviceDate <= l.endDate)
      );

    if (!isCurrentOwner && !inOwnWindow) {
      throw forbidden('You can only download service records from your ownership period.');
    }

    // Protect previous owner's PII when current owner downloads an older record
    const safeRecord =
      rec.customerId === customerId
        ? rec
        : {
            ...rec,
            customer: { fullName: 'Previous Owner (Privacy Protected)', mobile: '—' },
          };

    streamServiceRecordPdf(res, safeRecord);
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
    // Strictly lock invoice PDFs (billing PII) to the billed customer only
    if (invoice.customerId !== customerId) {
      throw forbidden('You can only download invoices billed to your account.');
    }
    streamInvoicePdf(res, invoice);
  })
);

export default router;
