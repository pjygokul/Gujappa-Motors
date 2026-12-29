import PDFDocument from 'pdfkit';
import type { Response } from 'express';
import { Prisma } from '@prisma/client';
import { formatINR, toNumber } from '../utils/normalize';

type MoneyValue = Prisma.Decimal | number | string | null | undefined;

const NAVY = '#092B59';
const ORANGE = '#F47700';
const SLATE = '#475569';
const LIGHT_BG = '#F2F4F7';
const BORDER = '#D0D5DD';

function drawHeader(doc: PDFKit.PDFDocument, docTitle: string, subtitle: string, metaRight: string[]) {
  // Navy top bar + orange stripe
  doc.rect(0, 0, doc.page.width, 86).fill(NAVY);
  doc.rect(0, 86, doc.page.width, 4).fill(ORANGE);

  doc
    .fillColor('#FFFFFF')
    .font('Helvetica-Bold')
    .fontSize(22)
    .text('GUJAPPA', 40, 22);

  doc
    .fillColor(ORANGE)
    .font('Helvetica-Bold')
    .fontSize(8)
    .text('COMPLETE AUTOMOTIVE SOLUTIONS · PUDUKKOTTAI', 40, 48);

  doc
    .fillColor('#CBD5E1')
    .font('Helvetica')
    .fontSize(8)
    .text('Near Ram Theatre Bus Stop, Pudukkottai – Madurai Road, Tamil Nadu', 40, 62);

  // Right document title badge
  doc
    .fillColor('#FFFFFF')
    .font('Helvetica-Bold')
    .fontSize(13)
    .text(docTitle, 320, 22, { width: doc.page.width - 360, align: 'right' });

  doc
    .fillColor('#E2E8F0')
    .font('Helvetica')
    .fontSize(8)
    .text(subtitle, 320, 40, { width: doc.page.width - 360, align: 'right' });

  if (metaRight.length > 0) {
    doc.text(metaRight.join('  |  '), 300, 56, { width: doc.page.width - 340, align: 'right' });
  }

  doc.y = 108;
}

function drawFooter(doc: PDFKit.PDFDocument, note: string) {
  const bottomY = doc.page.height - 46;
  doc.moveTo(40, bottomY).lineTo(doc.page.width - 40, bottomY).strokeColor(BORDER).lineWidth(0.6).stroke();
  doc
    .fillColor(SLATE)
    .font('Helvetica')
    .fontSize(7.5)
    .text(note, 40, bottomY + 8, { width: doc.page.width - 140 });
  doc.text(`Generated ${new Date().toLocaleDateString('en-IN')}`, doc.page.width - 140, bottomY + 8, {
    width: 100,
    align: 'right',
  });
}

function ensureSpace(doc: PDFKit.PDFDocument, needed: number) {
  if (doc.y + needed > doc.page.height - 65) {
    doc.addPage();
    doc.y = 40;
  }
}

export interface InvoicePdfData {
  invoiceNumber: string;
  isGst: boolean;
  issuedAt: Date;
  dueAt?: Date | null;
  paymentStatus: string;
  subtotal: MoneyValue;
  discountAmount: MoneyValue;
  taxableAmount: MoneyValue;
  cgstAmount: MoneyValue;
  sgstAmount: MoneyValue;
  igstAmount: MoneyValue;
  taxAmount: MoneyValue;
  totalAmount: MoneyValue;
  paidAmount: MoneyValue;
  balanceAmount: MoneyValue;
  notes?: string | null;
  branch: {
    name: string;
    address: string;
    phone?: string | null;
    gstNumber?: string | null;
  };
  customer: {
    fullName: string;
    mobile: string;
    address?: string | null;
    email?: string | null;
    gstNumber?: string | null;
  };
  vehicle?: {
    registrationNumber: string;
    manufacturer: string;
    model: string;
    variant?: string | null;
    currentOdometer?: number;
  } | null;
  items: Array<{
    description: string;
    itemType: string;
    hsnSac?: string | null;
    quantity: MoneyValue;
    unitPrice: MoneyValue;
    discount: MoneyValue;
    gstRate: MoneyValue;
    taxAmount: MoneyValue;
    lineTotal: MoneyValue;
  }>;
  payments: Array<{
    amount: MoneyValue;
    method: string;
    referenceNo?: string | null;
    paidAt: Date;
  }>;
}

export function streamInvoicePdf(res: Response, inv: InvoicePdfData): void {
  const safeName = inv.invoiceNumber.replace(/[^A-Za-z0-9_-]/g, '_');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="GUJAPPA-Invoice-${safeName}.pdf"`);

  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  doc.pipe(res);

  drawHeader(
    doc,
    inv.isGst ? 'TAX INVOICE (GST)' : 'INVOICE',
    inv.invoiceNumber,
    [`Date: ${new Date(inv.issuedAt).toLocaleDateString('en-IN')}`, `Status: ${inv.paymentStatus}`]
  );

  // Two-column billing details box
  const topY = doc.y;
  const colW = (doc.page.width - 96) / 2;

  doc.roundedRect(40, topY, colW, 88, 4).fill(LIGHT_BG);
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8.5).text('BILLED TO', 52, topY + 10);
  doc.fillColor('#111827').font('Helvetica-Bold').fontSize(10).text(inv.customer.fullName, 52, topY + 24, { width: colW - 24 });
  doc.fillColor(SLATE).font('Helvetica').fontSize(8.5).text(`Mobile: ${inv.customer.mobile}`, 52, topY + 39);
  if (inv.customer.address) {
    doc.text(inv.customer.address, 52, topY + 51, { width: colW - 24, height: 22 });
  }
  if (inv.customer.gstNumber) {
    doc.text(`GSTIN: ${inv.customer.gstNumber}`, 52, topY + 72);
  }

  const rightX = 40 + colW + 16;
  doc.roundedRect(rightX, topY, colW, 88, 4).fill(LIGHT_BG);
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8.5).text('BRANCH & VEHICLE', rightX + 12, topY + 10);
  doc.fillColor('#111827').font('Helvetica-Bold').fontSize(9.5).text(inv.branch.name, rightX + 12, topY + 24, { width: colW - 24 });
  doc.fillColor(SLATE).font('Helvetica').fontSize(8.2).text(inv.branch.address, rightX + 12, topY + 38, { width: colW - 24, height: 20 });
  if (inv.branch.gstNumber) {
    doc.text(`Branch GSTIN: ${inv.branch.gstNumber}`, rightX + 12, topY + 58);
  }
  if (inv.vehicle) {
    doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8.2).text(
      `Vehicle: ${inv.vehicle.registrationNumber} (${inv.vehicle.manufacturer} ${inv.vehicle.model})`,
      rightX + 12,
      topY + 71,
      { width: colW - 24 }
    );
  }

  doc.y = topY + 104;

  // Items table header
  const tableX = 40;
  const cols = [
    { label: 'DESCRIPTION', x: tableX + 8, w: 215, align: 'left' as const },
    { label: 'TYPE', x: tableX + 225, w: 60, align: 'left' as const },
    { label: 'QTY', x: tableX + 286, w: 36, align: 'right' as const },
    { label: 'RATE', x: tableX + 324, w: 65, align: 'right' as const },
    { label: 'GST %', x: tableX + 391, w: 42, align: 'right' as const },
    { label: 'AMOUNT', x: tableX + 435, w: 72, align: 'right' as const },
  ];

  const tblHeaderY = topY + 104;
  doc.rect(tableX, tblHeaderY, doc.page.width - 80, 22).fill(NAVY);
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(7.5);
  cols.forEach((c) => doc.text(c.label, c.x, tblHeaderY + 7, { width: c.w, align: c.align }));

  let rowY = tblHeaderY + 22;
  inv.items.forEach((item, idx) => {
    if (rowY + 28 > doc.page.height - 160) {
      doc.addPage();
      rowY = 48;
    }
    if (idx % 2 === 1) {
      doc.rect(tableX, rowY, doc.page.width - 80, 22).fill('#F8FAFC');
    }
    doc.fillColor('#111827').font('Helvetica').fontSize(8.2);
    doc.text(item.description, cols[0].x, rowY + 6, { width: cols[0].w, ellipsis: true });
    doc.fillColor(SLATE).fontSize(7.5).text(item.itemType, cols[1].x, rowY + 6, { width: cols[1].w });
    doc.fillColor('#111827').fontSize(8.2).text(String(toNumber(item.quantity)), cols[2].x, rowY + 6, { width: cols[2].w, align: 'right' });
    doc.text(toNumber(item.unitPrice).toFixed(2), cols[3].x, rowY + 6, { width: cols[3].w, align: 'right' });
    doc.text(inv.isGst ? `${toNumber(item.gstRate)}%` : '—', cols[4].x, rowY + 6, { width: cols[4].w, align: 'right' });
    doc.font('Helvetica-Bold').text(toNumber(item.lineTotal).toFixed(2), cols[5].x, rowY + 6, { width: cols[5].w, align: 'right' });
    doc.moveTo(tableX, rowY + 22).lineTo(doc.page.width - 40, rowY + 22).strokeColor(BORDER).lineWidth(0.5).stroke();
    rowY += 22;
  });

  // Totals panel
  const totY = rowY + 14;
  const totBoxX = doc.page.width - 255;
  const lines: Array<[string, string, boolean?]> = [
    ['Subtotal', formatINR(toNumber(inv.subtotal))],
    ['Discount', `- ${formatINR(toNumber(inv.discountAmount))}`],
  ];
  if (inv.isGst) {
    if (toNumber(inv.igstAmount) > 0) {
      lines.push(['IGST', formatINR(toNumber(inv.igstAmount))]);
    } else {
      lines.push(['CGST', formatINR(toNumber(inv.cgstAmount))]);
      lines.push(['SGST', formatINR(toNumber(inv.sgstAmount))]);
    }
  }
  lines.push(['Grand Total', formatINR(toNumber(inv.totalAmount)), true]);
  lines.push(['Paid Amount', formatINR(toNumber(inv.paidAmount))]);
  lines.push(['Balance Due', formatINR(toNumber(inv.balanceAmount)), true]);

  let ly = totY;
  lines.forEach(([label, value, highlight]) => {
    if (highlight) {
      doc.rect(totBoxX, ly - 3, 215, 19).fill(label === 'Grand Total' ? NAVY : LIGHT_BG);
      doc.fillColor(label === 'Grand Total' ? '#FFFFFF' : NAVY).font('Helvetica-Bold').fontSize(9);
    } else {
      doc.fillColor(SLATE).font('Helvetica').fontSize(8.5);
    }
    doc.text(label, totBoxX + 10, ly + 1, { width: 95 });
    doc.text(value, totBoxX + 100, ly + 1, { width: 105, align: 'right' });
    ly += highlight ? 21 : 16;
  });

  // Payments list (left side)
  if (inv.payments.length > 0) {
    let py = totY;
    doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8.5).text('PAYMENTS RECORDED', 40, py);
    py += 14;
    inv.payments.forEach((p) => {
      doc.fillColor(SLATE).font('Helvetica').fontSize(8).text(
        `${new Date(p.paidAt).toLocaleDateString('en-IN')} · ${p.method}${p.referenceNo ? ` (${p.referenceNo})` : ''} — ${formatINR(toNumber(p.amount))}`,
        40,
        py,
        { width: 250 }
      );
      py += 13;
    });
  }

  if (inv.notes) {
    const ny = Math.max(ly + 14, totY + 90);
    doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8).text('NOTES', 40, ny);
    doc.fillColor(SLATE).font('Helvetica').fontSize(8).text(inv.notes, 40, ny + 12, { width: doc.page.width - 80 });
  }

  drawFooter(doc, 'This is a computer-generated invoice from the GUJAPPA Automotive Management Platform.');
  doc.end();
}

export interface ServiceRecordPdfData {
  id: string;
  serviceDate: Date;
  odometerReading: number;
  serviceType: string;
  complaints: string;
  inspectionNotes?: string | null;
  repairsPerformed?: string | null;
  partsReplaced?: unknown;
  labourCharges: MoneyValue;
  partsCharges: MoneyValue;
  invoiceAmount: MoneyValue;
  branch: { name: string; address: string; phone?: string | null };
  customer: { fullName: string; mobile: string };
  vehicle: {
    registrationNumber: string;
    manufacturer: string;
    model: string;
    variant?: string | null;
    fuelType: string;
  };
  advisor?: { fullName: string; designation?: string | null } | null;
}

export function streamServiceRecordPdf(res: Response, rec: ServiceRecordPdfData): void {
  const safeReg = rec.vehicle.registrationNumber.replace(/[^A-Za-z0-9_-]/g, '_');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="GUJAPPA-Service-${safeReg}-${rec.id.slice(-6)}.pdf"`);

  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  doc.pipe(res);

  drawHeader(doc, 'SERVICE RECORD', rec.vehicle.registrationNumber, [
    `Date: ${new Date(rec.serviceDate).toLocaleDateString('en-IN')}`,
    `Odometer: ${rec.odometerReading.toLocaleString('en-IN')} km`,
  ]);

  const sections: Array<[string, string]> = [
    ['Customer', `${rec.customer.fullName} (${rec.customer.mobile})`],
    ['Vehicle', `${rec.vehicle.manufacturer} ${rec.vehicle.model}${rec.vehicle.variant ? ` ${rec.vehicle.variant}` : ''} · ${rec.vehicle.fuelType}`],
    ['Branch Visited', `${rec.branch.name} — ${rec.branch.address}`],
    ['Service Type', rec.serviceType],
    ['Service Advisor', rec.advisor ? `${rec.advisor.fullName}${rec.advisor.designation ? ` (${rec.advisor.designation})` : ''}` : 'Not assigned'],
    ['Customer Complaints', rec.complaints || '—'],
    ['Inspection Details', rec.inspectionNotes || '—'],
    ['Repairs Performed', rec.repairsPerformed || '—'],
  ];

  sections.forEach(([label, val]) => {
    ensureSpace(doc, 38);
    doc.fillColor(ORANGE).font('Helvetica-Bold').fontSize(8).text(label.toUpperCase(), 40, doc.y);
    doc.fillColor('#111827').font('Helvetica').fontSize(9.5).text(val, 40, doc.y + 2, { width: doc.page.width - 80 });
    doc.moveDown(0.75);
  });

  const parts = Array.isArray(rec.partsReplaced) ? rec.partsReplaced : [];
  if (parts.length > 0) {
    ensureSpace(doc, 60);
    doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(9.5).text('PARTS REPLACED', 40, doc.y);
    doc.moveDown(0.35);
    parts.forEach((p: Record<string, unknown>) => {
      ensureSpace(doc, 18);
      doc.fillColor('#111827').font('Helvetica').fontSize(8.8).text(
        `• ${String(p.name ?? 'Part')}  —  Qty: ${String(p.quantity ?? 1)}  @  ${formatINR(toNumber(p.unitPrice as number))}`,
        48,
        doc.y
      );
      doc.moveDown(0.2);
    });
    doc.moveDown(0.5);
  }

  ensureSpace(doc, 60);
  doc.roundedRect(40, doc.y, doc.page.width - 80, 48, 4).fill(LIGHT_BG);
  const boxY = doc.y + 12;
  doc.fillColor(SLATE).font('Helvetica-Bold').fontSize(8);
  doc.text('LABOUR CHARGES', 56, boxY);
  doc.text('PARTS CHARGES', 220, boxY);
  doc.text('INVOICE TOTAL', 390, boxY);
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(11);
  doc.text(formatINR(toNumber(rec.labourCharges)), 56, boxY + 13);
  doc.text(formatINR(toNumber(rec.partsCharges)), 220, boxY + 13);
  doc.fillColor(ORANGE).text(formatINR(toNumber(rec.invoiceAmount)), 390, boxY + 13);

  drawFooter(doc, 'GUJAPPA Official Service Record — verified digital copy for customer records.');
  doc.end();
}

export function streamVehicleHistoryPdf(
  res: Response,
  vehicle: {
    registrationNumber: string;
    manufacturer: string;
    model: string;
    variant?: string | null;
    fuelType: string;
    manufactureYear?: number | null;
    currentOdometer: number;
  },
  customer: { fullName: string; mobile: string },
  records: ServiceRecordPdfData[]
): void {
  const safeReg = vehicle.registrationNumber.replace(/[^A-Za-z0-9_-]/g, '_');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="GUJAPPA-Vehicle-History-${safeReg}.pdf"`);

  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  doc.pipe(res);

  drawHeader(doc, 'VEHICLE SERVICE HISTORY', vehicle.registrationNumber, [
    `${vehicle.manufacturer} ${vehicle.model}`,
    `${records.length} Visit${records.length === 1 ? '' : 's'}`,
  ]);

  // Vehicle summary card
  doc.roundedRect(40, doc.y, doc.page.width - 80, 58, 4).fill(LIGHT_BG);
  const sy = doc.y + 10;
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(9.5).text(
    `${vehicle.manufacturer} ${vehicle.model}${vehicle.variant ? ` ${vehicle.variant}` : ''}${vehicle.manufactureYear ? ` (${vehicle.manufactureYear})` : ''}`,
    54,
    sy
  );
  doc.fillColor(SLATE).font('Helvetica').fontSize(8.5).text(
    `Owner: ${customer.fullName} (${customer.mobile})   |   Fuel: ${vehicle.fuelType}   |   Latest Odometer: ${vehicle.currentOdometer.toLocaleString('en-IN')} km`,
    54,
    sy + 18
  );
  const totalSpend = records.reduce((acc, r) => acc + toNumber(r.invoiceAmount), 0);
  doc.fillColor(ORANGE).font('Helvetica-Bold').fontSize(8.5).text(
    `Total Recorded Service Spend: ${formatINR(totalSpend)}`,
    54,
    sy + 33
  );
  doc.y = sy + 64;

  if (records.length === 0) {
    doc.fillColor(SLATE).font('Helvetica').fontSize(10).text('No service history records have been logged for this vehicle yet.', 40, doc.y + 12);
  } else {
    records.forEach((rec, index) => {
      ensureSpace(doc, 118);
      const cardTop = doc.y;
      doc.rect(40, cardTop, 4, 88).fill(ORANGE);
      doc.roundedRect(44, cardTop, doc.page.width - 84, 88, 2).fill('#FFFFFF').strokeColor(BORDER).lineWidth(0.6).stroke();

      doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(9.5).text(
        `#${records.length - index}  ·  ${rec.serviceType}`,
        56,
        cardTop + 9,
        { width: 320 }
      );
      doc.fillColor(ORANGE).font('Helvetica-Bold').fontSize(9).text(
        formatINR(toNumber(rec.invoiceAmount)),
        doc.page.width - 155,
        cardTop + 9,
        { width: 105, align: 'right' }
      );
      doc.fillColor(SLATE).font('Helvetica').fontSize(8).text(
        `${new Date(rec.serviceDate).toLocaleDateString('en-IN')}   |   ${rec.odometerReading.toLocaleString('en-IN')} km   |   ${rec.branch.name}`,
        56,
        cardTop + 24
      );
      doc.fillColor('#111827').font('Helvetica').fontSize(8.2).text(
        `Complaints: ${rec.complaints || '—'}`,
        56,
        cardTop + 39,
        { width: doc.page.width - 110, height: 14, ellipsis: true }
      );
      doc.fillColor(SLATE).font('Helvetica').fontSize(8).text(
        `Repairs: ${rec.repairsPerformed || rec.inspectionNotes || '—'}`,
        56,
        cardTop + 54,
        { width: doc.page.width - 110, height: 14, ellipsis: true }
      );
      doc.text(
        `Labour: ${formatINR(toNumber(rec.labourCharges))}   |   Parts: ${formatINR(toNumber(rec.partsCharges))}${rec.advisor ? `   |   Advisor: ${rec.advisor.fullName}` : ''}`,
        56,
        cardTop + 70
      );
      doc.y = cardTop + 98;
    });
  }

  drawFooter(doc, 'GUJAPPA Complete Vehicle Service History — verified from PostgreSQL service ledger.');
  doc.end();
}
