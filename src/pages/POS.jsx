import React, { useState, useEffect, useContext, useMemo, useRef } from 'react';
import api from '../api';
import { WarehouseContext } from '../context/WarehouseContext';
import BillModal from '../components/BillModal';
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
  const searchInputRef = useRef(null);

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}') || {};
    } catch {
      return {};
    }
  })();
  const isStaff = String(user?.role || '').toLowerCase() !== 'admin';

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
  const [customerArea, setCustomerArea] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [isInterState, setIsInterState] = useState(false);
  const [toDetails, setToDetails] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [discountAmount, setDiscountAmount] = useState('');
  const [taxRate, setTaxRate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [submitting, setSubmitting] = useState(false);

  // Quick Entry State
  const [quickTitle, setQuickTitle] = useState('');
  const [quickRate, setQuickRate] = useState('');
  const [quickQty, setQuickQty] = useState(1);

  // Search & Filter
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [category, setCategory] = useState('All');

  // Receipt Modal
  const [viewInvoice, setViewInvoice] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [businessSettings, setBusinessSettings] = useState({});
  const [showWelcome, setShowWelcome] = useState(false);
  const [showStaffHistory, setShowStaffHistory] = useState(false);
  const [staffOrders, setStaffOrders] = useState([]);

  // Staff Session Config State
  const [native, setNative] = useState('');
  const [shop, setShop] = useState('');
  const [ownerDetails, setOwnerDetails] = useState('');
  const [productItem, setProductItem] = useState('');
  const [qtyWanted, setQtyWanted] = useState('');

  useEffect(() => {
    // Show welcome overlay explicitly on first mount if this user is a staff member.
    if (isStaff) {
      setShowWelcome(true);
      fetchStaffOrders();
    }
  }, [isStaff]);

  const fetchStaffOrders = async () => {
    try {
      const res = await api.get(`/staff-orders?staff_id=${user.id || ''}`);
      setStaffOrders(res.data);
    } catch(err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeWarehouse) {
      loadPOSData();
    }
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
      setInvoices(invRes.data);
      setProducts(prodRes.data);
      setCustomers(custRes.data);
      setBusinessSettings(setRes.data || {});
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.error || 'Failed to load POS data' });
    } finally {
      setLoading(false);
    }
  };

  const getAppliedRate = (prod, rType) => {
    const fav = parseFloat(prod.fav_rate || 0);
    const sell = parseFloat(prod.sell_rate || 0);
    return rType === 'FAVOURITE' ? fav : sell;
  };

  const addToCart = (product) => {
    const available = parseInt(product.stock_quantity || 0, 10);
    // Remove stock blocking explicitly for staff, allow requests
    if (!isStaff && available <= 0) {
      setStatusMsg({ type: 'error', text: `"${product.title}" is out of stock.` });
      return;
    }

    const existing = cart.find((item) => item.product_id === product.id);
    const applied = getAppliedRate(product, rateType);

    if (existing) {
      if (!isStaff && existing.qty + 1 > available) {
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

  // Switch rate type dynamically across tracked catalog items
  useEffect(() => {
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
  }, [rateType, products]);

  const selectCustomer = (c) => {
    setSelectedCustomerId(c.id);
    setCustomerName(c.name || '');
    setCustomerPhone(c.phone || '');
    setCustomerArea(c.area || '');
    setCustomerGstin(c.gstin || '');
    setRateType(c.customer_type || 'REGULAR');
    if (c.address && !toDetails.trim()) {
      setToDetails(c.address);
    }
  };

  const handleToDetailsChange = (val) => {
    const words = val.trim().split(/\s+/).filter(Boolean);
    if (words.length <= MAX_TO_WORDS) {
      setToDetails(val);
    } else {
      // Allow trimming back or keep up to MAX_TO_WORDS words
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

  const handleStaffSubmit = async () => {
    if (!native || !shop || !ownerDetails || cart.length === 0) {
      return alert("Please fill Choose Native, Choose Shop, Owner details, and add at least 1 item to your request.");
    }

    const payload = {
      staff_id: user.id || null,
      staff_name: user.name || 'dsdsa',
      staff_phone: user.phone || '9088888888',
      native: native,
      shop_name: shop,
      shop_owner_info: ownerDetails,
      items: cart
    };

    setSubmitting(true);
    try {
      await api.post('/staff-orders', payload);
      setCart([]);
      setNative('');
      setShop('');
      setOwnerDetails('');
      setProductItem('');
      setQtyWanted('');
      setShowWelcome(true);
    } catch(err) {
      alert("Failed to submit request: " + (err.response?.data?.error || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const submitBill = async () => {
    if (cart.length === 0) {
      setStatusMsg({ type: 'error', text: 'Please add at least one product to complete the bill.' });
      return;
    }

    setSubmitting(true);
    setStatusMsg({ type: '', text: '' });

    const payload = {
      warehouse_id: activeWarehouse.id,
      customer_id: selectedCustomerId,
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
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
      const { data: createdInvoice } = await api.post('/billing/invoices', payload);
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerArea('');
      setCustomerGstin('');
      setIsInterState(false);
      setToDetails('');
      setSelectedCustomerId(null);
      setRateType('REGULAR');
      setDiscountAmount('');
      setTaxRate('');
      setPaymentMethod('CASH');
      setStatusMsg({
        type: 'success',
        text: `Bill ${createdInvoice.invoice_number} generated successfully! Stock updated.`,
      });
      setModalAction(null);
      setViewInvoice(createdInvoice);
      await loadPOSData();
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.error || 'Error creating bill: ' + err.message,
      });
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

  // Rank exact code/id matches & custom product names ahead of generic placeholder rows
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
      <div className="card-container text-center py-12 text-slate-500">
        Loading workspace...
      </div>
    );
  }

  const toWordCount = countWords(toDetails);

  return (
    <div className="space-y-6">
      {statusMsg.text && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm flex items-center justify-between ${
            statusMsg.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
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
              <h2 className="font-bold text-lg text-slate-900">Product Catalog & Quick Search</h2>
              <p className="text-xs text-slate-500">
                Type product number/code (e.g. 1, BV101) or name and press Enter to add
              </p>
            </div>
            <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full self-start sm:self-center">
              {searchMatches.length} items
            </span>
          </div>

          {/* Auto-Search Input with Live Dropdown */}
          <div className="relative mb-3">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search by product code / number or name (e.g. 1, Rice, Sugar)..."
              className="input-field pl-10 pr-20 py-2.5 bg-slate-50"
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
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-800"
              >
                Clear
              </button>
            )}

            {showDropdown && search.trim() && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-30 max-h-64 overflow-y-auto divide-y divide-slate-100">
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
                      className="w-full px-4 py-2.5 text-left flex items-center justify-between hover:bg-teal-50/60 disabled:opacity-50 transition"
                    >
                      <div className="min-w-0 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                            {p.code || `#${p.id}`}
                          </span>
                          <span className="font-semibold text-sm text-slate-900 truncate">{p.title}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {p.category} • {stock > 0 ? `${stock} in stock` : 'Out of stock'}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-bold text-sm text-brand-accent">₹{rate.toFixed(2)}</div>
                        <div className="text-[11px] text-slate-400">Click to add</div>
                      </div>
                    </button>
                  );
                })}
                {searchMatches.length === 0 && (
                  <div className="px-4 py-4 text-sm text-slate-400 text-center">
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
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  category === cat
                    ? 'bg-brand-accent text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
              Loading products...
            </div>
          ) : searchMatches.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-sm text-slate-400">
              <Package size={32} className="mb-2 text-slate-300" />
              No products match your filter.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto pr-1 flex-1 content-start">
              {searchMatches.map((p) => {
                const stock = parseInt(p.stock_quantity || 0, 10);
                return (
                  <div
                    key={p.id}
                    className="border border-slate-200 rounded-xl p-3 flex flex-col hover:border-brand-accent/50 hover:shadow-sm transition bg-white"
                  >
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-1.5 py-0.5 rounded">
                        {p.code || `#${p.id}`}
                      </span>
                      <span className="text-[10px] font-medium text-slate-500 truncate">{p.category}</span>
                    </div>

                    <div className="h-20 bg-slate-50 rounded-lg mb-2 flex items-center justify-center overflow-hidden">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />
                      ) : (
                        <Package size={26} className="text-slate-300" />
                      )}
                    </div>

                    <h4 className="font-semibold text-slate-900 text-sm mb-1 line-clamp-2 min-h-[2.5rem]" title={p.title}>
                      {p.title}
                    </h4>

                    <p
                      className={`text-xs font-semibold mb-2 ${
                        stock <= 0 ? 'text-red-600' : stock <= 10 ? 'text-amber-600' : 'text-emerald-700'
                      }`}
                    >
                      {stock <= 0 ? 'Out of stock' : `${stock} in stock`}
                    </p>

                    <div className="grid grid-cols-2 gap-1 text-[11px] mb-2.5">
                      <div className="bg-slate-50 p-1 rounded text-center border border-slate-100">
                        <span className="text-slate-400 block text-[10px]">SELL</span>
                        <span className="font-semibold text-slate-800">₹{p.sell_rate}</span>
                      </div>
                      <div className="bg-amber-50/70 p-1 rounded text-center border border-amber-100 text-amber-900">
                        <span className="text-amber-600 block text-[10px]">FAV</span>
                        <span className="font-semibold">₹{p.fav_rate}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(p)}
                      disabled={stock <= 0}
                      className="btn-secondary w-full py-1.5 text-xs mt-auto"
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
        <div className="xl:col-span-5 card-container flex flex-col p-5 space-y-4 relative">

          {/* STAFF CONFIGURATION OVERLAY (Only visible for STAFF) */}
          {isStaff && (
            <div className="absolute inset-0 z-10 bg-white/95 backdrop-blur flex flex-col p-6 rounded-2xl border-2 border-brand-accent/20">
              <h2 className="font-bold text-xl text-slate-900 mb-6">Staff Session Configuration</h2>

              <div className="grid grid-cols-1 gap-5 flex-1">
                <div className="space-y-4">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <p className="text-sm text-slate-700 font-medium">Enter your name: <span className="font-bold text-slate-900">{user?.name || 'dsdsa'}</span></p>
                    <p className="text-sm text-slate-700 font-medium">Your number: <span className="font-bold text-slate-900">{user?.phone || '9088888888'}</span></p>
                  </div>

                  <select className="input-field py-2.5" value={native} onChange={e=>setNative(e.target.value)}>
                    <option value="">Choose Native</option>
                    <option value="Madurai">Madurai</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Coimbatore">Coimbatore</option>
                  </select>

                  <select className="input-field py-2.5" value={shop} onChange={e=>setShop(e.target.value)}>
                    <option value="">Choose Shop</option>
                    <option value="Balamurugan Supermarket">Balamurugan Supermarket</option>
                    <option value="Balamurugan Wholesale">Balamurugan Wholesale</option>
                  </select>

                  <input className="input-field py-2.5" placeholder="Enter Shop Owner Name & Number" value={ownerDetails} onChange={e=>setOwnerDetails(e.target.value)} />
                </div>

                <div className="space-y-4 flex flex-col justify-end">
                  <div className="flex-1 overflow-y-auto bg-slate-50 border border-slate-200 rounded-lg p-2 min-h-[120px] max-h-[120px]">
                    {cart.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-white p-2 mb-1.5 border border-slate-100 rounded shadow-sm text-sm">
                        <span className="font-semibold text-slate-800 truncate">{item.item_title} <span className="text-brand-accent">(x{item.qty})</span></span>
                        <button onClick={() => removeCartItem(idx)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 size={14}/></button>
                      </div>
                    ))}
                    {cart.length === 0 && <div className="text-xs text-slate-400 text-center py-8">No items added yet. Search products or add below.</div>}
                  </div>

                  <div className="flex gap-2">
                    <input className="input-field py-2.5 flex-1" placeholder="Add Product Item" value={productItem} onChange={e=>setProductItem(e.target.value)} />
                    <input className="input-field py-2.5 w-24" type="number" placeholder="QTY" value={qtyWanted} onChange={e=>setQtyWanted(e.target.value)} />
                    <button onClick={() => {
                      if(productItem && qtyWanted) {
                        setCart([...cart, { product_id: null, code: 'CUSTOM', item_title: productItem, qty: parseInt(qtyWanted) || 1 }]);
                        setProductItem(''); setQtyWanted('');
                      }
                    }} className="btn-secondary whitespace-nowrap">Add Item</button>
                  </div>

                  <button disabled={submitting} onClick={handleStaffSubmit} className="w-full bg-[#D97706] hover:bg-amber-700 text-white font-bold text-xl py-3 rounded-xl shadow-lg transition-transform active:scale-95 mt-2 tracking-wide disabled:opacity-50">
                    {submitting ? 'SUBMITTING...' : 'SUMMIT'}
                  </button>
                </div>
              </div>

              <div className="absolute bottom-4 right-4">
                <button onClick={() => setShowStaffHistory(true)} className="text-xs font-bold text-red-500 border border-red-200 bg-red-50/80 rounded-full px-4 py-1.5 hover:bg-red-100 transition shadow-sm">
                  Order History
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="font-bold text-lg text-slate-900">Live POS Billing</h2>
            <span className="text-xs font-semibold text-slate-500">
              {cart.reduce((acc, i) => acc + i.qty, 0)} unit(s)
            </span>
          </div>

          {/* Customer Type + Quick Pick + Customer Inputs + New "To:" Field */}
          <div className="space-y-3 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Customer Type
                </label>
                <div className="flex bg-slate-200/70 p-1 rounded-lg">
                  <button
                    type="button"
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition flex items-center justify-center gap-1 ${
                      rateType === 'REGULAR' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600'
                    }`}
                    onClick={() => setRateType('REGULAR')}
                  >
                    <UserCheck size={13} /> Regular
                  </button>
                  <button
                    type="button"
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition flex items-center justify-center gap-1 ${
                      rateType === 'FAVOURITE' ? 'bg-amber-400 text-amber-950 shadow-sm' : 'text-slate-600'
                    }`}
                    onClick={() => setRateType('FAVOURITE')}
                  >
                    <Sparkles size={13} /> Favourite
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Customer (Optional)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder="Name"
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Area (Optional)"
                className="input-field py-1.5 text-xs"
                value={customerArea}
                onChange={(e) => setCustomerArea(e.target.value)}
              />
              <input
                type="text"
                maxLength={15}
                placeholder="Customer GSTIN (Optional)"
                className="input-field py-1.5 text-xs uppercase"
                value={customerGstin}
                onChange={(e) => setCustomerGstin(e.target.value.toUpperCase())}
              />
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer px-1">
                <input
                  type="checkbox"
                  checked={isInterState}
                  onChange={(e) => setIsInterState(e.target.checked)}
                  className="rounded border-slate-300 text-brand-accent"
                />
                <span>Inter-State (IGST)</span>
              </label>
            </div>

            {/* Quick-Pick Saved Customers */}
            <div className="pt-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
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
                          ? 'border-brand-accent bg-teal-50 text-brand-accent'
                          : c.customer_type === 'FAVOURITE'
                          ? 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No saved customers yet.</p>
              )}
            </div>

            {/* FROM (Business Profile) + TO (Customer/Address) side-by-side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch pt-1">
              <div className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 block mb-1">
                    From:
                  </span>
                  {businessSettings?.business_name || businessSettings?.address || businessSettings?.mobile || businessSettings?.gstin ? (
                    <div className="space-y-0.5 text-slate-700">
                      {businessSettings.business_name && (
                        <p className="font-bold text-slate-900">{businessSettings.business_name}</p>
                      )}
                      {businessSettings.address && (
                        <p className="text-[11px] text-slate-600 leading-snug">{businessSettings.address}</p>
                      )}
                      {businessSettings.city_state_pin && (
                        <p className="text-[11px] text-slate-600 leading-snug">{businessSettings.city_state_pin}</p>
                      )}
                      {businessSettings.mobile && (
                        <p className="text-[11px] text-slate-600">Mob: {businessSettings.mobile}</p>
                      )}
                      {businessSettings.gstin && (
                        <p className="text-[11px] font-semibold text-slate-800">GST: {businessSettings.gstin}</p>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400 italic">
                      No business profile saved yet. Configure in Invoice Settings.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pos-to-details" className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                    To: <span className="normal-case font-normal text-slate-400">(Optional)</span>
                  </label>
                  <span className="text-[10px] text-slate-400">{toWordCount} / {MAX_TO_WORDS} words</span>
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
          <form onSubmit={addQuickItem} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">Quick Item</label>
              <input
                type="text"
                placeholder="Custom item name"
                className="input-field py-1.5 text-xs"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
              />
            </div>
            <div className="w-20">
              <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">Rate (₹)</label>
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
              <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">Qty</label>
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
          <div className="overflow-y-auto max-h-56 min-h-[140px] border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase sticky top-0 border-b border-slate-200">
                <tr>
                  <th className="py-2 px-2.5">Item</th>
                  <th className="py-2 px-1.5 text-right">Rate</th>
                  <th className="py-2 px-1.5 text-center">Qty</th>
                  <th className="py-2 px-2 text-right">Total</th>
                  <th className="py-2 px-1.5 w-7"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cart.map((item, idx) => (
                  <tr key={`${item.product_id || 'custom'}-${idx}`} className="hover:bg-slate-50">
                    <td className="py-2 px-2.5">
                      <div className="font-semibold text-slate-800 truncate max-w-[130px]" title={item.item_title}>
                        {item.item_title}
                      </div>
                      {item.code && <div className="text-[10px] text-slate-400">{item.code}</div>}
                    </td>
                    <td className="py-2 px-1.5 text-right text-slate-700">₹{parseFloat(item.applied_rate).toFixed(2)}</td>
                    <td className="py-2 px-1.5">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, item.qty - 1)}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 rounded w-5 h-5 flex items-center justify-center font-bold"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          max={item.max_stock || undefined}
                          value={item.qty}
                          onChange={(e) => updateCartQty(idx, e.target.value)}
                          className="w-10 text-center border border-slate-200 rounded py-0.5 text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, item.qty + 1)}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 rounded w-5 h-5 flex items-center justify-center font-bold"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="py-2 px-2 text-right font-semibold text-slate-900">
                      ₹{parseFloat(item.line_total).toFixed(2)}
                    </td>
                    <td className="py-2 px-1.5 text-right">
                      <button
                        type="button"
                        onClick={() => removeCartItem(idx)}
                        className="text-red-400 hover:text-red-600 p-0.5"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
                {cart.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-slate-400">
                      Cart is empty. Search or click a product to start billing.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Discount, Tax, Payment Method & Grand Total */}
          <div className="pt-3 border-t border-slate-200 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">Discount (₹)</label>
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
                <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">Tax / GST (%)</label>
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
                <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">Payment</label>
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

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>₹{totals.subtotal.toFixed(2)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>- ₹{totals.discount.toFixed(2)}</span>
                </div>
              )}
              {totals.taxAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Tax ({totals.tRate}%)</span>
                  <span>₹{totals.taxAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <span className="text-base font-bold text-slate-900">Grand Total</span>
                <span className="text-xl font-bold text-brand-accent">₹{totals.grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={submitBill}
              disabled={submitting || cart.length === 0}
              className="btn-primary w-full py-2.5 text-sm"
            >
              <Receipt size={17} />
              {submitting ? 'Generating Bill...' : 'Complete & Generate Bill'}
            </button>
          </div>
        </div>
      </div>

      {/* Recent Bills & Sales History */}
      <div className="card-container p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Recent Bills & Receipts</h3>
          <span className="text-xs text-slate-500">{invoices.length} recent bills</span>
        </div>
        <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
          {invoices.map((inv) => (
            <div key={inv.id} className="px-5 py-3.5 hover:bg-slate-50 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-brand-accent text-sm">{inv.invoice_number}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      inv.rate_type === 'FAVOURITE'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {inv.rate_type}
                  </span>
                  {inv.payment_method && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-50 text-brand-accent font-semibold">
                      {inv.payment_method}
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-slate-800 mt-0.5 truncate">
                  {inv.customer_name || 'Walk-in Guest'} {inv.customer_phone ? `• ${inv.customer_phone}` : ''}
                </p>
                <p className="text-xs text-slate-500">{new Date(inv.created_at).toLocaleString('en-IN')}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-base font-bold text-slate-900">₹{parseFloat(inv.grand_total).toFixed(2)}</p>
                <p className="text-xs text-emerald-700 font-semibold">
                  +₹{parseFloat(inv.total_profit || 0).toFixed(2)} profit
                </p>
                <div className="flex items-center justify-end gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setModalAction('print');
                      setViewInvoice(inv);
                    }}
                    className="text-brand-accent text-xs font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    <Receipt size={12} /> PRINT BILL
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => {
                      setModalAction('pdf');
                      setViewInvoice(inv);
                    }}
                    className="text-slate-700 text-xs font-semibold hover:underline"
                  >
                    DOWNLOAD PDF
                  </button>
                </div>
              </div>
            </div>
          ))}
          {invoices.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-400">No bills generated yet.</div>
          )}
        </div>
      </div>

      <BillModal
        invoice={viewInvoice}
        warehouse={activeWarehouse}
        initialAction={modalAction}
        onClose={() => {
          setViewInvoice(null);
          setModalAction(null);
        }}
      />

      {/* Staff Order History Drawer */}
      {showStaffHistory && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="font-bold text-lg text-slate-800">My Order History</h2>
              <div className="flex items-center gap-2">
                 <button onClick={fetchStaffOrders} className="text-brand-accent text-xs font-semibold underline">Refresh</button>
                 <button onClick={() => setShowStaffHistory(false)} className="text-slate-500 hover:bg-slate-200 p-1 rounded-full text-xl leading-none">&times;</button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {staffOrders.map(order => (
                <div key={order.id} className="border border-slate-200 rounded-xl p-4 shadow-sm relative overflow-hidden">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs text-slate-400 font-medium">{new Date(order.created_at).toLocaleString()}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                      order.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                      order.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800 mb-1">{order.shop_name} ({order.native})</p>

                  {order.status === 'PENDING' && <p className="text-xs text-amber-600 font-medium mb-2">Waiting for Admin confirmation...</p>}
                  {order.status === 'CONFIRMED' && <p className="text-xs text-green-600 font-medium mb-2 bg-green-50 p-1.5 rounded">Your bill will ready go and collect</p>}
                  {order.status === 'REJECTED' && <p className="text-xs text-red-600 font-medium mb-2 bg-red-50 p-1.5 rounded">Unfortunately order cancelled</p>}

                  <div className="bg-slate-50 p-2 rounded-lg text-xs space-y-1 mt-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-slate-600">
                        <span className="truncate pr-2">{item.item_title}</span>
                        <span className="font-semibold text-slate-800">x{item.qty}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {staffOrders.length === 0 && <p className="text-center text-sm text-slate-400 py-10">No orders submitted yet.</p>}
            </div>
          </div>
        </div>
      )}

      {/* Welcome Balamurugan Overlay */}
      {showWelcome && (
        <div className="fixed inset-0 z-[100] bg-slate-900/95 flex flex-col items-center justify-center animate-in fade-in duration-1000 backdrop-blur-sm p-4">
          <div className="text-center space-y-6 max-w-2xl mx-auto flex flex-col items-center">
            <img src="https://upload.wikimedia.org/wikipedia/commons/4/4b/Batu_Caves_Murugan_statue.jpg" alt="Lord Murugan" className="w-32 h-48 md:w-48 md:h-64 object-cover rounded-full border-4 border-amber-500/30 shadow-[0_0_30px_rgba(217,119,6,0.3)] mb-4" />
            <h1 className="text-5xl md:text-7xl text-amber-500 italic drop-shadow-[0_0_15px_rgba(217,119,6,0.5)]" style={{ fontFamily: "'Great Vibes', cursive" }}>
              Balamurugan Shop
            </h1>
            <div className="space-y-2">
              <p className="text-amber-200/90 text-lg md:text-xl font-medium tracking-wide">
                வணக்கம் • Welcome to Balamurugan Shop
              </p>
              <p className="text-emerald-400/90 text-sm md:text-base font-medium tracking-wide uppercase">
                Staff Session Verified & Active
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mt-8 w-full max-w-md backdrop-blur-md">
               <p className="text-slate-100 font-semibold text-sm md:text-base">
                 Staff: {user?.name || 'dsdsa'} ({user?.role || 'CASHIER'}) | Shop: {shop || 'Balamurugan Supermarket'} | Native: {native || 'Madurai'}
               </p>
            </div>

            <button
              onClick={() => setShowWelcome(false)}
              className="mt-8 text-amber-950 bg-amber-500 hover:bg-amber-400 px-8 py-3 rounded-full font-bold transition shadow-[0_0_20px_rgba(217,119,6,0.4)] hover:shadow-[0_0_30px_rgba(217,119,6,0.6)]"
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
