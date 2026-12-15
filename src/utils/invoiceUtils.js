const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

const twoDigitsToWords = (num) => {
  if (num === 0) return '';
  if (num < 20) return ONES[num];
  const t = Math.floor(num / 10);
  const o = num % 10;
  return `${TENS[t]}${o ? ' ' + ONES[o] : ''}`.trim();
};

const threeDigitsToWords = (num) => {
  const h = Math.floor(num / 100);
  const rem = num % 100;
  const parts = [];
  if (h > 0) parts.push(`${ONES[h]} Hundred`);
  if (rem > 0) parts.push(twoDigitsToWords(rem));
  return parts.join(' ').trim();
};

const integerToIndianWords = (n) => {
  if (n === 0) return 'Zero';
  const parts = [];
  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  const lakh = Math.floor(n / 100000);
  n %= 100000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;

  if (crore > 0) parts.push(`${integerToIndianWords(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (n > 0) parts.push(threeDigitsToWords(n));

  return parts.join(' ').replace(/\s+/g, ' ').trim();
};

export const amountInWordsIndian = (amount) => {
  const num = Math.abs(Number(amount || 0));
  if (!Number.isFinite(num)) return 'Rupees Zero Only.';
  const totalPaise = Math.round(num * 100);
  const rupees = Math.floor(totalPaise / 100);
  const paise = totalPaise % 100;

  const rupeeWords = integerToIndianWords(rupees);
  if (paise > 0) {
    return `Rupees ${rupeeWords} and ${twoDigitsToWords(paise)} Paise Only.`;
  }
  return `Rupees ${rupeeWords} Only.`;
};

export const fmt2 = (val) => {
  const n = Number(val || 0);
  if (!Number.isFinite(n)) return '0.00';
  const normalized = Math.abs(n) < 0.005 ? 0 : n;
  return normalized.toFixed(2);
};

export const fmtSigned2 = (val) => {
  const n = Number(val || 0);
  if (!Number.isFinite(n) || Math.abs(n) < 0.005) return '0.00';
  return n.toFixed(2);
};

export const fmtGstPct = (val) => {
  const n = Number(val || 0);
  if (!Number.isFinite(n) || n <= 0) return '';
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
};

export const formatInvoiceDate = (dateInput) => {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

export const computeInvoiceDisplayData = (invoice, warehouse, settings) => {
  const snap = invoice?.business_snapshot && typeof invoice.business_snapshot === 'object'
    ? invoice.business_snapshot
    : null;
  const activeSettings = snap || settings || {};

  const businessName = (activeSettings.business_name || '').trim() || warehouse?.name || '';
  const address = (activeSettings.address || '').trim() || (snap ? '' : (warehouse?.location || ''));
  const cityStatePin = (activeSettings.city_state_pin || '').trim();
  const mobile = (activeSettings.mobile || '').trim() || (snap ? '' : (warehouse?.phone || ''));
  const email = (activeSettings.email || '').trim();
  const gstin = (activeSettings.gstin || '').trim();
  const logoUrl = activeSettings.logo_url || '';
  const signatureName = (activeSettings.signature_name || '').trim() || businessName;
  const invoiceFooter = (activeSettings.invoice_footer || '').trim();
  const orientation = activeSettings.paper_orientation === 'portrait' ? 'portrait' : 'landscape';

  const bank = {
    holder: (activeSettings.bank_holder || '').trim(),
    accountNo: (activeSettings.bank_account_no || '').trim(),
    ifsc: (activeSettings.bank_ifsc || '').trim(),
    micr: (activeSettings.bank_micr || '').trim(),
    bankName: (activeSettings.bank_name || '').trim(),
    branch: (activeSettings.bank_branch || '').trim(),
  };
  const hasBankDetails = Boolean(
    bank.holder || bank.accountNo || bank.ifsc || bank.micr || bank.bankName || bank.branch
  );

  const rawItems = Array.isArray(invoice?.items) ? invoice.items : [];
  const hasPerItemGst = rawItems.some((item) => Number(item.gst_percent || 0) > 0);
  const storedTaxAmount = Number(invoice?.tax_amount || 0);
  const storedTaxRate = Number(invoice?.tax_rate || 0);
  const isGstBill =
    invoice?.is_gst_invoice !== undefined && invoice?.is_gst_invoice !== null
      ? Boolean(invoice.is_gst_invoice)
      : (activeSettings.gst_enabled !== undefined ? Boolean(activeSettings.gst_enabled) : true) ||
        hasPerItemGst ||
        storedTaxAmount > 0;

  const isInterState = Boolean(invoice?.is_inter_state);

  const rows = rawItems.map((item, idx) => {
    const qty = parseInt(item.qty || 0, 10) || 0;
    const freeQty = parseInt(item.free_qty || 0, 10) || 0;
    const rate = Number(item.applied_rate || 0);
    const netRate = item.net_rate !== null && item.net_rate !== undefined ? Number(item.net_rate) : rate;
    const lineTotal = Number(item.line_total ?? netRate * qty);
    const gstPct = Number(item.gst_percent || 0);
    const discPct = Number(item.disc_percent || 0);
    const taxable =
      item.taxable_amount !== null && item.taxable_amount !== undefined
        ? Number(item.taxable_amount)
        : (gstPct > 0 ? lineTotal / (1 + gstPct / 100) : lineTotal);
    const mrp = item.mrp !== null && item.mrp !== undefined && Number(item.mrp) > 0 ? fmt2(item.mrp) : '';
    const caseCount = parseInt(item.case_count || 0, 10) || 0;
    const pcsCount =
      item.pcs_count !== null && item.pcs_count !== undefined
        ? parseInt(item.pcs_count, 10) || 0
        : qty;

    return {
      no: idx + 1,
      title: String(item.item_title || ''),
      hsn: item.hsn_code ? String(item.hsn_code) : '',
      mrp,
      casePcs: `${caseCount}  -  ${pcsCount}`,
      caseCount,
      qty,
      qtyText: `${qty}  Pcs`,
      free: freeQty > 0 ? String(freeQty) : '',
      rate: fmt2(rate),
      discPct: discPct > 0 ? fmt2(discPct) : '',
      taxableAmount: fmt2(taxable),
      taxableRaw: taxable,
      gstPct: fmtGstPct(gstPct),
      gstRaw: gstPct,
      netRate: fmt2(netRate),
      amount: fmt2(lineTotal),
      amountRaw: lineTotal,
    };
  });

  // GST Slab summary strictly from existing stored engine values
  const FIXED_SLABS = [5, 12, 18, 28];
  const slabMap = new Map(FIXED_SLABS.map((s) => [s, { slab: s, taxable: 0, cgst: 0, sgst: 0, igst: 0 }]));

  if (isGstBill) {
    if (hasPerItemGst) {
      rows.forEach((r) => {
        const g = r.gstRaw;
        if (g <= 0) return;
        const tax = Math.max(0, r.amountRaw - r.taxableRaw);
        const key = FIXED_SLABS.includes(g) ? g : g;
        if (!slabMap.has(key)) {
          slabMap.set(key, { slab: key, taxable: 0, cgst: 0, sgst: 0, igst: 0 });
        }
        const entry = slabMap.get(key);
        entry.taxable += r.taxableRaw;
        if (isInterState) {
          entry.igst += tax;
        } else {
          const half = Math.round((tax / 2) * 100) / 100;
          entry.cgst += half;
          entry.sgst += Math.max(0, tax - half);
        }
      });
    } else if (storedTaxAmount > 0 && storedTaxRate > 0) {
      const taxableBase = Math.max(
        0,
        Number(invoice?.subtotal || 0) - Number(invoice?.discount_amount || 0)
      );
      if (!slabMap.has(storedTaxRate)) {
        slabMap.set(storedTaxRate, { slab: storedTaxRate, taxable: 0, cgst: 0, sgst: 0, igst: 0 });
      }
      const entry = slabMap.get(storedTaxRate);
      entry.taxable += taxableBase;
      if (isInterState) {
        entry.igst += storedTaxAmount;
      } else {
        const half = Math.round((storedTaxAmount / 2) * 100) / 100;
        entry.cgst += half;
        entry.sgst += Math.max(0, storedTaxAmount - half);
      }
    }
  }

  const gstSlabs = Array.from(slabMap.values()).map((entry) => ({
    label: `${entry.slab}%`,
    taxable: entry.taxable > 0 ? fmt2(entry.taxable) : '',
    cgst: entry.cgst > 0 ? fmt2(entry.cgst) : '',
    sgst: entry.sgst > 0 ? fmt2(entry.sgst) : '',
    igst: entry.igst > 0 ? fmt2(entry.igst) : '',
    taxableRaw: entry.taxable,
    cgstRaw: entry.cgst,
    sgstRaw: entry.sgst,
    igstRaw: entry.igst,
  }));

  const gstTotals = gstSlabs.reduce(
    (acc, s) => ({
      taxable: acc.taxable + s.taxableRaw,
      cgst: acc.cgst + s.cgstRaw,
      sgst: acc.sgst + s.sgstRaw,
      igst: acc.igst + s.igstRaw,
    }),
    { taxable: 0, cgst: 0, sgst: 0, igst: 0 }
  );

  const totalQty = rows.reduce((sum, r) => sum + r.qty, 0);
  const totalCases = rows.reduce((sum, r) => sum + r.caseCount, 0);
  const cashDiscount = Number(invoice?.cash_discount ?? invoice?.discount_amount ?? 0);

  const engineGrandTotal = Number(invoice?.grand_total ?? 0);
  const netAmount =
    invoice?.net_amount !== null && invoice?.net_amount !== undefined
      ? Number(invoice.net_amount)
      : Math.round(engineGrandTotal);
  const roundOff =
    invoice?.round_off !== null && invoice?.round_off !== undefined
      ? Number(invoice.round_off)
      : Number((netAmount - engineGrandTotal).toFixed(2));

  const toLines = String(invoice?.to_details || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return {
    billNo: invoice?.invoice_number || '',
    dateStr: formatInvoiceDate(invoice?.created_at),
    area: (invoice?.area || '').trim(),
    from: {
      name: businessName,
      logoUrl,
      address,
      cityStatePin,
      mobile,
      email,
      gstin,
      signatureName,
      invoiceFooter,
    },
    to: {
      name: (invoice?.customer_name || '').trim() || 'Walk-in Customer',
      addressLines: toLines,
      phone: (invoice?.customer_phone || '').trim(),
      gstin: (invoice?.customer_gstin || '').trim(),
    },
    isGstBill,
    isInterState,
    orientation,
    rows,
    totalQty,
    totalCases,
    cashDiscount,
    totalAmount: engineGrandTotal,
    roundOff,
    netAmount,
    amountInWords: amountInWordsIndian(netAmount),
    gstSlabs,
    gstTotals,
    bank,
    hasBankDetails,
  };
};

export const paginateInvoiceItems = (rows, orientation = 'landscape', isGstBill = true) => {
  const isLandscape = orientation !== 'portrait';
  const charsPerLine = isLandscape
    ? (isGstBill ? 30 : 44)
    : (isGstBill ? 18 : 28);

  const nonFinalLineCap = isLandscape ? 23 : 36;
  const finalLineCap = isLandscape ? 12 : 24;

  const estimateRowLines = (row) => {
    const titleLen = String(row.title || '').length;
    return Math.max(1, Math.ceil(titleLen / charsPerLine));
  };

  if (rows.length === 0) {
    return [{ items: [], isLast: true, pageNumber: 1, totalPages: 1 }];
  }

  const pages = [];
  let currentItems = [];
  let currentLines = 0;

  rows.forEach((row) => {
    const lines = estimateRowLines(row);
    if (currentItems.length > 0 && currentLines + lines > nonFinalLineCap) {
      pages.push({ items: currentItems, lines: currentLines });
      currentItems = [row];
      currentLines = lines;
    } else {
      currentItems.push(row);
      currentLines += lines;
    }
  });

  if (currentItems.length > 0) {
    pages.push({ items: currentItems, lines: currentLines });
  }

  // Ensure the final page has room for the summary block without overflowing
  const lastPage = pages[pages.length - 1];
  if (lastPage.lines > finalLineCap) {
    const keepItems = [];
    const overflowItems = [];
    let accLines = 0;
    lastPage.items.forEach((row) => {
      const lines = estimateRowLines(row);
      if (keepItems.length > 0 && accLines + lines > finalLineCap) {
        overflowItems.push(row);
      } else if (lines > finalLineCap && keepItems.length === 0) {
        keepItems.push(row);
        accLines += lines;
      } else {
        keepItems.push(row);
        accLines += lines;
      }
    });
    if (overflowItems.length > 0) {
      pages[pages.length - 1] = { items: keepItems, lines: accLines };
      pages.push({
        items: overflowItems,
        lines: overflowItems.reduce((s, r) => s + estimateRowLines(r), 0),
      });
    } else {
      // Single oversized page fallback: add dedicated summary page if needed
      pages.push({ items: [], lines: 0 });
    }
  }

  const totalPages = pages.length;
  return pages.map((p, idx) => ({
    items: p.items,
    pageNumber: idx + 1,
    totalPages,
    isLast: idx === totalPages - 1,
  }));
};
