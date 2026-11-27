import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Robust autoTable invoker across Vite ESM & CJS builds
function runAutoTable(doc, options) {
  if (typeof doc.autoTable === 'function') {
    return doc.autoTable(options);
  }
  if (typeof autoTable === 'function') {
    return autoTable(doc, options);
  }
  if (autoTable && typeof autoTable.default === 'function') {
    return autoTable.default(doc, options);
  }
  throw new Error('autoTable plugin is not available on jsPDF');
}

function getLastFinalY(doc, fallback = 120) {
  return doc.lastAutoTable?.finalY || doc.autoTable?.previous?.finalY || fallback;
}

export function generateLRPDF({ trip = {}, client = {}, vehicle = {}, companySettings = {}, copyFor = 'CONSIGNEE' }) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 10;
  const contentWidth = pageWidth - margin * 2;

  // Outer border
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.4);
  doc.rect(margin, margin, contentWidth, pageHeight - margin * 2);

  // 1. Header Box
  const cnNumber = String(trip.lr_number || trip.load_id || '22094582');
  const cnDate = trip.loading_date || new Date().toISOString().split('T')[0];
  const companyName = companySettings?.company_name || 'THARUN LOGISTICS';
  const companyAddress = companySettings?.address || 'Head Office: S NO.486/1A2, BALAJI NAGAR, Hosur,, HOSUR, Tamil Nadu, 635126';
  const companyPhone = companySettings?.phone || '9003468631';
  const companyEmail = companySettings?.email || 'info@tharunlogistics.co.in';
  const companyGstin = companySettings?.gstin || '33BIQPR2965E1ZX';
  const companyPan = companySettings?.pan || 'BIQPR2965E';

  // Title: Company Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text(companyName.toUpperCase(), pageWidth / 2, margin + 8, { align: 'center' });

  // Address & Contacts
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(companyAddress, pageWidth / 2, margin + 12, { align: 'center' });
  doc.text(`Phone: ${companyPhone}, Email: ${companyEmail}`, pageWidth / 2, margin + 15.5, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.text(`GST NO: ${companyGstin}   PAN NO: ${companyPan}`, pageWidth / 2, margin + 19, { align: 'center' });

  // Top Right: CN Number & QR code simulator
  const rightX = pageWidth - margin - 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(cnNumber, rightX, margin + 7, { align: 'right' });

  // Draw simulated QR Code
  const qrX = rightX - 16;
  const qrY = margin + 8;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.3);
  doc.rect(qrX, qrY, 16, 16);
  doc.setFontSize(5);
  doc.text('SCAN QR', qrX + 8, qrY + 8.5, { align: 'center' });
  doc.rect(qrX + 2, qrY + 2, 3.5, 3.5);
  doc.rect(qrX + 10.5, qrY + 2, 3.5, 3.5);
  doc.rect(qrX + 2, qrY + 10.5, 3.5, 3.5);

  // 2. Banner: CONSIGNMENT NOTE
  const bannerY = margin + 25;
  doc.setFillColor(245, 245, 245);
  doc.rect(margin, bannerY, contentWidth, 6, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('CONSIGNMENT NOTE', pageWidth / 2, bannerY + 4.2, { align: 'center' });

  const freightBilled = parseFloat(trip.freight_amount) || 0;
  const freightFormatted = freightBilled > 0 ? `Rs. ${freightBilled.toLocaleString('en-IN')}` : 'TO BE BILLED';

  // 3. Metadata Table 1
  const metaY = bannerY + 6;
  runAutoTable(doc, {
    startY: metaY,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      lineColor: [0, 0, 0],
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      fontSize: 7.5,
      cellPadding: 1.5,
    },
    headStyles: {
      fillColor: [240, 240, 240],
      fontStyle: 'bold',
      halign: 'left',
    },
    head: [
      ['CN NUMBER', 'DATE', 'DELIVERY TYPE', 'ORIGIN', 'DESTINATION', 'PAYMENT', 'COPY FOR']
    ],
    body: [
      [
        cnNumber,
        cnDate,
        trip.delivery_type || 'DOOR DELIVERY',
        (trip.from_location || 'ORIGIN').toUpperCase(),
        (trip.to_location || 'DESTINATION').toUpperCase(),
        trip.payment_status === 'full_payment' ? 'PAID' : 'TO BE BILLED',
        copyFor.toUpperCase()
      ],
      [
        `VEHICLE NO: ${trip.vehicle_number || vehicle?.vehicle_number || 'ASSIGNED ON DISPATCH'}`,
        `DELIVERY: ${trip.delivery_type || 'DOOR DELIVERY'}`,
        `SHIPPING CHARGE: ${freightFormatted}`,
        `E-WAY BILL: ${trip.eway_bill_no || 'N/A'}`,
        `E-WAY DATE: ${trip.eway_bill_date || cnDate}`,
        `INVOICE REF: ${trip.invoice_number || trip.invoice_no_ref || 'N/A'}`,
        `STATUS: ${(trip.status || 'BOOKED').toUpperCase()}`
      ]
    ]
  });

  // 4. Consignor, Consignee & Shipping Address Table
  const consignorName = trip.consignor || client.name || 'CONSIGNOR';
  const consignorAddress = client.address || `${trip.from_location || 'Origin Address'}`;
  const consignorGst = client.gstin || 'GST NOT SPECIFIED';
  const consignorPan = client.pan || 'PAN NOT SPECIFIED';

  const consigneeName = trip.consignee || client.name || 'CONSIGNEE';
  const consigneeAddress = trip.shipping_address || client.address || `${trip.to_location || 'Destination Address'}`;
  const consigneeGst = client.gstin || '33AAFCI5058Q1Z3';

  runAutoTable(doc, {
    startY: getLastFinalY(doc),
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      lineColor: [0, 0, 0],
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      fontSize: 7,
      cellPadding: 2,
    },
    head: [
      ['CONSIGNOR', 'CONSIGNEE', 'SHIPPING ADDRESS']
    ],
    headStyles: {
      fillColor: [240, 240, 240],
      fontStyle: 'bold',
    },
    body: [
      [
        `${consignorName.toUpperCase()}\n${consignorAddress}\nGST: ${consignorGst}, PAN: ${consignorPan}`,
        `${consigneeName.toUpperCase()}\n${consigneeAddress}\nGST: ${consigneeGst}`,
        `${consigneeName.toUpperCase()}\n${consigneeAddress}\nDESTINATION: ${trip.to_location || ''}`
      ]
    ]
  });

  // 5. Cargo Items & Packages Table
  const itemDesc = trip.description || trip.packages || 'Commercial Goods Consignment';
  const pkgType = trip.package_type || 'Box';
  const qty = trip.charged_weight || trip.actual_weight || '15';
  const nWt = `${trip.charged_weight || 2500} ${trip.unit_type || 'KGS'}`;
  const gWt = `${trip.actual_weight || 2500} ${trip.unit_type || 'KGS'}`;

  runAutoTable(doc, {
    startY: getLastFinalY(doc),
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      lineColor: [0, 0, 0],
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      fontSize: 7,
      cellPadding: 1.5,
    },
    head: [
      ['ITEM', 'PKG TYPE', 'QTY', 'N.WT', 'G.WT', 'RATE TYPE', 'AMOUNT', 'CHARGES', 'AMOUNT']
    ],
    headStyles: {
      fillColor: [240, 240, 240],
      fontStyle: 'bold',
    },
    body: [
      [
        itemDesc,
        pkgType,
        qty,
        nWt,
        gWt,
        trip.unit_type === 'fixed' ? 'Fixed Rate' : 'Per MT / Unit',
        freightFormatted,
        'Loading/Unloading',
        trip.has_loading_unloading === 'yes' ? `Rs. ${trip.loading_unloading_amount}` : '0.00'
      ],
      [
        'Total',
        pkgType,
        qty,
        nWt,
        gWt,
        '',
        freightFormatted,
        'Sub Total',
        freightFormatted
      ]
    ]
  });

  // 6. Taxes, Values & E-Way Bill Grid
  runAutoTable(doc, {
    startY: getLastFinalY(doc),
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      lineColor: [0, 0, 0],
      lineWidth: 0.25,
      textColor: [0, 0, 0],
      fontSize: 7,
      cellPadding: 1.5,
    },
    columnStyles: {
      0: { cellWidth: 55 },
      1: { cellWidth: 40 },
      2: { cellWidth: 75 },
      3: { cellWidth: 50 },
      4: { cellWidth: 40, halign: 'right' }
    },
    body: [
      [
        `INVOICE NO: ${trip.invoice_number || trip.invoice_no_ref || 'N/A'}`,
        `DATE: ${trip.loading_date || cnDate}`,
        `VALUE: Rs. ${(parseFloat(trip.invoice_value) || 0).toLocaleString('en-IN')}/-`,
        `SUB TOTAL`,
        freightFormatted
      ],
      [
        `E-WAY BILL NO: ${trip.eway_bill_no || 'N/A'}`,
        `DATE: ${trip.eway_bill_date || cnDate}`,
        '',
        `CGST 0.0%`,
        '0.00'
      ],
      [
        `PRIVATE MARK: ${trip.private_mark || 'N/A'}`,
        '',
        '',
        `SGST 0.0%`,
        '0.00'
      ],
      [
        { content: `REMARKS: ${trip.description || 'Goods booked as per standard transport terms. Fragile cargo.'}`, colSpan: 3 },
        `Insurance`,
        '0.00'
      ],
      [
        '',
        '',
        '',
        { content: `GRAND TOTAL`, styles: { fontStyle: 'bold' } },
        { content: freightFormatted, styles: { fontStyle: 'bold', halign: 'right' } }
      ]
    ]
  });

  // 7. Terms & Signatures
  const bottomY = getLastFinalY(doc) + 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text(
    'Notice: The consignment booked is subject to the terms and conditions printed overleaf and standard carriage acts. Goods carried strictly at owner\'s risk unless insured.',
    margin + 2,
    bottomY
  );

  const sigY = bottomY + 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);

  // Consignor Signature
  doc.text('CONSIGNOR SIGNATURE', margin + 8, sigY);
  doc.line(margin + 5, sigY - 5, margin + 45, sigY - 5);

  // Receiver Signature
  doc.text('RECEIVER SIGNATURE', pageWidth / 2, sigY, { align: 'center' });
  doc.line(pageWidth / 2 - 20, sigY - 5, pageWidth / 2 + 20, sigY - 5);

  // Tharun Logistics Signature
  doc.text(`FOR ${companyName.toUpperCase()}`, pageWidth - margin - 40, sigY - 5);
  doc.text('AUTHORIZED SIGNATORY', pageWidth - margin - 40, sigY);
  doc.line(pageWidth - margin - 45, sigY - 8, pageWidth - margin - 5, sigY - 8);

  return doc;
}
