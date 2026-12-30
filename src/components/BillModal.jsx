import React, { useEffect, useState, useRef } from 'react';
import api from '../api';
import TaxInvoiceDocument from './TaxInvoiceDocument';
import { exportInvoicePdf } from '../utils/invoicePdf';
import { Printer, Download, X } from 'lucide-react';

const BillModal = ({ invoice, warehouse, onClose, initialAction = null }) => {
  const [settings, setSettings] = useState(null);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const triggeredForRef = useRef(null);

  useEffect(() => {
    if (!invoice) {
      triggeredForRef.current = null;
      return;
    }
    let active = true;
    setLoadingSettings(true);
    api
      .get('/settings')
      .then((res) => {
        if (active) setSettings(res.data);
      })
      .catch(() => {
        if (active) setSettings({});
      })
      .finally(() => {
        if (active) setLoadingSettings(false);
      });
    return () => {
      active = false;
    };
  }, [invoice]);

  const effectiveOrientation =
    invoice?.business_snapshot?.paper_orientation ||
    settings?.paper_orientation ||
    'landscape';

  // Inject dynamic @page size matching admin paper orientation while preview is open
  useEffect(() => {
    if (!invoice) return;
    const style = document.createElement('style');
    style.id = 'dynamic-invoice-page-orientation';
    style.innerHTML = `@media print { @page { size: A4 ${effectiveOrientation === 'portrait' ? 'portrait' : 'landscape'}; margin: 8mm; } }`;
    document.head.appendChild(style);
    return () => {
      const existing = document.getElementById('dynamic-invoice-page-orientation');
      if (existing) existing.remove();
    };
  }, [invoice, effectiveOrientation]);

  useEffect(() => {
    if (!invoice || loadingSettings || !initialAction || settings === null) return;
    const key = `${invoice.id || invoice.invoice_number}-${initialAction}`;
    if (triggeredForRef.current === key) return;
    triggeredForRef.current = key;

    if (initialAction === 'pdf') {
      exportInvoicePdf(invoice, warehouse, settings);
    } else if (initialAction === 'print') {
      const timer = setTimeout(() => window.print(), 180);
      return () => clearTimeout(timer);
    }
  }, [invoice, loadingSettings, initialAction, settings, warehouse]);

  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    exportInvoicePdf(invoice, warehouse, settings);
  };

  return (
    <div className="fixed inset-0 bg-[#07080B]/80 backdrop-blur-sm flex items-center justify-center z-50 p-3">
      <div className="bg-[#15181E] rounded-xl shadow-2xl w-full max-w-[96vw] max-h-[95vh] flex flex-col overflow-hidden border border-[#E5C158]/30">
        {/* Modal Toolbar (Hidden when printing) */}
        <div className="no-print px-5 py-3 bg-[#0F1115] border-b border-[#E5C158]/25 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="font-semibold text-[#F6F4EF] text-sm">
              Invoice Preview — {invoice.invoice_number}
            </h3>
            <p className="text-xs text-[#A3A8B4]">
              A4 {effectiveOrientation === 'portrait' ? 'Portrait' : 'Landscape'} • Tax Invoice Format
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handlePrint} className="btn-primary text-xs py-1.5 px-3">
              <Printer size={14} />
              Print
            </button>
            <button type="button" onClick={handleDownloadPdf} className="btn-outline text-xs py-1.5 px-3">
              <Download size={14} />
              Download PDF
            </button>
            <button type="button" onClick={onClose} className="btn-outline text-xs py-1.5 px-3">
              <X size={14} />
              Close Preview
            </button>
          </div>
        </div>

        {/* Scrollable Preview Sheet */}
        <div className="overflow-auto p-4 sm:p-6 flex-1 bg-slate-200/70">
          {loadingSettings ? (
            <div className="py-20 text-center text-sm text-slate-600">Loading invoice preview...</div>
          ) : (
            <div id="printable-bill" className="inline-block min-w-full">
              <TaxInvoiceDocument invoice={invoice} warehouse={warehouse} settings={settings} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BillModal;
