import React, { useState, useEffect, useContext, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { WarehouseContext } from '../context/WarehouseContext';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import BillModal from '../components/BillModal';
import BillDetailModal from '../components/BillDetailModal';
import { ApprovalStatusBadge } from '../utils/approvalStatus';
import {
  Package,
  PlusCircle,
  Receipt,
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  Sparkles,
  Send,
  Edit3,
  Eye,
  Lock,
  AlertTriangle,
  FileCheck2,
} from 'lucide-react';

const BASE_CATEGORIES = ['All', 'Groceries', 'Beverages', 'Stationery', 'Electronics', 'Apparel', 'General'];
const MAX_TO_WORDS = 200;

const countWords = (text) => {
  const trimmed = String(text || '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
};

const isGenericProductName = (title) => /^Product\s+[A-Za-z0-9_-]+$/i.test(String(title || '').trim());

const POS = () => {
  const { activeWarehouse } = useContext(WarehouseContext);
  const { user } = useContext(AuthContext);
  const { refreshNotifications, showToast } = useContext(NotificationContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const searchInputRef = useRef(null);

  const isStaff = Boolean(user && user.role !== 'ADMIN');
  const editBillIdParam = searchParams.get('editBillId');

  const [invoices, setInvoices] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  // POS Billing State
  const [rateType, setRateType] = useState('REGULAR');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerArea, setCustomerArea] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [isInterState, setIsInterState] = useState(false);
  const [toDetails, setToDetails] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [discountAmount, setDiscountAmount] = useState('');
  const [taxRate, setTaxRate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [submitting, setSubmitting] = useState(false);

  // Edit & Resubmit Rejected Bill State
  const [editingRejectedBill, setEditingRejectedBill] = useState(null);

  // Quick Entry State
  const [quickTitle, setQuickTitle] = useState('');
  const [quickRate, setQuickRate] = useState('');
  const [quickQty, setQuickQty] = useState(1);

  // Search & Filter
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [category, setCategory] = useState('All');

  // Modals
  const [viewInvoice, setViewInvoice] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [detailBill, setDetailBill] = useState(null);
  const [businessSettings, setBusinessSettings] = useState({});
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    if (isStaff && !editBillIdParam && !sessionStorage.getItem('welcomed_staff')) {
      setShowWelcome(true);
    }
  }, [isStaff, editBillIdParam]);

  useEffect(() => {
    if (activeWarehouse) {
      loadPOSData();
    }
  }, [activeWarehouse]);

  useEffect(() => {
    const onLiveNotification = () => {
      if (activeWarehouse) loadPOSData();
    };
    window.addEventListener('notifications:received', onLiveNotification);
    return () => window.removeEventListener('notifications:received', onLiveNotification);
  }, [activeWarehouse]);

  const loadPOSData = async () => {
    setLoading(true);
    try {
      const [invRes, prodRes, custRes, setRes] = await Promise.all([
        api.get(`/billing/invoices?warehouse_id=${activeWarehouse.id}`),
        api.get(`/products?warehouse_id=${activeWarehouse.id}`),
        api.get('/customers'),
        api.get('/settings').catch(() => ({ data: {} })),
      ]);
      setInvoices(Array.isArray(invRes.data) ? invRes.data : []);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
      setCustomers(Array.isArray(custRes.data) ? custRes.data : []);
      setBusinessSettings(setRes.data || {});
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.error || 'Failed to load POS data' });
    } finally {
      setLoading(false);
    }
  };

  // Load Rejected Bill into POS Editor when ?editBillId= is passed
  useEffect(() => {
    if (!editBillIdParam || products.length === 0) return;
    let active = true;
    api
      .get(`/billing/invoices/${editBillIdParam}`)
      .then(({ data: bill }) => {
        if (!active || !bill) return;
        if (bill.approval_status !== 'REJECTED') {
          showToast('info', `Bill ${bill.invoice_number} is currently "${bill.approval_status}" and cannot be edited.`);
          setSearchParams({});
          return;
        }
        setEditingRejectedBill(bill);
        setRateType(bill.rate_type || 'REGULAR');
        setSelectedCustomerId(bill.customer_id || null);
        setCustomerName(bill.customer_name || '');
        setCustomerPhone(bill.customer_phone || '');
        setCustomerEmail(bill.customer_email || '');
        setCustomerArea(bill.area || '');
        setCustomerGstin(bill.customer_gstin || '');
        setIsInterState(Boolean(bill.is_inter_state));
        setToDetails(bill.to_details || '');
        setDiscountAmount(parseFloat(bill.discount_amount || 0) > 0 ? String(bill.discount_amount) : '');
        setTaxRate(parseFloat(bill.tax_rate || 0) > 0 ? String(bill.tax_rate) : '');
        setPaymentMethod(bill.payment_method || 'CASH');

        const mappedCart = (bill.items || []).map((item) => {
          const matchedProd = item.product_id ? products.find((p) => p.id === item.product_id) : null;
          return {
            product_id: item.product_id || null,
            code: matchedProd?.code || (item.product_id ? String(item.product_id) : 'CUSTOM'),
            item_title: item.item_title,
            qty: parseInt(item.qty || 1, 10),
            max_stock: matchedProd ? parseInt(matchedProd.stock_quantity || 0, 10) : null,
            buy_rate: parseFloat(item.buy_rate || 0),
            applied_rate: parseFloat(item.applied_rate || 0),
            line_total: parseFloat(item.line_total || 0),
            hsn_code: item.hsn_code || '',
            mrp: item.mrp ?? null,
            gst_percent: parseFloat(item.gst_percent || 0),
            pcs_per_case: matchedProd ? parseInt(matchedProd.pcs_per_case || 0, 10) : 0,
          };
        });
        setCart(mappedCart);
      })
      .catch((err) => {
        if (active) {
          showToast('error', err.response?.data?.error || 'Could not load rejected bill for editing.');
          setSearchParams({});
        }
      });

    return () => {
      active = false;
    };
  }, [editBillIdParam, products.length]);

  const getAppliedRate = (prod, rType) => {
    const fav = parseFloat(prod.fav_rate || 0);
    const sell = parseFloat(prod.sell_rate || 0);
    return rType === 'FAVOURITE' ? fav : sell;
  };

  const addToCart = (product) => {
    const available = parseInt(product.stock_quantity || 0, 10);
    if (available <= 0) {
      setStatusMsg({ type: 'error', text: `"${product.title}" is out of stock.` });
      return;
    }

    const existing = cart.find((item) => item.product_id === product.id);
    const applied = getAppliedRate(product, rateType);

    if (existing) {
      if (existing.qty + 1 > available) {
        setStatusMsg({
          type: 'error',
          text: `Only ${available} unit(s) of "${product.title}" available in stock.`,
        });
        return;
      }
      setCart(
        cart.map((i) =>
          i.product_id === product.id
            ? { ...i, qty: i.qty + 1, max_stock: available, line_total: (i.qty + 1) * i.applied_rate }
            : i
        )
      );
    } else {
      setCart([
        ...cart,
        {
          product_id: product.id,
          code: product.code || String(product.id),
          item_title: product.title,
          qty: 1,
          max_stock: available,
          buy_rate: parseFloat(product.buy_rate || 0),
          applied_rate: applied,
          line_total: applied,
          hsn_code: product.hsn_code || '',
          mrp: product.mrp ?? null,
          gst_percent: parseFloat(product.gst_percent || 0),
          pcs_per_case: parseInt(product.pcs_per_case || 0, 10),
        },
      ]);
    }
    setStatusMsg({ type: '', text: '' });
  };

  const addQuickItem = (e) => {
    e.preventDefault();
    if (!quickTitle.trim() || !quickRate) return;
    const r = Math.max(0, parseFloat(quickRate) || 0);
    const q = Math.max(1, parseInt(quickQty, 10) || 1);
    setCart([
      ...cart,
      {
        product_id: null,
        code: 'CUSTOM',
        item_title: quickTitle.trim(),
        qty: q,
        max_stock: null,
        buy_rate: 0,
        applied_rate: r,
        line_total: r * q,
      },
    ]);
    setQuickTitle('');
    setQuickRate('');
    setQuickQty(1);
  };

  const updateCartQty = (idx, rawQty) => {
    const newQty = parseInt(rawQty, 10);
    if (isNaN(newQty) || newQty < 1) return;
    const item = cart[idx];
    if (item.max_stock !== null && newQty > item.max_stock) {
      setStatusMsg({
        type: 'error',
        text: `Maximum available stock for "${item.item_title}" is ${item.max_stock}.`,
      });
      return;
    }
    const newCart = [...cart];
    newCart[idx] = {
      ...item,
      qty: newQty,
      line_total: newQty * item.applied_rate,
    };
    setCart(newCart);
    setStatusMsg({ type: '', text: '' });
  };

  const removeCartItem = (idx) => {
    setCart(cart.filter((_, i) => i !== idx));
  };

  useEffect(() => {
    if (editingRejectedBill) return;
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.product_id) {
          const p = products.find((prod) => prod.id === item.product_id);
          if (p) {
            const newRate = getAppliedRate(p, rateType);
            return { ...item, applied_rate: newRate, line_total: newRate * item.qty };
          }
        }
        return item;
      })
    );
  }, [rateType, products, editingRejectedBill]);

  const selectCustomer = (c) => {
    setSelectedCustomerId(c.id);
    setCustomerName(c.name || '');
    setCustomerPhone(c.phone || '');
    setCustomerEmail(c.email || '');
    setCustomerArea(c.area || '');
    setCustomerGstin(c.gstin || '');
    setRateType(c.customer_type || 'REGULAR');
    if (c.address) {
      setToDetails(c.address);
    }
  };

  const handleToDetailsChange = (val) => {
    const words = val.trim().split(/\s+/).filter(Boolean);
    if (words.length <= MAX_TO_WORDS) {
      setToDetails(val);
    } else {
      setToDetails(words.slice(0, MAX_TO_WORDS).join(' '));
    }
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((acc, i) => acc + parseFloat(i.line_total || 0), 0);
    const discount = Math.min(subtotal, Math.max(0, parseFloat(discountAmount || 0) || 0));
    const taxable = Math.max(0, subtotal - discount);
    const tRate = Math.max(0, parseFloat(taxRate || 0) || 0);
    const taxAmount = (taxable * tRate) / 100;
    const grandTotal = taxable + taxAmount;
    return { subtotal, discount, tRate, taxAmount, grandTotal };
  }, [cart, discountAmount, taxRate]);

  const resetPOSForm = () => {
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setCustomerArea('');
    setCustomerGstin('');
    setIsInterState(false);
    setToDetails('');
    setSelectedCustomerId(null);
    setRateType('REGULAR');
    setDiscountAmount('');
    setTaxRate('');
    setPaymentMethod('CASH');
    setEditingRejectedBill(null);
    if (editBillIdParam) setSearchParams({});
  };

  const submitBill = async () => {
    if (cart.length === 0) {
      setStatusMsg({ type: 'error', text: 'Please add at least one product to the bill.' });
      return;
    }
    if ((isStaff || editingRejectedBill) && !customerName.trim()) {
      setStatusMsg({ type: 'error', text: 'Customer Name is required before submitting a bill for Admin approval.' });
      return;
    }

    setSubmitting(true);
    setStatusMsg({ type: '', text: '' });

    const payload = {
      warehouse_id: activeWarehouse.id,
      customer_id: selectedCustomerId,
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      customer_email: customerEmail.trim(),
      to_details: toDetails.trim(),
      area: customerArea.trim(),
      customer_gstin: customerGstin.trim().toUpperCase(),
      is_inter_state: isInterState,
      rate_type: rateType,
      discount_amount: totals.discount,
      tax_rate: totals.tRate,
      payment_method: paymentMethod,
      payment_status: 'PAID',
      items: cart,
    };

    try {
      if (editingRejectedBill) {
        const { data: resubmitted } = await api.put(
          `/billing/invoices/${editingRejectedBill.id}/resubmit`,
          payload
        );
        resetPOSForm();
        const msg = `Bill ${resubmitted.invoice_number} updated and resubmitted for Admin approval.`;
        setStatusMsg({ type: 'success', text: msg });
        showToast('success', msg);
        await refreshNotifications();
        await loadPOSData();
        return;
      }

      const { data: createdInvoice } = await api.post('/billing/invoices', payload);
      resetPOSForm();

      if (isStaff) {
        const msg = `Bill ${createdInvoice.invoice_number} generated and automatically sent to Admin! Admin received an instant in-app notification.`;
        setStatusMsg({ type: 'success', text: msg });
        showToast('success', msg);
        await refreshNotifications();
      } else {
        const msg = `Bill ${createdInvoice.invoice_number} generated successfully! Stock updated.`;
        setStatusMsg({ type: 'success', text: msg });
        showToast('success', msg);
        setModalAction(null);
        setViewInvoice(createdInvoice);
      }

      await loadPOSData();
    } catch (err) {
      const errText = err.response?.data?.error || 'Error submitting bill: ' + err.message;
      setStatusMsg({ type: 'error', text: errText });
      showToast('error', errText);
    } finally {
      setSubmitting(false);
    }
  };

  const categories = useMemo(() => {
    const set = new Set(BASE_CATEGORIES);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const searchMatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMatch = category === 'All' || p.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      const codeStr = String(p.code || '').toLowerCase();
      const idStr = String(p.id);
      const titleStr = String(p.title || '').toLowerCase();
      return codeStr.includes(q) || idStr === q || titleStr.includes(q);
    });

    return [...list].sort((a, b) => {
      if (q) {
        const aCode = String(a.code || '').toLowerCase();
        const bCode = String(b.code || '').toLowerCase();
        const aExact = aCode === q || String(a.id) === q ? 1 : 0;
        const bExact = bCode === q || String(b.id) === q ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;

        const aStarts = aCode.startsWith(q) || a.title.toLowerCase().startsWith(q) ? 1 : 0;
        const bStarts = bCode.startsWith(q) || b.title.toLowerCase().startsWith(q) ? 1 : 0;
        if (aStarts !== bStarts) return bStarts - aStarts;
      }
      const aGen = isGenericProductName(a.title) ? 1 : 0;
      const bGen = isGenericProductName(b.title) ? 1 : 0;
      if (aGen !== bGen) return aGen - bGen;
      return b.id - a.id;
    });
  }, [products, search, category]);

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && search.trim()) {
      e.preventDefault();
      const firstInStock = searchMatches.find((p) => parseInt(p.stock_quantity || 0, 10) > 0);
      if (firstInStock) {
        addToCart(firstInStock);
        setSearch('');
        setShowDropdown(false);
      }
    }
  };

  if (!activeWarehouse) {
    return (
      <div className="card-container text-center py-12 text-[#A3A8B4]">
        Loading workspace...
      </div>
    );
  }

  const toWordCount = countWords(toDetails);

  return (
    <div className="space-y-6">
      {/* Staff Workflow Helper Strip */}
      {isStaff && !editingRejectedBill && (
        <div className="bg-[#1C1F26] border border-[#E5C158]/35 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="text-[#A3A8B4]">
            <strong className="text-[#E5C158]">Staff Billing Flow:</strong> Generating a bill automatically routes it to Admin with an instant in-app notification. Sending to customer unlocks after Admin approves.
          </div>
          <Link to="/my-bills" className="btn-outline text-xs py-1.5 px-3">
            <FileCheck2 size={14} /> View My Submitted Bills
          </Link>
        </div>
      )}

      {/* Editing Rejected Bill Banner */}
      {editingRejectedBill && (
        <div className="bg-red-500/15 border border-red-400/35 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="text-red-300 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-red-200">
                Editing Rejected Bill {editingRejectedBill.invoice_number} for Resubmission
              </h3>
              <p className="text-xs text-[#F6F4EF]/90 mt-1">
                <strong className="text-red-300">Admin Rejection Reason:</strong> {editingRejectedBill.rejection_reason}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetPOSForm}
            className="btn-outline text-xs py-1.5 px-3 shrink-0"
          >
            Cancel Edit
          </button>
        </div>
      )}

      {statusMsg.text && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm flex items-center justify-between ${
            statusMsg.type === 'error'
              ? 'bg-red-500/15 border-red-400/35 text-red-300'
              : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
          }`}
        >
          <span className="flex items-center gap-2 font-medium">
            {statusMsg.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            {statusMsg.text}
          </span>
          <button
            type="button"
            onClick={() => setStatusMsg({ type: '', text: '' })}
            className="text-xs font-semibold underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Split View */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Product Search & Catalog */}
        <div className="xl:col-span-7 card-container flex flex-col p-5 h-[720px]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-bold text-lg text-[#F6F4EF]">Product Catalog & Quick Search</h2>
              <p className="text-xs text-[#A3A8B4]">
                Type product number/code (e.g. 1, BV101) or name and press Enter to add
              </p>
            </div>
            <span className="text-xs font-semibold bg-[#15181E] border border-[#E5C158]/25 text-[#E5C158] px-2.5 py-1 rounded-full self-start sm:self-center">
              {searchMatches.length} items
            </span>
          </div>

          {/* Auto-Search Input */}
          <div className="relative mb-3">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A3A8B4]" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search by product code / number or name (e.g. 1, Rice, Sugar)..."
              className="input-field pl-10 pr-20 py-2.5"
              value={search}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowDropdown(true);
              }}
              onKeyDown={handleSearchKeyDown}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#A3A8B4] hover:text-[#E5C158]"
              >
                Clear
              </button>
            )}

            {showDropdown && search.trim() && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-[#15181E] border border-[#E5C158]/35 rounded-xl shadow-2xl z-30 max-h-64 overflow-y-auto divide-y divide-[#E5C158]/15">
                {searchMatches.slice(0, 8).map((p) => {
                  const stock = parseInt(p.stock_quantity || 0, 10);
                  const rate = getAppliedRate(p, rateType);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={stock <= 0}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        addToCart(p);
                        setSearch('');
                        setShowDropdown(false);
                      }}
                      className="w-full px-4 py-2.5 text-left flex items-center justify-between hover:bg-[#1C1F26] disabled:opacity-45 transition"
                    >
                      <div className="min-w-0 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold bg-[#111318] border border-[#E5C158]/25 text-[#E5C158] px-1.5 py-0.5 rounded">
                            {p.code || `#${p.id}`}
                          </span>
                          <span className="font-semibold text-sm text-[#F6F4EF] truncate">{p.title}</span>
                        </div>
                        <p className="text-xs text-[#A3A8B4] mt-0.5">
                          {p.category} • {stock > 0 ? `${stock} in stock` : 'Out of stock'}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-bold text-sm text-[#E5C158]">₹{rate.toFixed(2)}</div>
                        <div className="text-[11px] text-[#A3A8B4]">Click to add</div>
                      </div>
                    </button>
                  );
                })}
                {searchMatches.length === 0 && (
                  <div className="px-4 py-4 text-sm text-[#A3A8B4] text-center">
                    No matching products found for "{search}".
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Category Filter */}
          <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1 shrink-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition border ${
                  category === cat
                    ? 'bg-[#E5C158] text-[#0D0E11] border-[#E5C158] shadow-sm'
                    : 'bg-[#15181E] text-[#A3A8B4] border-[#E5C158]/20 hover:text-[#F6F4EF] hover:border-[#E5C158]/45'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="flex-1 flex items-center justify-center text-sm text-[#A3A8B4]">
              Loading products...
            </div>
          ) : searchMatches.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-sm text-[#A3A8B4]">
              <Package size={32} className="mb-2 text-[#E5C158]/40" />
              No products match your filter.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto pr-1 flex-1 content-start">
              {searchMatches.map((p) => {
                const stock = parseInt(p.stock_quantity || 0, 10);
                return (
                  <div
                    key={p.id}
                    className="border border-[#E5C158]/20 rounded-xl p-3 flex flex-col hover:border-[#E5C158]/55 hover:shadow-md transition bg-[#15181E]"
                  >
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span className="bg-[#111318] border border-[#E5C158]/25 text-[#E5C158] text-[10px] font-bold px-1.5 py-0.5 rounded">
                        {p.code || `#${p.id}`}
                      </span>
                      <span className="text-[10px] font-medium text-[#A3A8B4] truncate">{p.category}</span>
                    </div>

                    <div className="h-20 bg-[#111318] border border-[#E5C158]/10 rounded-lg mb-2 flex items-center justify-center overflow-hidden">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />
                      ) : (
                        <Package size={26} className="text-[#E5C158]/35" />
                      )}
                    </div>

                    <h4 className="font-semibold text-[#F6F4EF] text-sm mb-1 line-clamp-2 min-h-[2.5rem]" title={p.title}>
                      {p.title}
                    </h4>

                    <p
                      className={`text-xs font-semibold mb-2 ${
                        stock <= 0 ? 'text-red-400' : stock <= 10 ? 'text-[#E5C158]' : 'text-emerald-400'
                      }`}
                    >
                      {stock <= 0 ? 'Out of stock' : `${stock} in stock`}
                    </p>

                    <div className="grid grid-cols-2 gap-1 text-[11px] mb-2.5">
                      <div className="bg-[#111318] p-1 rounded text-center border border-[#E5C158]/15">
                        <span className="text-[#A3A8B4] block text-[10px]">SELL</span>
                        <span className="font-semibold text-[#F6F4EF]">₹{p.sell_rate}</span>
                      </div>
                      <div className="bg-[#E5C158]/10 p-1 rounded text-center border border-[#E5C158]/25 text-[#E5C158]">
                        <span className="text-[#C49D3B] block text-[10px]">FAV</span>
                        <span className="font-semibold">₹{p.fav_rate}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(p)}
                      disabled={stock <= 0}
                      className="btn-secondary w-full py-1.5 text-xs mt-auto disabled:opacity-45"
                    >
                      <PlusCircle size={14} /> Add to Bill
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Live POS Billing */}
        <div className="xl:col-span-5 card-container flex flex-col p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5C158]/20 pb-3">
            <h2 className="font-bold text-lg text-[#F6F4EF]">
              {editingRejectedBill ? `Revise ${editingRejectedBill.invoice_number}` : 'Live POS Billing'}
            </h2>
            <span className="text-xs font-semibold text-[#E5C158]">
              {cart.reduce((acc, i) => acc + i.qty, 0)} unit(s)
            </span>
          </div>

          {/* Customer Type + Quick Pick + Customer Inputs + FROM/TO */}
          <div className="space-y-3 bg-[#15181E] p-3.5 rounded-xl border border-[#E5C158]/20">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A3A8B4] mb-1">
                  Customer Type
                </label>
                <div className="flex bg-[#111318] border border-[#E5C158]/20 p-1 rounded-lg">
                  <button
                    type="button"
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition flex items-center justify-center gap-1 ${
                      rateType === 'REGULAR' ? 'bg-[#1C1F26] border border-[#E5C158]/40 text-[#F6F4EF]' : 'text-[#A3A8B4]'
                    }`}
                    onClick={() => setRateType('REGULAR')}
                  >
                    <UserCheck size={13} /> Regular
                  </button>
                  <button
                    type="button"
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition flex items-center justify-center gap-1 ${
                      rateType === 'FAVOURITE' ? 'bg-[#E5C158] text-[#0D0E11] shadow-sm' : 'text-[#A3A8B4]'
                    }`}
                    onClick={() => setRateType('FAVOURITE')}
                  >
                    <Sparkles size={13} /> Favourite
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A3A8B4] mb-1">
                  Customer {isStaff ? '*' : '(Optional)'}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder="Name *"
                    className="input-field py-1.5 text-xs"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Phone"
                    className="input-field py-1.5 text-xs"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="email"
                placeholder="Customer Email (Optional)"
                className="input-field py-1.5 text-xs"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
              <input
                type="text"
                placeholder="Area (Optional)"
                className="input-field py-1.5 text-xs"
                value={customerArea}
                onChange={(e) => setCustomerArea(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                maxLength={15}
                placeholder="Customer GSTIN (Optional)"
                className="input-field py-1.5 text-xs uppercase"
                value={customerGstin}
                onChange={(e) => setCustomerGstin(e.target.value.toUpperCase())}
              />
              <label className="inline-flex items-center gap-1.5 text-xs text-[#A3A8B4] cursor-pointer px-1">
                <input
                  type="checkbox"
                  checked={isInterState}
                  onChange={(e) => setIsInterState(e.target.checked)}
                  className="rounded border-[#E5C158]/40 bg-[#111318] text-[#E5C158]"
                />
                <span>Inter-State (IGST)</span>
              </label>
            </div>

            {/* Quick-Pick Saved Customers */}
            <div className="pt-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A3A8B4] mb-1.5">
                Quick-Pick Saved Customers
              </label>
              {customers.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                  {customers.slice(0, 8).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => selectCustomer(c)}
                      className={`text-xs px-2.5 py-1 rounded-full font-medium border transition ${
                        selectedCustomerId === c.id
                          ? 'border-[#E5C158] bg-[#E5C158]/20 text-[#E5C158]'
                          : c.customer_type === 'FAVOURITE'
                          ? 'bg-[#E5C158]/10 border-[#E5C158]/35 text-[#E5C158] hover:bg-[#E5C158]/20'
                          : 'bg-[#111318] border-[#E5C158]/20 text-[#F6F4EF] hover:border-[#E5C158]/45'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#A3A8B4]">No saved customers yet.</p>
              )}
            </div>

            {/* FROM & TO */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch pt-1">
              <div className="bg-[#111318] border border-[#E5C158]/20 rounded-lg p-2.5 text-xs flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E5C158] block mb-1">
                    From:
                  </span>
                  {businessSettings?.business_name || businessSettings?.address || businessSettings?.mobile || businessSettings?.gstin ? (
                    <div className="space-y-0.5 text-[#A3A8B4]">
                      {businessSettings.business_name && (
                        <p className="font-bold text-[#F6F4EF]">{businessSettings.business_name}</p>
                      )}
                      {businessSettings.address && (
                        <p className="text-[11px] leading-snug">{businessSettings.address}</p>
                      )}
                      {businessSettings.city_state_pin && (
                        <p className="text-[11px] leading-snug">{businessSettings.city_state_pin}</p>
                      )}
                      {businessSettings.mobile && (
                        <p className="text-[11px]">Mob: {businessSettings.mobile}</p>
                      )}
                      {businessSettings.gstin && (
                        <p className="text-[11px] font-semibold text-[#F6F4EF]">GST: {businessSettings.gstin}</p>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#A3A8B4]/75 italic">
                      No business profile saved yet. Configure in Invoice Settings.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pos-to-details" className="text-[11px] font-semibold uppercase tracking-wider text-[#E5C158]">
                    To: <span className="normal-case font-normal text-[#A3A8B4]">(Optional)</span>
                  </label>
                  <span className="text-[10px] text-[#A3A8B4]">{toWordCount} / {MAX_TO_WORDS} words</span>
                </div>
                <textarea
                  id="pos-to-details"
                  rows={3}
                  className="input-field text-xs py-1.5 resize-y"
                  placeholder="Customer billing address, shop/company name, GSTIN, or delivery note..."
                  value={toDetails}
                  onChange={(e) => handleToDetailsChange(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Quick Ad-hoc Item Form */}
          <form onSubmit={addQuickItem} className="bg-[#15181E] p-2.5 rounded-xl border border-[#E5C158]/20 flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-[10px] font-semibold uppercase text-[#A3A8B4] mb-1">Quick Item</label>
              <input
                type="text"
                placeholder="Custom item name"
                className="input-field py-1.5 text-xs"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
              />
            </div>
            <div className="w-20">
              <label className="block text-[10px] font-semibold uppercase text-[#A3A8B4] mb-1">Rate (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-field py-1.5 text-xs"
                value={quickRate}
                onChange={(e) => setQuickRate(e.target.value)}
              />
            </div>
            <div className="w-16">
              <label className="block text-[10px] font-semibold uppercase text-[#A3A8B4] mb-1">Qty</label>
              <input
                type="number"
                min="1"
                className="input-field py-1.5 text-xs"
                value={quickQty}
                onChange={(e) => setQuickQty(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-secondary py-1.5 px-2.5 text-xs" title="Add custom item">
              <PlusCircle size={15} />
            </button>
          </form>

          {/* Cart Items */}
          <div className="overflow-y-auto max-h-56 min-h-[140px] border border-[#E5C158]/20 rounded-xl bg-[#15181E]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#111318] text-[#A3A8B4] uppercase sticky top-0 border-b border-[#E5C158]/20">
                <tr>
                  <th className="py-2 px-2.5">Item</th>
                  <th className="py-2 px-1.5 text-right">Rate</th>
                  <th className="py-2 px-1.5 text-center">Qty</th>
                  <th className="py-2 px-2 text-right">Total</th>
                  <th className="py-2 px-1.5 w-7"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5C158]/10">
                {cart.map((item, idx) => (
                  <tr key={`${item.product_id || 'custom'}-${idx}`} className="hover:bg-[#1C1F26]/60">
                    <td className="py-2 px-2.5">
                      <div className="font-semibold text-[#F6F4EF] truncate max-w-[130px]" title={item.item_title}>
                        {item.item_title}
                      </div>
                      {item.code && <div className="text-[10px] text-[#A3A8B4]">{item.code}</div>}
                    </td>
                    <td className="py-2 px-1.5 text-right text-[#A3A8B4]">₹{parseFloat(item.applied_rate).toFixed(2)}</td>
                    <td className="py-2 px-1.5">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, item.qty - 1)}
                          className="bg-[#1C1F26] hover:bg-[#E5C158] hover:text-[#0D0E11] text-[#F6F4EF] border border-[#E5C158]/25 rounded w-5 h-5 flex items-center justify-center font-bold"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          max={item.max_stock || undefined}
                          value={item.qty}
                          onChange={(e) => updateCartQty(idx, e.target.value)}
                          className="w-10 text-center bg-[#111318] border border-[#E5C158]/25 text-[#F6F4EF] rounded py-0.5 text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, item.qty + 1)}
                          className="bg-[#1C1F26] hover:bg-[#E5C158] hover:text-[#0D0E11] text-[#F6F4EF] border border-[#E5C158]/25 rounded w-5 h-5 flex items-center justify-center font-bold"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="py-2 px-2 text-right font-semibold text-[#E5C158]">
                      ₹{parseFloat(item.line_total).toFixed(2)}
                    </td>
                    <td className="py-2 px-1.5 text-right">
                      <button
                        type="button"
                        onClick={() => removeCartItem(idx)}
                        className="text-red-400 hover:text-red-300 p-0.5"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
                {cart.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-[#A3A8B4]">
                      Cart is empty. Search or click a product to start billing.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Discount, Tax, Payment Method & Grand Total */}
          <div className="pt-3 border-t border-[#E5C158]/20 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-semibold uppercase text-[#A3A8B4] mb-1">Discount (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className="input-field py-1.5 text-xs"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-[#A3A8B4] mb-1">Tax / GST (%)</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="0"
                  className="input-field py-1.5 text-xs"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-[#A3A8B4] mb-1">Payment</label>
                <select
                  className="input-field py-1.5 text-xs"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="CARD">Card</option>
                  <option value="CREDIT">Credit</option>
                </select>
              </div>
            </div>

            <div className="bg-[#15181E] rounded-xl p-3 border border-[#E5C158]/20 space-y-1 text-xs">
              <div className="flex justify-between text-[#A3A8B4]">
                <span>Subtotal</span>
                <span>₹{totals.subtotal.toFixed(2)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount</span>
                  <span>- ₹{totals.discount.toFixed(2)}</span>
                </div>
              )}
              {totals.taxAmount > 0 && (
                <div className="flex justify-between text-[#A3A8B4]">
                  <span>Tax ({totals.tRate}%)</span>
                  <span>₹{totals.taxAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-[#E5C158]/20">
                <span className="text-base font-bold text-[#F6F4EF]">Grand Total</span>
                <span className="text-xl font-bold text-[#E5C158]">₹{totals.grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={submitBill}
              disabled={submitting || cart.length === 0}
              className="btn-primary w-full py-2.5 text-sm"
            >
              {editingRejectedBill ? (
                <>
                  <Edit3 size={17} />
                  {submitting ? 'Resubmitting Bill...' : 'Update & Resubmit for Approval'}
                </>
              ) : isStaff ? (
                <>
                  <Send size={17} />
                  {submitting ? 'Generating & Sending to Admin...' : 'Generate Bill & Send to Admin'}
                </>
              ) : (
                <>
                  <Receipt size={17} />
                  {submitting ? 'Generating Bill...' : 'Complete & Generate Bill'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Recent Bills & Approval Status */}
      <div className="card-container p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5C158]/20 bg-[#15181E] flex items-center justify-between">
          <h3 className="font-bold text-[#F6F4EF] text-sm">
            {isStaff ? 'My Recent Submitted Bills' : 'Recent Bills & Receipts'}
          </h3>
          <span className="text-xs text-[#A3A8B4]">{invoices.length} recent bills</span>
        </div>
        <div className="divide-y divide-[#E5C158]/10 max-h-96 overflow-y-auto">
          {invoices.map((inv) => {
            const st = inv.approval_status || 'APPROVED';
            const canPrintOrDownload = !isStaff || st === 'APPROVED' || st === 'SENT_TO_CUSTOMER';

            return (
              <div key={inv.id} className="px-5 py-3.5 hover:bg-[#15181E]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#E5C158] text-sm">{inv.invoice_number}</span>
                    <ApprovalStatusBadge status={st} compact />
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        inv.rate_type === 'FAVOURITE'
                          ? 'bg-[#E5C158]/20 text-[#E5C158] border border-[#E5C158]/35'
                          : 'bg-[#15181E] text-[#A3A8B4] border border-[#E5C158]/15'
                      }`}
                    >
                      {inv.rate_type}
                    </span>
                    {inv.payment_method && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 font-semibold">
                        {inv.payment_method}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-[#F6F4EF] truncate">
                    {inv.customer_name || 'Walk-in Guest'} {inv.customer_phone ? `• ${inv.customer_phone}` : ''}
                    {!isStaff && inv.created_by_name ? ` • By ${inv.created_by_name}` : ''}
                  </p>
                  <p className="text-xs text-[#A3A8B4]">{new Date(inv.created_at).toLocaleString('en-IN')}</p>
                  {st === 'REJECTED' && inv.rejection_reason && (
                    <p className="text-xs text-red-300 bg-red-500/15 border border-red-400/30 rounded px-2 py-1 mt-1">
                      Rejection Reason: {inv.rejection_reason}
                    </p>
                  )}
                </div>

                <div className="sm:text-right shrink-0 space-y-1.5">
                  <div>
                    <p className="text-base font-bold text-[#E5C158]">
                      ₹{parseFloat(inv.net_amount ?? inv.grand_total).toFixed(2)}
                    </p>
                    {!isStaff && (
                      <p className="text-xs text-emerald-400 font-semibold">
                        +₹{parseFloat(inv.total_profit || 0).toFixed(2)} profit
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center sm:justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailBill(inv)}
                      className="text-xs font-semibold text-[#A3A8B4] hover:text-[#E5C158] inline-flex items-center gap-1"
                    >
                      <Eye size={12} /> Details
                    </button>

                    {isStaff && st === 'REJECTED' && (
                      <button
                        type="button"
                        onClick={() => navigate(`/pos?editBillId=${inv.id}`)}
                        className="text-xs font-semibold text-[#E5C158] hover:underline inline-flex items-center gap-1"
                      >
                        <Edit3 size={12} /> Edit & Resubmit
                      </button>
                    )}

                    {st === 'APPROVED' && (
                      <button
                        type="button"
                        onClick={() => setDetailBill(inv)}
                        className="text-xs font-semibold text-sky-300 hover:underline inline-flex items-center gap-1"
                      >
                        <Send size={12} /> Send to Customer
                      </button>
                    )}

                    {canPrintOrDownload ? (
                      <>
                        <span className="text-[#E5C158]/30">|</span>
                        <button
                          type="button"
                          onClick={() => {
                            setModalAction('print');
                            setViewInvoice(inv);
                          }}
                          className="text-[#E5C158] text-xs font-semibold hover:underline inline-flex items-center gap-1"
                        >
                          <Receipt size={12} /> PRINT
                        </button>
                        <span className="text-[#E5C158]/30">|</span>
                        <button
                          type="button"
                          onClick={() => {
                            setModalAction('pdf');
                            setViewInvoice(inv);
                          }}
                          className="text-[#A3A8B4] text-xs font-semibold hover:text-[#F6F4EF] hover:underline"
                        >
                          PDF
                        </button>
                      </>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#A3A8B4]/75">
                        <Lock size={11} /> Print/Send locked
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {invoices.length === 0 && (
            <div className="p-8 text-center text-sm text-[#A3A8B4]">No bills generated yet.</div>
          )}
        </div>
      </div>

      <BillDetailModal
        invoice={detailBill}
        onClose={() => setDetailBill(null)}
        onUpdated={async (updatedInv) => {
          setDetailBill(updatedInv);
          await loadPOSData();
        }}
        onPreviewTaxInvoice={(inv) => {
          setDetailBill(null);
          setModalAction(null);
          setViewInvoice(inv);
        }}
        onEditRejected={(bill) => {
          setDetailBill(null);
          navigate(`/pos?editBillId=${bill.id}`);
        }}
      />

      <BillModal
        invoice={viewInvoice}
        warehouse={activeWarehouse}
        initialAction={modalAction}
        onClose={() => {
          setViewInvoice(null);
          setModalAction(null);
        }}
      />

      {/* Welcome Balamurugan Overlay (Shown once per Staff login session) */}
      {showWelcome && (
        <div className="fixed inset-0 z-[100] bg-slate-900/95 flex flex-col items-center justify-center backdrop-blur-sm p-4">
          <div className="text-center space-y-6 max-w-2xl mx-auto flex flex-col items-center">
            <img
              src="/murugan.svg"
              alt="Lord Murugan"
              className="w-32 h-48 md:w-44 md:h-60 object-cover rounded-full border-4 border-amber-500/30 shadow-[0_0_30px_rgba(217,119,6,0.3)] mb-2"
            />
            <h1
              className="text-4xl md:text-6xl text-amber-500 italic drop-shadow-[0_0_15px_rgba(217,119,6,0.5)]"
              style={{ fontFamily: "'Great Vibes', cursive" }}
            >
              Balamurugan Shop
            </h1>
            <div className="space-y-2">
              <p className="text-amber-200/90 text-lg md:text-xl font-medium tracking-wide">
                வணக்கம் • Welcome to Balamurugan Shop
              </p>
              <p className="text-emerald-400/90 text-sm font-medium tracking-wide uppercase">
                Staff Session Verified & Active ({user?.name})
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                sessionStorage.setItem('welcomed_staff', '1');
                setShowWelcome(false);
              }}
              className="mt-4 text-amber-950 bg-amber-500 hover:bg-amber-400 px-8 py-3 rounded-full font-bold transition shadow-[0_0_20px_rgba(217,119,6,0.4)]"
            >
              Enter Live POS Billing &rarr;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;
