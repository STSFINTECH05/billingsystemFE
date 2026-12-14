import { jsPDF } from 'jspdf';
import {
  computeInvoiceDisplayData,
  paginateInvoiceItems,
  fmt2,
  fmtSigned2,
} from './invoiceUtils.js';

const COL_RATIOS_GST_LANDSCAPE = [
  0.035, 0.255, 0.075, 0.065, 0.075, 0.070, 0.045, 0.070, 0.055, 0.085, 0.050, 0.060, 0.060,
];
const COL_RATIOS_NONGST_LANDSCAPE = [
  0.040, 0.350, 0.080, 0.070, 0.080, 0.075, 0.050, 0.075, 0.060, 0.060, 0.060,
];
const COL_RATIOS_GST_PORTRAIT = [
  0.035, 0.210, 0.075, 0.065, 0.075, 0.070, 0.045, 0.070, 0.055, 0.090, 0.055, 0.075, 0.085,
];
const COL_RATIOS_NONGST_PORTRAIT = [
  0.040, 0.315, 0.080, 0.070, 0.080, 0.075, 0.050, 0.075, 0.060, 0.075, 0.080,
];

const drawTextAligned = (doc, text, x, y, width, align = 'left', pad = 1.2) => {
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

  const ratios = isLandscape
    ? (data.isGstBill ? COL_RATIOS_GST_LANDSCAPE : COL_RATIOS_NONGST_LANDSCAPE)
    : (data.isGstBill ? COL_RATIOS_GST_PORTRAIT : COL_RATIOS_NONGST_PORTRAIT);
  const colWidths = ratios.map((r) => r * contentW);

  const colDefs = data.isGstBill
    ? [
        { h1: 'No', h2: '', align: 'center', key: 'no' },
        { h1: 'Item Name', h2: '', align: 'left', key: 'title' },
        { h1: 'HSN', h2: 'Code', align: 'center', key: 'hsn' },
        { h1: 'MRP', h2: '', align: 'right', key: 'mrp' },
        { h1: 'Case -', h2: 'Pcs', align: 'center', key: 'casePcs' },
        { h1: 'Qty', h2: '', align: 'right', key: 'qtyText' },
        { h1: 'Free', h2: '', align: 'right', key: 'free' },
        { h1: 'Rate', h2: '', align: 'right', key: 'rate' },
        { h1: 'Disc.', h2: '%', align: 'right', key: 'discPct' },
        { h1: 'Taxable', h2: 'Amount', align: 'right', key: 'taxableAmount' },
        { h1: 'GST', h2: '%', align: 'right', key: 'gstPct' },
        { h1: 'Net', h2: 'Rate', align: 'right', key: 'netRate' },
        { h1: 'Amount', h2: '', align: 'right', key: 'amount' },
      ]
    : [
        { h1: 'No', h2: '', align: 'center', key: 'no' },
        { h1: 'Item Name', h2: '', align: 'left', key: 'title' },
        { h1: 'HSN', h2: 'Code', align: 'center', key: 'hsn' },
        { h1: 'MRP', h2: '', align: 'right', key: 'mrp' },
        { h1: 'Case -', h2: 'Pcs', align: 'center', key: 'casePcs' },
        { h1: 'Qty', h2: '', align: 'right', key: 'qtyText' },
        { h1: 'Free', h2: '', align: 'right', key: 'free' },
        { h1: 'Rate', h2: '', align: 'right', key: 'rate' },
        { h1: 'Disc.', h2: '%', align: 'right', key: 'discPct' },
        { h1: 'Net', h2: 'Rate', align: 'right', key: 'netRate' },
        { h1: 'Amount', h2: '', align: 'right', key: 'amount' },
      ];

  doc.setDrawColor(0, 0, 0);
  doc.setTextColor(0, 0, 0);
  doc.setLineWidth(0.25);

  pages.forEach((page, pIdx) => {
    if (pIdx > 0) doc.addPage();

    // A. Title row above outer box
    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    doc.text('TAX INVOICE', pageW / 2, margin + 3.5, { align: 'center' });

    const outerTop = margin + 5.5;
    const footerReserve = 4.5;
    const outerBottom = pageH - margin - footerReserve;
    const outerH = outerBottom - outerTop;

    // Outer box
    doc.rect(margin, outerTop, contentW, outerH);

    // B. Header box (FROM | TO)
    const halfW = contentW / 2;
    const midX = margin + halfW;

    // Calculate required header height cleanly
    const fromLines = [
      data.from.address,
      data.from.cityStatePin,
      [data.from.mobile ? `Mob. : ${data.from.mobile}` : '', data.from.email ? `Email: ${data.from.email}` : '']
        .filter(Boolean)
        .join('  '),
      data.from.gstin ? `GST : ${data.from.gstin}` : '',
    ].filter(Boolean);

    const toBodyLines = [
      ...data.to.addressLines,
      data.to.phone ? `Mob. : ${data.to.phone}` : '',
    ].filter(Boolean);

    const maxHeaderLines = Math.max(fromLines.length + 1, toBodyLines.length + 2);
    const headerH = Math.max(isLandscape ? 23 : 27, 7 + maxHeaderLines * 3.8);

    doc.line(margin, outerTop + headerH, margin + contentW, outerTop + headerH);
    doc.line(midX, outerTop, midX, outerTop + headerH);

    // FROM side
    let fromTextX = margin + 2.5;
    if (data.from.logoUrl && data.from.logoUrl.startsWith('data:image/')) {
      try {
        const imgFormat = data.from.logoUrl.includes('png') ? 'PNG' : 'JPEG';
        doc.addImage(data.from.logoUrl, imgFormat, margin + 2.5, outerTop + 2.5, 13, 13);
        fromTextX = margin + 17.5;
      } catch {
        fromTextX = margin + 2.5;
      }
    }

    let fy = outerTop + 5.5;
    if (data.from.name) {
      doc.setFont('times', 'bold');
      doc.setFontSize(12);
      const nameWrapped = doc.splitTextToSize(data.from.name, midX - fromTextX - 2);
      doc.text(nameWrapped, fromTextX, fy);
      fy += nameWrapped.length * 4.2;
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    fromLines.forEach((line, idx) => {
      if (line.startsWith('GST :')) doc.setFont('helvetica', 'bold');
      else doc.setFont('helvetica', 'normal');
      const wrapped = doc.splitTextToSize(line, midX - fromTextX - 2);
      doc.text(wrapped, fromTextX, fy);
      fy += wrapped.length * 3.5;
      if (idx === fromLines.length - 1) doc.setFont('helvetica', 'normal');
    });

    // TO side
    let ty = outerTop + 5.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('To.', midX + 2.5, ty);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const toNameWrapped = doc.splitTextToSize(data.to.name, halfW - 12);
    doc.text(toNameWrapped, midX + 9.5, ty);
    ty += toNameWrapped.length * 3.8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    toBodyLines.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, halfW - 12);
      doc.text(wrapped, midX + 9.5, ty);
      ty += wrapped.length * 3.5;
    });

    if (data.to.gstin) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(`GST: ${data.to.gstin}`, margin + contentW - 2.5, outerTop + headerH - 2, {
        align: 'right',
      });
    }

    // C. Bill Info Row (Bill No | Date | Area)
    const billRowTop = outerTop + headerH;
    const billRowH = 6;
    doc.line(margin, billRowTop + billRowH, margin + contentW, billRowTop + billRowH);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(`Bill No. : ${data.billNo}`, margin + 2.5, billRowTop + 4.2);
    doc.text(`Date: ${data.dateStr}`, margin + contentW / 2, billRowTop + 4.2, { align: 'center' });
    doc.text(`Area : ${data.area}`, margin + contentW - 2.5, billRowTop + 4.2, { align: 'right' });

    // Determine bottom boundary of Product Table
    const summaryH = page.isLast ? (isLandscape ? 50 : 54) : 7;
    const tableTop = billRowTop + billRowH;
    const tableBottom = outerBottom - summaryH;
    const theadH = 8.5;

    // Draw table header row
    doc.line(margin, tableTop + theadH, margin + contentW, tableTop + theadH);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isLandscape ? 7.5 : 6.8);

    let cx = margin;
    colDefs.forEach((col, i) => {
      const w = colWidths[i];
      if (i > 0) {
        // Full-height vertical border from tableTop to tableBottom
        doc.line(cx, tableTop, cx, tableBottom);
      }
      if (col.h2) {
        drawTextAligned(doc, col.h1, cx, tableTop + 3.6, w, col.align, 1);
        drawTextAligned(doc, col.h2, cx, tableTop + 7.0, w, col.align, 1);
      } else {
        drawTextAligned(doc, col.h1, cx, tableTop + 5.2, w, col.align, 1);
      }
      cx += w;
    });

    // Draw product rows
    let ry = tableTop + theadH + 3.6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(isLandscape ? 8 : 7.2);
    const lineH = isLandscape ? 3.6 : 3.4;

    page.items.forEach((row) => {
      const titleColIdx = 1;
      const titleMaxW = colWidths[titleColIdx] - 2.4;
      const wrappedTitle = doc.splitTextToSize(String(row.title || ''), titleMaxW);
      const rowLines = Math.max(1, wrappedTitle.length);

      let colX = margin;
      colDefs.forEach((col, cIdx) => {
        const w = colWidths[cIdx];
        if (cIdx === titleColIdx) {
          doc.text(wrappedTitle, colX + 1.2, ry);
        } else {
          drawTextAligned(doc, row[col.key], colX, ry, w, col.align, 1.2);
        }
        colX += w;
      });

      ry += rowLines * lineH + 1.2;
    });

    // Bottom separator above summary or continuation footer
    doc.line(margin, tableBottom, margin + contentW, tableBottom);

    if (!page.isLast) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text(`Continued....${page.pageNumber}`, margin + 2.5, tableBottom + 4.8);
      doc.text(
        `Page ${page.pageNumber} of ${page.totalPages}`,
        margin + contentW - 2.5,
        tableBottom + 4.8,
        { align: 'right' }
      );
    } else {
      // E. Summary Block
      const row1H = 5.8;
      const row2H = 5.8;
      const wordsBottom = tableBottom + row1H;
      const qtyBottom = wordsBottom + row2H;

      doc.line(margin, wordsBottom, margin + contentW, wordsBottom);
      doc.line(margin, qtyBottom, margin + contentW, qtyBottom);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.text(data.amountInWords, margin + 2.5, tableBottom + 4.1);

      doc.text(
        `Total Qty => ${data.totalQty}      Tot.Case => ${data.totalCases}      C.Disc. => ${fmt2(data.cashDiscount)}`,
        margin + 2.5,
        wordsBottom + 4.1
      );

      // 3-Column Bottom Grid
      const gridTop = qtyBottom;
      const gridBottom = outerBottom;
      const gridH = gridBottom - gridTop;

      const gstBoxW = contentW * 0.39;
      const bankBoxW = contentW * 0.29;
      const totalsBoxW = contentW - gstBoxW - bankBoxW;

      const bankLeft = margin + gstBoxW;
      const totalsLeft = bankLeft + bankBoxW;

      doc.line(bankLeft, gridTop, bankLeft, gridBottom);
      doc.line(totalsLeft, gridTop, totalsLeft, gridBottom);

      // Left-bottom: GST Summary Table
      if (data.isGstBill) {
        const gCols = data.isInterState
          ? [0.22, 0.44, 0.34]
          : [0.18, 0.36, 0.23, 0.23];
        const gWidths = gCols.map((r) => r * gstBoxW);
        const gHeaders = data.isInterState
          ? ['GST', 'Taxable Amount', 'IGST']
          : ['GST', 'Taxable Amount', 'CGST', 'SGST'];

        const rowCount = data.gstSlabs.length + 2; // header + slabs + TOTAL
        const gRowH = gridH / rowCount;

        // Vertical lines in GST table
        let gx = margin;
        for (let i = 0; i < gWidths.length - 1; i++) {
          gx += gWidths[i];
          doc.line(gx, gridTop, gx, gridBottom);
        }

        // Horizontal lines & header
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        let hx = margin;
        gHeaders.forEach((h, i) => {
          drawTextAligned(doc, h, hx, gridTop + gRowH * 0.7, gWidths[i], i === 0 ? 'left' : 'right', 1.2);
          hx += gWidths[i];
        });
        doc.line(margin, gridTop + gRowH, margin + gstBoxW, gridTop + gRowH);

        // Slab rows
        doc.setFont('helvetica', 'normal');
        data.gstSlabs.forEach((slab, idx) => {
          const yRowTop = gridTop + gRowH * (idx + 1);
          const yText = yRowTop + gRowH * 0.7;
          let sx = margin;
          const vals = data.isInterState
            ? [slab.label, slab.taxable, slab.igst]
            : [slab.label, slab.taxable, slab.cgst, slab.sgst];
          vals.forEach((v, ci) => {
            drawTextAligned(doc, v, sx, yText, gWidths[ci], ci === 0 ? 'left' : 'right', 1.2);
            sx += gWidths[ci];
          });
          doc.line(margin, yRowTop + gRowH, margin + gstBoxW, yRowTop + gRowH);
        });

        // TOTAL row
        const totRowTop = gridTop + gRowH * (data.gstSlabs.length + 1);
        doc.setFont('helvetica', 'bold');
        let tx = margin;
        const totVals = data.isInterState
          ? [
              'TOTAL',
              data.gstTotals.taxable > 0 ? fmt2(data.gstTotals.taxable) : '',
              data.gstTotals.igst > 0 ? fmt2(data.gstTotals.igst) : '',
            ]
          : [
              'TOTAL',
              data.gstTotals.taxable > 0 ? fmt2(data.gstTotals.taxable) : '',
              data.gstTotals.cgst > 0 ? fmt2(data.gstTotals.cgst) : '',
              data.gstTotals.sgst > 0 ? fmt2(data.gstTotals.sgst) : '',
            ];
        totVals.forEach((v, ci) => {
          drawTextAligned(doc, v, tx, totRowTop + gRowH * 0.7, gWidths[ci], ci === 0 ? 'left' : 'right', 1.2);
          tx += gWidths[ci];
        });
      }

      // Middle-bottom: BANK DETAILS (only if configured)
      if (data.hasBankDetails) {
        let by = gridTop + 4;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.text('BANK DETAILS', bankLeft + 2, by);
        doc.line(bankLeft + 2, by + 0.6, bankLeft + 21, by + 0.6);
        by += 4;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.2);
        const bankLines = [
          data.bank.bankName ? `Bank : ${data.bank.bankName}` : '',
          data.bank.holder ? `Holder : ${data.bank.holder}` : '',
          data.bank.accountNo ? `Ac/No : ${data.bank.accountNo}` : '',
          data.bank.ifsc ? `IFSC Code : ${data.bank.ifsc}` : '',
          data.bank.micr ? `MICR Code : ${data.bank.micr}` : '',
          data.bank.branch ? `Branch : ${data.bank.branch}` : '',
        ].filter(Boolean);
        bankLines.forEach((bl) => {
          const wrapped = doc.splitTextToSize(bl, bankBoxW - 4);
          doc.text(wrapped, bankLeft + 2, by);
          by += wrapped.length * 3.4;
        });
      }

      // Right-bottom: Stacked totals & Authorised Signatory
      const totLineH = 5.5;
      const netLineH = 6.8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text('Total Amount', totalsLeft + 2.5, gridTop + 3.9);
      doc.setFont('helvetica', 'bold');
      doc.text(fmt2(data.totalAmount), margin + contentW - 2.5, gridTop + 3.9, { align: 'right' });
      doc.line(totalsLeft, gridTop + totLineH, margin + contentW, gridTop + totLineH);

      doc.setFont('helvetica', 'normal');
      doc.text('Rounded Off', totalsLeft + 2.5, gridTop + totLineH + 3.9);
      doc.setFont('helvetica', 'bold');
      doc.text(fmtSigned2(data.roundOff), margin + contentW - 2.5, gridTop + totLineH + 3.9, {
        align: 'right',
      });
      doc.line(totalsLeft, gridTop + totLineH * 2, margin + contentW, gridTop + totLineH * 2);

      const netTop = gridTop + totLineH * 2;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.text('NET AMOUNT', totalsLeft + 2.5, netTop + 4.7);
      doc.text(fmt2(data.netAmount), margin + contentW - 2.5, netTop + 4.7, { align: 'right' });
      doc.line(totalsLeft, netTop + netLineH, margin + contentW, netTop + netLineH);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('Authorised Signatory', margin + contentW - 2.5, netTop + netLineH + 4, {
        align: 'right',
      });
      if (data.from.signatureName) {
        doc.setFontSize(8.5);
        doc.text(data.from.signatureName, margin + contentW - 2.5, gridBottom - 2.5, {
          align: 'right',
        });
      }

      // Footer below outer box
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      if (data.from.invoiceFooter) {
        doc.text(data.from.invoiceFooter, margin, outerBottom + 3.5);
      }
      doc.setFont('helvetica', 'bold');
      doc.text(
        `Page ${page.pageNumber} of ${page.totalPages}`,
        margin + contentW,
        outerBottom + 3.5,
        { align: 'right' }
      );
    }
  });

  if (save) {
    doc.save(`${data.billNo || 'tax-invoice'}.pdf`);
  }
  return doc;
};
