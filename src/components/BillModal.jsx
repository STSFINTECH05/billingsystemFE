import React from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Printer, Download, X, Store } from 'lucide-react';

const formatCurrency = (val) => `₹${parseFloat(val || 0).toFixed(2)}`;
const formatPdfCurrency = (val) => `Rs. ${parseFloat(val || 0).toFixed(2)}`;

const BillModal = ({ invoice, warehouse, onClose }) => {
  if (!invoice) return null;

  const createdDate = invoice.created_at ? new Date(invoice.created_at) : new Date();
  const formattedDate = createdDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = createdDate.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const subtotal = parseFloat(invoice.subtotal || 0);
  const discount = parseFloat(invoice.discount_amount || 0);
  const taxRate = parseFloat(invoice.tax_rate || 0);
  const taxAmount = parseFloat(invoice.tax_amount || 0);
  const grandTotal = parseFloat(invoice.grand_total || 0);

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(15, 118, 110);
    doc.rect(14, 12, 12, 12, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('B', 20, 20.5, { align: 'center' });

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(16);
    doc.text('Balamurugan Supermarket', 30, 17);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    const branchLine = [warehouse?.name, warehouse?.location].filter(Boolean).join(' • ');
    if (branchLine) doc.text(branchLine, 30, 22);
    if (warehouse?.phone) doc.text(`Phone: ${warehouse.phone}`, 30, 26.5);

    // Invoice Meta on Top Right
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('TAX INVOICE / BILL', pageWidth - 14, 17, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`Bill No: ${invoice.invoice_number}`, pageWidth - 14, 22, { align: 'right' });
    doc.text(`Date: ${formattedDate}  ${formattedTime}`, pageWidth - 14, 26.5, { align: 'right' });

    doc.setDrawColor(226, 232, 240);
    doc.line(14, 32, pageWidth - 14, 32);

    // Customer & To Details
    let yPos = 39;
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text('Bill To / Customer Details:', 14, yPos);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    yPos += 5;
    doc.text(`Customer: ${invoice.customer_name || 'Walk-in Customer'}`, 14, yPos);
    if (invoice.customer_phone) {
      yPos += 4.5;
      doc.text(`Phone: ${invoice.customer_phone}`, 14, yPos);
    }

    if (invoice.to_details && String(invoice.to_details).trim()) {
      yPos += 5.5;
      doc.setFont('helvetica', 'bold');
      doc.text('To:', 14, yPos);
      doc.setFont('helvetica', 'normal');
      const wrappedTo = doc.splitTextToSize(String(invoice.to_details).trim(), pageWidth - 36);
      doc.text(wrappedTo, 22, yPos);
      yPos += wrappedTo.length * 4.5;
    }

    // Payment Meta on Right
    doc.setFont('helvetica', 'normal');
    doc.text(`Rate Tier: ${invoice.rate_type || 'REGULAR'}`, pageWidth - 14, 44, { align: 'right' });
    doc.text(
      `Payment: ${invoice.payment_method || 'CASH'} (${invoice.payment_status || 'PAID'})`,
      pageWidth - 14,
      48.5,
      { align: 'right' }
    );

    const tableStartY = Math.max(yPos + 6, 58);

    const rows = (invoice.items || []).map((item, idx) => [
      String(idx + 1),
      item.item_title,
      String(item.qty),
      formatPdfCurrency(item.applied_rate),
      formatPdfCurrency(item.line_total),
    ]);

    autoTable(doc, {
      startY: tableStartY,
      head: [['#', 'Product / Item', 'Qty', 'Rate', 'Total']],
      body: rows,
      theme: 'grid',
      headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 9.5 },
      bodyStyles: { fontSize: 9, textColor: [30, 41, 59] },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        2: { cellWidth: 18, halign: 'center' },
        3: { cellWidth: 32, halign: 'right' },
        4: { cellWidth: 34, halign: 'right' },
      },
      margin: { left: 14, right: 14 },
    });

    let summaryY = doc.lastAutoTable.finalY + 8;
    const labelX = pageWidth - 62;
    const valX = pageWidth - 14;

    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text('Subtotal:', labelX, summaryY);
    doc.text(formatPdfCurrency(subtotal), valX, summaryY, { align: 'right' });

    if (discount > 0) {
      summaryY += 5.5;
      doc.text('Discount:', labelX, summaryY);
      doc.text(`- ${formatPdfCurrency(discount)}`, valX, summaryY, { align: 'right' });
    }
    if (taxAmount > 0 || taxRate > 0) {
      summaryY += 5.5;
      doc.text(`Tax (${taxRate}%):`, labelX, summaryY);
      doc.text(formatPdfCurrency(taxAmount), valX, summaryY, { align: 'right' });
    }

    summaryY += 4;
    doc.setDrawColor(203, 213, 225);
    doc.line(labelX, summaryY, valX, summaryY);
    summaryY += 6.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text('Grand Total:', labelX, summaryY);
    doc.text(formatPdfCurrency(grandTotal), valX, summaryY, { align: 'right' });

    // Footer
    const footerY = summaryY + 14;
    doc.setDrawColor(226, 232, 240);
    doc.line(14, footerY - 5, pageWidth - 14, footerY - 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Thank you for shopping with Balamurugan Supermarket!', pageWidth / 2, footerY, {
      align: 'center',
    });

    doc.save(`${invoice.invoice_number || 'invoice'}.pdf`);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Modal Toolbar (Hidden when printing) */}
        <div className="no-print px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-semibold text-slate-900">Invoice Preview — {invoice.invoice_number}</h3>
            <p className="text-xs text-slate-500">Print-ready & PDF downloadable bill</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleDownloadPdf} className="btn-outline text-sm py-1.5 px-3">
              <Download size={15} />
              Download PDF
            </button>
            <button type="button" onClick={() => window.print()} className="btn-primary text-sm py-1.5 px-3">
              <Printer size={15} />
              Print Bill
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 transition"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="overflow-y-auto p-6 bg-white">
          <div id="printable-bill" className="bg-white text-slate-900 border border-slate-200 rounded-xl p-6 space-y-5">
            {/* Shop Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-brand-accent text-white flex items-center justify-center shrink-0">
                  <Store size={22} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Balamurugan Supermarket</h2>
                  <p className="text-sm text-slate-600">{warehouse?.name || 'Main Branch'}</p>
                  {(warehouse?.location || warehouse?.phone) && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      {[warehouse?.location, warehouse?.phone ? `Ph: ${warehouse.phone}` : ''].filter(Boolean).join(' • ')}
                    </p>
                  )}
                </div>
              </div>

              <div className="sm:text-right">
                <span className="inline-block bg-teal-50 text-brand-accent border border-teal-200 text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase">
                  Tax Invoice
                </span>
                <p className="font-bold text-slate-900 text-base mt-1.5">{invoice.invoice_number}</p>
                <p className="text-xs text-slate-500">
                  {formattedDate} • {formattedTime}
                </p>
              </div>
            </div>

            {/* Customer & To Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 rounded-lg p-4 border border-slate-200/80 text-sm">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Customer Details</p>
                <p className="font-semibold text-slate-900">{invoice.customer_name || 'Walk-in Customer'}</p>
                {invoice.customer_phone && <p className="text-slate-600 text-xs">Phone: {invoice.customer_phone}</p>}
                {invoice.to_details && String(invoice.to_details).trim() && (
                  <div className="pt-1.5 mt-1.5 border-t border-slate-200">
                    <span className="text-xs font-semibold text-slate-700 block mb-0.5">To:</span>
                    <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {invoice.to_details}
                    </p>
                  </div>
                )}
              </div>

              <div className="sm:text-right space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Payment Info</p>
                <p className="text-slate-700">
                  Method: <span className="font-semibold">{invoice.payment_method || 'CASH'}</span>
                </p>
                <p className="text-slate-700">
                  Status:{' '}
                  <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-semibold px-2 py-0.5 rounded">
                    {invoice.payment_status || 'PAID'}
                  </span>
                </p>
                <p className="text-xs text-slate-500">Price Tier: {invoice.rate_type || 'REGULAR'}</p>
              </div>
            </div>

            {/* Items Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-y border-slate-200 bg-slate-50 text-slate-600 text-xs uppercase">
                    <th className="py-2.5 px-2 text-center w-10">#</th>
                    <th className="py-2.5 px-2 text-left">Product Name</th>
                    <th className="py-2.5 px-2 text-center w-16">Qty</th>
                    <th className="py-2.5 px-2 text-right w-24">Rate</th>
                    <th className="py-2.5 px-2 text-right w-28">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(invoice.items || []).map((item, i) => (
                    <tr key={i}>
                      <td className="py-2.5 px-2 text-center text-slate-500">{i + 1}</td>
                      <td className="py-2.5 px-2 font-medium text-slate-800">{item.item_title}</td>
                      <td className="py-2.5 px-2 text-center text-slate-700">{item.qty}</td>
                      <td className="py-2.5 px-2 text-right text-slate-700">{formatCurrency(item.applied_rate)}</td>
                      <td className="py-2.5 px-2 text-right font-semibold text-slate-900">
                        {formatCurrency(item.line_total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Breakdown */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pt-3 border-t border-slate-200">
              <div className="text-xs text-slate-500 space-y-1">
                <p>Items Count: {(invoice.items || []).reduce((acc, i) => acc + parseInt(i.qty || 0, 10), 0)}</p>
                {invoice.notes && <p className="italic">Note: {invoice.notes}</p>}
                {invoice.photo_url && (
                  <img src={invoice.photo_url} alt="Bill attachment" className="max-h-20 rounded border border-slate-200 mt-2" />
                )}
              </div>

              <div className="w-full sm:w-64 space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>- {formatCurrency(discount)}</span>
                  </div>
                )}
                {(taxAmount > 0 || taxRate > 0) && (
                  <div className="flex justify-between text-slate-600">
                    <span>Tax ({taxRate}%)</span>
                    <span>{formatCurrency(taxAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Grand Total</span>
                  <span>{formatCurrency(grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-dashed border-slate-300 text-center text-xs text-slate-500">
              <p className="font-medium text-slate-700">Thank you for shopping with Balamurugan Supermarket!</p>
              <p className="mt-0.5">Goods once sold will be exchanged as per store policy with valid bill.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillModal;
