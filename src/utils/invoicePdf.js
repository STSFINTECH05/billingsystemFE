import { jsPDF } from 'jspdf';
import {
  computeInvoiceDisplayData,
  paginateInvoiceItems,
  fmt2,
  fmtSigned2,
} from './invoiceUtils.js';

const COL_RATIOS_GST_LANDSCAPE = [
  0.035, 0.255, 0.075, 0.065, 0.085, 0.070, 0.045, 0.065, 0.050, 0.085, 0.040, 0.065, 0.065,
];
const COL_RATIOS_NONGST_LANDSCAPE = [
  0.040, 0.340, 0.080, 0.070, 0.090, 0.075, 0.050, 0.070, 0.060, 0.060, 0.065,
];
const COL_RATIOS_GST_PORTRAIT = [
  0.035, 0.210, 0.075, 0.065, 0.080, 0.070, 0.045, 0.065, 0.050, 0.090, 0.045, 0.075, 0.095,
];
const COL_RATIOS_NONGST_PORTRAIT = [
  0.040, 0.305, 0.080, 0.070, 0.085, 0.075, 0.050, 0.070, 0.065, 0.075, 0.085,
];

const drawTextAligned = (doc, text, x, y, width, align = 'left', pad = 1.3) => {
  const safe = String(text ?? '');
  if (!safe) return;
  if (align === 'right') {
    doc.text(safe, x + width - pad, y, { align: 'right' });
  } else if (align === 'center') {
    doc.text(safe, x + width / 2, y, { align: 'center' });
  } else {
    doc.text(safe, x + pad, y, { align: 'left' });
  }
};

export const exportInvoicePdf = (invoice, warehouse, settings, { save = true } = {}) => {
  const data = computeInvoiceDisplayData(invoice, warehouse, settings);
  const isLandscape = data.orientation !== 'portrait';
  const doc = new jsPDF({
    orientation: isLandscape ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 8;
  const contentW = pageW - margin * 2;
  const pages = paginateInvoiceItems(data.rows, data.orientation, data.isGstBill);
  const isNonGstCompactVariant = !data.isGstBill && !data.hasBankDetails;

  const ratios = isLandscape
    ? (data.isGstBill ? COL_RATIOS_GST_LANDSCAPE : COL_RATIOS_NONGST_LANDSCAPE)
    : (data.isGstBill ? COL_RATIOS_GST_PORTRAIT : COL_RATIOS_NONGST_PORTRAIT);
  const colWidths = ratios.map((r) => r * contentW);

  const colDefs = data.isGstBill
    ? [
        { h1: 'No', h2: '', hAlign: 'center', align: 'center', key: 'no' },
        { h1: 'Item Name', h2: '', hAlign: 'left', align: 'left', key: 'title' },
        { h1: 'HSN', h2: 'Code', hAlign: 'center', align: 'center', key: 'hsn' },
        { h1: 'MRP', h2: '', hAlign: 'center', align: 'right', key: 'mrp' },
        { h1: 'Case - Pcs', h2: '', hAlign: 'center', align: 'center', key: 'casePcs' },
        { h1: 'Qty', h2: '', hAlign: 'right', align: 'right', key: 'qtyText' },
        { h1: 'Free', h2: '', hAlign: 'center', align: 'right', key: 'free' },
        { h1: 'Rate', h2: '', hAlign: 'center', align: 'right', key: 'rate' },
        { h1: 'Disc.', h2: '%', hAlign: 'center', align: 'right', key: 'discPct' },
        { h1: 'Taxable', h2: 'Amount', hAlign: 'center', align: 'right', key: 'taxableAmount' },
        { h1: 'Gst', h2: '%', hAlign: 'center', align: 'center', key: 'gstPct' },
        { h1: 'Net', h2: 'Rate', hAlign: 'center', align: 'right', key: 'netRate' },
        { h1: 'Amount', h2: '', hAlign: 'center', align: 'right', key: 'amount' },
      ]
    : [
        { h1: 'No', h2: '', hAlign: 'center', align: 'center', key: 'no' },
        { h1: 'Item Name', h2: '', hAlign: 'left', align: 'left', key: 'title' },
        { h1: 'HSN', h2: 'Code', hAlign: 'center', align: 'center', key: 'hsn' },
        { h1: 'MRP', h2: '', hAlign: 'center', align: 'right', key: 'mrp' },
        { h1: 'Case - Pcs', h2: '', hAlign: 'center', align: 'center', key: 'casePcs' },
        { h1: 'Qty', h2: '', hAlign: 'right', align: 'right', key: 'qtyText' },
        { h1: 'Free', h2: '', hAlign: 'center', align: 'right', key: 'free' },
        { h1: 'Rate', h2: '', hAlign: 'center', align: 'right', key: 'rate' },
        { h1: 'Discount', h2: '', hAlign: 'center', align: 'right', key: 'discPct' },
        { h1: 'Net', h2: 'Rate', hAlign: 'center', align: 'right', key: 'netRate' },
        { h1: 'Amount', h2: '', hAlign: 'center', align: 'right', key: 'amount' },
      ];

  doc.setDrawColor(0, 0, 0);
  doc.setTextColor(0, 0, 0);
  doc.setLineWidth(0.25);

  pages.forEach((page, pIdx) => {
    if (pIdx > 0) doc.addPage();

    // A. Title row above outer box
    doc.setFont('times', 'bold');
    doc.setFontSize(12.5);
    doc.text('TAX INVOICE', pageW / 2, margin + 3.5, { align: 'center' });

    const outerTop = margin + 5.2;
    const footerReserve = 5;
    const maxOuterBottom = pageH - margin - footerReserve;

    // B. Header box (50% FROM | 50% TO)
    const halfW = contentW / 2;
    const midX = margin + halfW;

    const fromLines = [
      data.from.address,
      data.from.cityStatePin,
      [data.from.mobile ? `Mob. : ${data.from.mobile}` : '', data.from.email ? `Email: ${data.from.email}` : '']
        .filter(Boolean)
        .join('  '),
      data.from.gstin ? `GST : ${data.from.gstin}` : '',
    ].filter(Boolean);

    const maxHeaderLines = Math.max(fromLines.length + 1, data.to.addressLines.length + 2);
    const headerH = Math.max(isLandscape ? 24 : 28, 7 + maxHeaderLines * 3.8);

    // Pre-calculate item row heights so final page stays compact to actual items
    const billRowTop = outerTop + headerH;
    const billRowH = 6.2;
    const tableTop = billRowTop + billRowH;
    const theadH = 8.5;
    const lineH = isLandscape ? 3.6 : 3.4;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isLandscape ? 8 : 7.2);
    const titleMaxW = colWidths[1] - 2.6;
    const preparedRows = page.items.map((row) => {
      const wrappedTitle = doc.splitTextToSize(String(row.title || ''), titleMaxW);
      return { row, wrappedTitle, rowLines: Math.max(1, wrappedTitle.length) };
    });
    const rowsBlockH = preparedRows.reduce((sum, r) => sum + r.rowLines * lineH + 1.2, 0);

    const summaryH = page.isLast
      ? (isNonGstCompactVariant ? 34 : (isLandscape ? 48 : 52))
      : 0;
    const tableBottom = page.isLast
      ? Math.min(maxOuterBottom - summaryH, tableTop + theadH + Math.max(7, rowsBlockH + 2.5))
      : maxOuterBottom;
    const outerBottom = page.isLast ? tableBottom + summaryH : maxOuterBottom;
    const outerH = outerBottom - outerTop;

    // Outer box
    doc.rect(margin, outerTop, contentW, outerH);

    doc.line(margin, outerTop + headerH, margin + contentW, outerTop + headerH);
    doc.line(midX, outerTop, midX, outerTop + headerH);

    // FROM side
    let fromTextX = margin + 2.5;
    if (data.from.logoUrl && data.from.logoUrl.startsWith('data:image/')) {
      try {
        const imgFormat = data.from.logoUrl.includes('png') ? 'PNG' : 'JPEG';
        doc.addImage(data.from.logoUrl, imgFormat, margin + 2.5, outerTop + 2.5, 14, 14);
        fromTextX = margin + 19;
      } catch {
        fromTextX = margin + 2.5;
      }
    }

    let fy = outerTop + 5.8;
    if (data.from.name) {
      doc.setFont('times', 'bold');
      doc.setFontSize(13.5);
      const nameWrapped = doc.splitTextToSize(data.from.name, midX - fromTextX - 2);
      doc.text(nameWrapped, fromTextX, fy);
      fy += nameWrapped.length * 4.4;
    }
    doc.setFontSize(8.2);
    fromLines.forEach((line) => {
      const isHighlight = line.startsWith('Mob.') || line.startsWith('GST');
      doc.setFont('helvetica', isHighlight ? 'bold' : 'normal');
      const wrapped = doc.splitTextToSize(line, midX - fromTextX - 2);
      doc.text(wrapped, fromTextX, fy);
      fy += wrapped.length * 3.6;
    });

    // TO side
    let ty = outerTop + 5.8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('To.', midX + 2.5, ty);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const toNameWrapped = doc.splitTextToSize(data.to.name, halfW - 12);
    doc.text(toNameWrapped, midX + 9.5, ty);
    ty += toNameWrapped.length * 3.9;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    data.to.addressLines.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, halfW - 12);
      doc.text(wrapped, midX + 9.5, ty);
      ty += wrapped.length * 3.5;
    });

    // Bottom row of TO box: Mobile bottom-left, GST bottom-right
    if (data.to.phone || data.to.gstin) {
      const bottomToY = outerTop + headerH - 2.2;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      if (data.to.phone) {
        doc.text(data.to.phone, midX + 9.5, bottomToY);
      }
      if (data.to.gstin) {
        doc.text(`GST:  ${data.to.gstin}`, margin + contentW - 2.5, bottomToY, { align: 'right' });
      }
    }

    // C. Bill Info Row (Bill No | Date | Area)
    doc.line(margin, billRowTop + billRowH, margin + contentW, billRowTop + billRowH);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`Bill No. :  ${data.billNo}`, margin + 2.5, billRowTop + 4.3);
    doc.text(`Date:  ${data.dateStr}`, margin + contentW / 2, billRowTop + 4.3, { align: 'center' });
    doc.text(`Area :  ${data.area}`, margin + contentW * 0.82, billRowTop + 4.3, { align: 'center' });

    // D. Product Table
    doc.line(margin, tableTop + theadH, margin + contentW, tableTop + theadH);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isLandscape ? 7.8 : 7);

    let cx = margin;
    colDefs.forEach((col, i) => {
      const w = colWidths[i];
      if (i > 0) {
        doc.line(cx, tableTop, cx, tableBottom);
      }
      if (col.h2) {
        drawTextAligned(doc, col.h1, cx, tableTop + 3.6, w, col.hAlign, 1.3);
        drawTextAligned(doc, col.h2, cx, tableTop + 7.1, w, col.hAlign, 1.3);
      } else {
        drawTextAligned(doc, col.h1, cx, tableTop + 5.2, w, col.hAlign, 1.3);
      }
      cx += w;
    });

    // Rows
    let ry = tableTop + theadH + 3.8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(isLandscape ? 8 : 7.2);

    preparedRows.forEach(({ row, wrappedTitle, rowLines }) => {
      let colX = margin;
      colDefs.forEach((col, cIdx) => {
        const w = colWidths[cIdx];
        if (cIdx === 1) {
          doc.text(wrappedTitle, colX + 1.3, ry);
        } else {
          drawTextAligned(doc, row[col.key], colX, ry, w, col.align, 1.3);
        }
        colX += w;
      });

      ry += rowLines * lineH + 1.2;
    });

    if (!page.isLast) {
      // Non-final page: Continued....<pageNo> centered below outer box
      doc.setFont('times', 'bold');
      doc.setFontSize(9.5);
      doc.text(`Continued....${page.pageNumber}`, pageW / 2, outerBottom + 3.8, { align: 'center' });
    } else {
      // E. Final Page Summary Block (Exact 2-column split matching Image 2 & Image 3)
      doc.line(margin, tableBottom, margin + contentW, tableBottom);

      const leftW = contentW * (1.8 / 2.8); // ~64.3%
      const rightX = margin + leftW;
      const rightW = contentW - leftW;

      // Vertical divider between Left summary & Right totals/signature
      doc.line(rightX, tableBottom, rightX, outerBottom);

      // Left Row 1: Amount in words
      const row1H = 5.8;
      const row2H = 5.8;
      const wordsBottom = tableBottom + row1H;
      const qtyBottom = wordsBottom + row2H;

      doc.line(margin, wordsBottom, rightX, wordsBottom);
      doc.line(margin, qtyBottom, rightX, qtyBottom);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.text(data.amountInWords, margin + 2.5, tableBottom + 4.1);

      // Left Row 2: Total Qty, Tot.Case, C.Disc
      doc.text(`Total Qty =>  ${data.totalQty}`, margin + 2.5, wordsBottom + 4.1);
      doc.text(
        `Tot.Case =>  ${data.totalCases > 0 ? data.totalCases : ''}`,
        margin + leftW * 0.34,
        wordsBottom + 4.1
      );
      doc.text(
        `C.Disc. =>  ${data.cashDiscount > 0 ? fmt2(data.cashDiscount) : ''}`,
        margin + leftW * 0.68,
        wordsBottom + 4.1
      );

      // Left Row 3
      const row3Top = qtyBottom;
      const row3H = outerBottom - row3Top;

      if (isNonGstCompactVariant) {
        if (data.from.signatureName) {
          doc.setFont('times', 'bold');
          doc.setFontSize(12);
          doc.text(data.from.signatureName, margin + 4, row3Top + 6);
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.text('Authorised Signatory', margin + 4, outerBottom - 3);
      } else {
        const gstBoxW = leftW * (1.28 / 2.28);
        const bankLeft = margin + gstBoxW;
        const bankW = leftW - gstBoxW;

        doc.line(bankLeft, row3Top, bankLeft, outerBottom);

        // Left-bottom: GST Table (clean borderless interior, line only above TOTAL)
        if (data.isGstBill) {
          const gCols = data.isInterState
            ? [0.24, 0.44, 0.32]
            : [0.18, 0.36, 0.23, 0.23];
          const gWidths = gCols.map((r) => r * gstBoxW);
          const gHeaders = data.isInterState
            ? ['GST', 'Taxable Amount', 'IGST']
            : ['GST', 'Taxable Amount', 'CGST', 'SGST'];

          const rowCount = data.gstSlabs.length + 2;
          const gRowH = row3H / rowCount;

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.5);
          let hx = margin + 1.5;
          gHeaders.forEach((h, i) => {
            drawTextAligned(doc, h, hx, row3Top + gRowH * 0.72, gWidths[i] - 1, i === 0 ? 'left' : 'right', 1);
            hx += gWidths[i];
          });

          doc.setFont('helvetica', 'normal');
          data.gstSlabs.forEach((slab, idx) => {
            const yText = row3Top + gRowH * (idx + 1) + gRowH * 0.72;
            let sx = margin + 1.5;
            const vals = data.isInterState
              ? [`${slab.label} :`, slab.taxable, slab.igst]
              : [`${slab.label} :`, slab.taxable, slab.cgst, slab.sgst];
            vals.forEach((v, ci) => {
              drawTextAligned(doc, v, sx, yText, gWidths[ci] - 1, ci === 0 ? 'left' : 'right', 1);
              sx += gWidths[ci];
            });
          });

          const totRowTop = row3Top + gRowH * (data.gstSlabs.length + 1);
          doc.line(margin, totRowTop, bankLeft, totRowTop);
          doc.setFont('helvetica', 'bold');
          let tx = margin + 1.5;
          const totVals = data.isInterState
            ? [
                'TOTAL :',
                data.gstTotals.taxable > 0 ? fmt2(data.gstTotals.taxable) : '',
                data.gstTotals.igst > 0 ? fmt2(data.gstTotals.igst) : '',
              ]
            : [
                'TOTAL :',
                data.gstTotals.taxable > 0 ? fmt2(data.gstTotals.taxable) : '',
                data.gstTotals.cgst > 0 ? fmt2(data.gstTotals.cgst) : '',
                data.gstTotals.sgst > 0 ? fmt2(data.gstTotals.sgst) : '',
              ];
          totVals.forEach((v, ci) => {
            drawTextAligned(doc, v, tx, totRowTop + gRowH * 0.72, gWidths[ci] - 1, ci === 0 ? 'left' : 'right', 1);
            tx += gWidths[ci];
          });
        }

        // Middle-bottom: Bank Details
        if (data.hasBankDetails) {
          let by = row3Top + 4;
          doc.setFont('times', 'bold');
          doc.setFontSize(8.8);
          doc.text('Bank Details', bankLeft + bankW / 2, by, { align: 'center' });
          by += 4.2;

          const holderName = data.bank.holder || data.from.name;
          if (holderName) {
            doc.setFont('times', 'bold');
            doc.setFontSize(8.2);
            doc.text(doc.splitTextToSize(holderName, bankW - 4), bankLeft + 2, by);
            by += 3.8;
          }

          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.4);
          const bankLines = [
            data.bank.bankName ? `Bank : ${data.bank.bankName}` : '',
            data.bank.accountNo ? `Ac /No : ${data.bank.accountNo}` : '',
            data.bank.ifsc ? `IFSC Code : ${data.bank.ifsc}` : '',
            data.bank.micr ? `MICR Code : ${data.bank.micr}` : '',
            data.bank.branch ? `Branch : ${data.bank.branch}` : '',
          ].filter(Boolean);
          bankLines.forEach((bl) => {
            const wrapped = doc.splitTextToSize(bl, bankW - 4);
            doc.text(wrapped, bankLeft + 2, by);
            by += wrapped.length * 3.5;
          });
        }
      }

      // Right Side: Total Amount + Rounded Off | Net Amount | Authorised Signatory
      const topTotalsH = 15;
      const topTotalsBottom = tableBottom + topTotalsH;
      const colonX = rightX + rightW * 0.48;

      doc.line(rightX, topTotalsBottom, margin + contentW, topTotalsBottom);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('Total Amount', rightX + 3, tableBottom + 4.3);
      doc.text(':', colonX, tableBottom + 4.3, { align: 'center' });
      doc.text(fmt2(data.totalAmount), margin + contentW - 3, tableBottom + 4.3, { align: 'right' });

      doc.text('Rounded Off', rightX + 3, tableBottom + 9.2);
      doc.text(':', colonX, tableBottom + 9.2, { align: 'center' });
      doc.text(fmtSigned2(data.roundOff), margin + contentW - 3, tableBottom + 9.2, { align: 'right' });

      doc.text(fmt2(data.cashDiscount), margin + contentW - 3, tableBottom + 13.8, { align: 'right' });

      const netRowH = 7.2;
      const netBottom = topTotalsBottom + netRowH;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      if (isNonGstCompactVariant) {
        const netMidY = topTotalsBottom + (outerBottom - topTotalsBottom) * 0.55;
        doc.text('Net Amount', rightX + 3, netMidY);
        doc.text(':', colonX, netMidY, { align: 'center' });
        doc.setFontSize(11);
        doc.text(fmt2(data.netAmount), margin + contentW - 3, netMidY, { align: 'right' });
      } else {
        doc.line(rightX, netBottom, margin + contentW, netBottom);
        doc.text('Net Amount', rightX + 3, topTotalsBottom + 5);
        doc.text(':', colonX, topTotalsBottom + 5, { align: 'center' });
        doc.setFontSize(11);
        doc.text(fmt2(data.netAmount), margin + contentW - 3, topTotalsBottom + 5, { align: 'right' });

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.text('Authorised Signatory', rightX + rightW / 2, netBottom + 4.5, { align: 'center' });
        if (data.from.signatureName) {
          doc.setFont('times', 'bold');
          doc.setFontSize(10.5);
          doc.text(data.from.signatureName, rightX + rightW / 2, outerBottom - 2.5, {
            align: 'center',
          });
        }
      }

      // Footer below outer box
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      if (data.from.invoiceFooter) {
        doc.text(data.from.invoiceFooter, margin, outerBottom + 3.5);
      }
      if (page.totalPages > 1) {
        doc.setFont('helvetica', 'bold');
        doc.text(
          `Page ${page.pageNumber} of ${page.totalPages}`,
          margin + contentW,
          outerBottom + 3.5,
          { align: 'right' }
        );
      }
    }
  });

  if (save) {
    doc.save(`${data.billNo || 'tax-invoice'}.pdf`);
  }
  return doc;
};
