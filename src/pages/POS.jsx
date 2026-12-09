import React, { useState, useEffect, useContext } from 'react';
import api from '../api';
import { WarehouseContext } from '../context/WarehouseContext';
import { Package, TrendingUp, IndianRupee, Users, PlusCircle, Receipt, Trash2, Camera } from 'lucide-react';

const POS = () => {
  const { activeWarehouse } = useContext(WarehouseContext);

  const [summary, setSummary] = useState({});
  const [invoices, setInvoices] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);

  // POS State
  const [rateType, setRateType] = useState('REGULAR');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [photoUrl, setPhotoUrl] = useState('');

  // Quick Entry State
  const [quickTitle, setQuickTitle] = useState('');
  const [quickRate, setQuickRate] = useState('');
  const [quickQty, setQuickQty] = useState(1);
  const [quickBuyRate, setQuickBuyRate] = useState(0);

  // Search & Filter
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  // Receipt Modal
  const [viewInvoice, setViewInvoice] = useState(null);

  useEffect(() => {
    if (activeWarehouse) {
      loadDashboard();
    }
  }, [activeWarehouse]);

  const loadDashboard = async () => {
    try {
      const [sumRes, invRes, prodRes, custRes] = await Promise.all([
        api.get(`/billing/summary?warehouse_id=${activeWarehouse.id}`),
        api.get(`/billing/invoices?warehouse_id=${activeWarehouse.id}`),
        api.get(`/products?warehouse_id=${activeWarehouse.id}`),
        api.get('/customers')
      ]);
      setSummary(sumRes.data);
      setInvoices(invRes.data);
      setProducts(prodRes.data);
      setCustomers(custRes.data);
    } catch(err) {
      console.error(err);
    }
  };

  const getAppliedRate = (prod, rType) => {
    return rType === 'FAVOURITE' ? parseFloat(prod.fav_rate) : parseFloat(prod.sell_rate);
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.product_id === product.id);
    const applied = getAppliedRate(product, rateType);
    if (existing) {
      setCart(cart.map(i => i.product_id === product.id ? { ...i, qty: i.qty + 1, line_total: (i.qty + 1) * i.applied_rate } : i));
    } else {
      setCart([...cart, {
        product_id: product.id,
        item_title: product.title,
        qty: 1,
        buy_rate: product.buy_rate,
        applied_rate: applied,
        line_total: applied
      }]);
    }
  };

  const addQuickItem = (e) => {
    e.preventDefault();
    if(!quickTitle || !quickRate) return;
    const r = parseFloat(quickRate);
    const q = parseInt(quickQty);
    setCart([...cart, {
      product_id: null,
      item_title: quickTitle,
      qty: q,
      buy_rate: quickBuyRate, // Defaults to 0 if not tracked
      applied_rate: r,
      line_total: r * q
    }]);
    setQuickTitle(''); setQuickRate(''); setQuickQty(1); setQuickBuyRate(0);
  };

  const updateCartQty = (idx, newQty) => {
    if (newQty < 1) return;
    const newCart = [...cart];
    newCart[idx].qty = newQty;
    newCart[idx].line_total = newQty * newCart[idx].applied_rate;
    setCart(newCart);
  };

  const removeCartItem = (idx) => {
    setCart(cart.filter((_, i) => i !== idx));
  };

  // Switch rate type dynamically
  useEffect(() => {
    setCart(cart.map(item => {
      if (item.product_id) {
        const p = products.find(prod => prod.id === item.product_id);
        if (p) {
          const newRate = getAppliedRate(p, rateType);
          return { ...item, applied_rate: newRate, line_total: newRate * item.qty };
        }
      }
      return item; // Keep quick items unchanged
    }));
  }, [rateType, products]);

  const selectCustomer = (c) => {
    setSelectedCustomerId(c.id);
    setCustomerName(c.name);
    setCustomerPhone(c.phone);
    setRateType(c.customer_type);
  };

  const calculateTotals = () => {
    const subtotal = cart.reduce((acc, i) => acc + i.line_total, 0);
    return { subtotal, grand_total: subtotal };
  };

  const submitBill = async () => {
    if (cart.length === 0) return alert('Cart is empty!');
    const totals = calculateTotals();
    const payload = {
      warehouse_id: activeWarehouse.id,
      customer_id: selectedCustomerId,
      customer_name: customerName,
      customer_phone: customerPhone,
      rate_type: rateType,
      subtotal: totals.subtotal,
      grand_total: totals.grand_total,
      total_profit: 0, // Backend calculates real total profit based on line items, but let's pass 0
      photo_url: photoUrl,
      items: cart
    };

    try {
      await api.post('/billing/invoices', payload);
      setCart([]);
      setCustomerName(''); setCustomerPhone(''); setSelectedCustomerId(null);
      setRateType('REGULAR'); setPhotoUrl('');
      loadDashboard();
    } catch(err) {
      alert('Error creating bill: ' + err.message);
    }
  };

  const filteredProducts = products.filter(p =>
    (category === 'All' || p.category === category) &&
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  if (!activeWarehouse) return <div className="p-10 text-center">Loading Workspace...</div>;

  const { subtotal } = calculateTotals();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-gray-800">Bill System Management</h2>
          <span className="bg-brand-accent/10 text-brand-accent text-xs px-2 py-1 rounded-full font-bold uppercase tracking-wider">Billing & POS System</span>
        </div>
        <p className="text-gray-500 mt-1">Manage product inventory, buying/selling rates, VIP pricing, and live POS billing for <span className="font-semibold text-brand-accent">{activeWarehouse.name}</span></p>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-container flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-xl text-blue-600"><Package size={24} /></div>
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-1">TOTAL PRODUCTS</p>
            <p className="text-xl font-bold text-gray-800">{summary.total_products || 0}</p>
            {summary.out_of_stock_count > 0 && <p className="text-xs text-red-500 mt-1">{summary.out_of_stock_count} out of stock</p>}
          </div>
        </div>
        <div className="card-container flex items-center gap-4">
          <div className="bg-purple-100 p-3 rounded-xl text-purple-600"><TrendingUp size={24} /></div>
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-1">INVENTORY VALUE (BUY COST)</p>
            <p className="text-xl font-bold text-gray-800">₹{summary.inventory_buy_value || 0}</p>
          </div>
        </div>
        <div className="card-container flex items-center gap-4">
          <div className="bg-amber-100 p-3 rounded-xl text-amber-600"><IndianRupee size={24} /></div>
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-1">TODAY'S REVENUE</p>
            <p className="text-xl font-bold text-gray-800">₹{summary.todays_revenue || 0}</p>
            <p className="text-xs text-gray-500 mt-1">{summary.todays_bill_count} bills today</p>
          </div>
        </div>
        <div className="card-container flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-xl text-green-600"><Users size={24} /></div>
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-1">NET PROFIT EARNED</p>
            <p className="text-xl font-bold text-gray-800">₹{summary.net_profit_earned || 0}</p>
            <p className="text-xs text-gray-500 mt-1">{summary.total_completed_bills} completed bills</p>
          </div>
        </div>
      </div>

      {/* Split Main View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Left: Product Inventory Catalog */}
        <div className="lg:col-span-7 card-container flex flex-col p-5 h-[650px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg border-b-2 border-brand-accent pb-1 inline-block">Product Inventory Catalog</h3>
            <input type="text" placeholder="Search products..." className="input-field w-64 bg-gray-50" value={search} onChange={e=>setSearch(e.target.value)} />
          </div>

          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {['All', 'Electronics', 'Groceries', 'Apparel', 'Stationery', 'Beverages', 'General'].map(cat => (
              <button key={cat} onClick={() => setCategory(cat)} className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap ${category === cat ? 'bg-brand-accent text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pr-2 flex-1 content-start">
            {filteredProducts.map(p => (
              <div key={p.id} className="border border-brand-border rounded-xl p-3 flex flex-col hover:shadow-md transition bg-white group relative">
                <span className="absolute top-2 right-2 bg-gray-100 text-[10px] font-bold px-1.5 rounded text-gray-500">{p.category}</span>
                <div className="h-24 bg-brand-bg rounded-lg mb-2 flex items-center justify-center overflow-hidden">
                  {p.image_url ? <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" /> : <Package size={32} className="text-gray-300" />}
                </div>
                <h4 className="font-semibold text-gray-800 text-sm mb-1 truncate" title={p.title}>{p.title}</h4>
                <p className={`text-xs font-semibold mb-2 ${p.stock_quantity > 0 ? 'text-green-600' : 'text-red-500'}`}>Stock: {p.stock_quantity} left</p>

                <div className="grid grid-cols-2 gap-1 text-[11px] mb-3">
                  <div className="bg-gray-50 p-1 rounded text-center"><span className="text-gray-400 block">SELL</span>₹{p.sell_rate}</div>
                  <div className="bg-amber-50 p-1 rounded text-center text-amber-700"><span className="text-amber-400 block">FAV</span>₹{p.fav_rate}</div>
                </div>

                <button onClick={() => addToCart(p)} disabled={p.stock_quantity <= 0} className="btn-secondary w-full py-1.5 text-sm mt-auto">
                  <PlusCircle size={16}/> Add to Bill
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live POS Billing */}
        <div className="col-span-5 flex flex-col gap-4">
          <div className="card-container flex-1 flex flex-col p-5 space-y-5">
            <h3 className="font-bold text-lg border-b border-brand-border pb-2">Live POS Billing</h3>

            {/* Customer & Rate Type */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">CUSTOMER TYPE</label>
                <div className="flex bg-gray-100 p-1 rounded-lg">
                  <button className={`flex-1 py-1.5 text-sm font-medium rounded-md ${rateType === 'REGULAR' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500'}`} onClick={() => setRateType('REGULAR')}>Regular</button>
                  <button className={`flex-1 py-1.5 text-sm font-medium rounded-md ${rateType === 'FAVOURITE' ? 'bg-brand-gold text-amber-900 shadow-sm' : 'text-gray-500'}`} onClick={() => setRateType('FAVOURITE')}>Favourite</button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">CUSTOMER (OPTIONAL)</label>
                <div className="flex gap-2">
                  <input type="text" placeholder="Name" className="input-field py-1.5 text-sm w-1/2" value={customerName} onChange={e => setCustomerName(e.target.value)} />
                  <input type="text" placeholder="Phone" className="input-field py-1.5 text-sm w-1/2" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
                </div>
              </div>
            </div>

            {/* Quick Pick Favourites */}
            {customers.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-medium text-gray-400 self-center">Quick-Pick:</span>
                {customers.slice(0,5).map(c => (
                  <button key={c.id} onClick={() => selectCustomer(c)} className={`text-xs px-2 py-1 rounded-full font-medium ${c.customer_type === 'FAVOURITE' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700'}`}>
                    {c.name}
                  </button>
                ))}
              </div>
            )}

            {/* Quick Item Form */}
            <form onSubmit={addQuickItem} className="bg-brand-bg p-3 rounded-xl border border-brand-border flex items-end gap-2">
              <div className="flex-1">
                <label className="block text-[10px] font-semibold text-gray-500 mb-1">POS Item</label>
                <input required type="text" placeholder="Name" className="input-field py-1 text-sm px-2" value={quickTitle} onChange={e => setQuickTitle(e.target.value)} />
              </div>
              <div className="w-16">
                <label className="block text-[10px] font-semibold text-gray-500 mb-1">Rate(₹)</label>
                <input required type="number" step="0.01" className="input-field py-1 text-sm px-2" value={quickRate} onChange={e => setQuickRate(e.target.value)} />
              </div>
              <div className="w-14">
                <label className="block text-[10px] font-semibold text-gray-500 mb-1">Qty</label>
                <input required type="number" min="1" className="input-field py-1 text-sm px-2" value={quickQty} onChange={e => setQuickQty(e.target.value)} />
              </div>
              <button type="submit" className="btn-secondary py-1 px-2"><PlusCircle size={14}/></button>
            </form>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto min-h-[150px] border border-gray-100 rounded-lg">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-500 sticky top-0">
                  <tr>
                    <th className="py-2 px-2">Item</th>
                    <th className="py-2 px-1 w-16 text-center">Rate</th>
                    <th className="py-2 px-1 w-20 text-center">Qty</th>
                    <th className="py-2 px-1 w-16 text-right">Total</th>
                    <th className="py-2 px-2 w-8"></th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item, idx) => (
                    <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-2 px-2 font-medium text-gray-700 truncate max-w-[120px]">{item.item_title}</td>
                      <td className="py-2 px-1 text-center">₹{item.applied_rate}</td>
                      <td className="py-2 px-1 text-center flex items-center justify-center gap-1">
                        <button onClick={() => updateCartQty(idx, item.qty - 1)} className="bg-gray-200 text-gray-600 rounded px-1.5">-</button>
                        <span className="w-6 text-center">{item.qty}</span>
                        <button onClick={() => updateCartQty(idx, item.qty + 1)} className="bg-gray-200 text-gray-600 rounded px-1.5">+</button>
                      </td>
                      <td className="py-2 px-1 text-right font-semibold">₹{item.line_total}</td>
                      <td className="py-2 px-2 text-right">
                        <button onClick={() => removeCartItem(idx)} className="text-red-400 hover:text-red-600"><Trash2 size={16}/></button>
                      </td>
                    </tr>
                  ))}
                  {cart.length === 0 && <tr><td colSpan="5" className="text-center py-6 text-gray-400">Cart is empty</td></tr>}
                </tbody>
              </table>
            </div>

            {/* Total & Submit */}
            <div className="pt-3 border-t border-brand-border space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Camera size={16}/> <input type="text" placeholder="Attach Photo to Bill (URL)" className="border-b border-gray-300 focus:outline-none focus:border-brand-accent px-1 py-0.5 flex-1 bg-transparent" value={photoUrl} onChange={e=>setPhotoUrl(e.target.value)} />
              </div>
              <div className="flex items-center justify-between">
                <div className="text-xl font-bold text-gray-800">Grand Total: ₹{subtotal.toFixed(2)}</div>
                <button onClick={submitBill} className="btn-primary px-4 py-2"><Receipt size={18}/> Complete Bill</button>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Section: Recent Bills & Sales History */}
      <div className="card-container flex flex-col p-0 overflow-hidden h-[300px]">
        <div className="p-4 border-b border-brand-border bg-gray-50">
          <h3 className="font-bold text-gray-800">Recent Bills & Sales History</h3>
        </div>
        <div className="flex-1 overflow-y-auto">
          {invoices.map(inv => (
            <div key={inv.id} className="p-4 border-b border-gray-100 hover:bg-gray-50 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-brand-accent text-sm">{inv.invoice_number}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${inv.rate_type === 'FAVOURITE' ? 'bg-amber-100 text-amber-700' : 'bg-gray-200 text-gray-600'}`}>{inv.rate_type}</span>
                </div>
                <p className="text-sm font-medium text-gray-800 mt-1">{inv.customer_name || 'Guest'} - {inv.customer_phone}</p>
                <p className="text-xs text-gray-500">{new Date(inv.created_at).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-gray-800">₹{inv.grand_total}</p>
                <p className="text-xs text-green-600 font-semibold mb-1">+₹{inv.total_profit} profit</p>
                <button onClick={() => setViewInvoice(inv)} className="text-blue-600 text-xs font-medium hover:underline flex items-center justify-end gap-1"><Receipt size={12}/> View Receipt</button>
              </div>
            </div>
          ))}
          {invoices.length === 0 && <div className="p-6 text-center text-gray-400">No bills today.</div>}
        </div>
      </div>

      {/* Receipt Modal */}
      {viewInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm overflow-hidden flex flex-col">
            <div className="p-6 bg-brand-bg border-b border-dashed border-gray-300 text-center">
              <h2 className="text-xl font-bold text-gray-800">Balamurugan Shop</h2>
              <p className="text-sm text-gray-500">{activeWarehouse?.name}</p>
              <p className="text-xs text-gray-400">{activeWarehouse?.phone}</p>
            </div>
            <div className="p-6 flex-1 overflow-y-auto">
              <div className="flex justify-between text-sm mb-4">
                <div className="font-bold text-gray-800">{viewInvoice.invoice_number}</div>
                <div className="text-gray-500">{new Date(viewInvoice.created_at).toLocaleDateString()}</div>
              </div>
              <div className="text-sm mb-4 border-b border-gray-100 pb-4">
                <p><span className="text-gray-500">Customer:</span> {viewInvoice.customer_name || 'Walk-in Guest'}</p>
                <p><span className="text-gray-500">Phone:</span> {viewInvoice.customer_phone || 'N/A'}</p>
                <p><span className="text-gray-500">Rate:</span> {viewInvoice.rate_type}</p>
              </div>
              <table className="w-full text-sm mb-4">
                <thead className="border-b border-gray-200">
                  <tr className="text-left text-gray-500"><th className="pb-2">Item</th><th className="pb-2 text-center">Qty</th><th className="pb-2 text-right">Amt</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {viewInvoice.items?.map((item, i) => (
                    <tr key={i}>
                      <td className="py-2 max-w-[120px] truncate">{item.item_title} <br/><span className="text-xs text-gray-400">@ ₹{item.applied_rate}</span></td>
                      <td className="py-2 text-center">{item.qty}</td>
                      <td className="py-2 text-right">₹{item.line_total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-between font-bold text-lg pt-4 border-t border-gray-200">
                <span>TOTAL</span>
                <span>₹{viewInvoice.grand_total}</span>
              </div>
              {viewInvoice.photo_url && (
                <div className="mt-4 flex justify-center">
                   <img src={viewInvoice.photo_url} alt="Attachment" className="max-h-24 rounded border border-gray-200" />
                </div>
              )}
            </div>
            <div className="p-4 border-t border-gray-200 flex gap-2">
              <button onClick={() => setViewInvoice(null)} className="flex-1 btn-outline">Close</button>
              <button onClick={() => window.print()} className="flex-1 btn-primary">Print</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;