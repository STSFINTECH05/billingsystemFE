import React, { useState, useEffect, useContext, useMemo } from 'react';
import api from '../api';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  Package,
  AlertTriangle,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { WarehouseContext } from '../context/WarehouseContext';

const CATEGORIES = ['Groceries', 'Beverages', 'Stationery', 'Electronics', 'Apparel', 'General'];

const Products = () => {
  const [products, setProducts] = useState([]);
  const { activeWarehouse } = useContext(WarehouseContext);

  const [formData, setFormData] = useState({
    code: '',
    title: '',
    category: 'Groceries',
    buy_rate: '',
    sell_rate: '',
    fav_rate: '',
    hsn_code: '',
    mrp: '',
    pcs_per_case: '',
    gst_percent: '0',
    image_url: '',
    stock_quantity: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('ALL'); // ALL | LOW | OUT | HEALTHY
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    if (activeWarehouse) loadData();
  }, [activeWarehouse]);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/products?warehouse_id=${activeWarehouse.id}`);
      setProducts(data);
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.error || 'Failed to load products' });
    } finally {
      setLoading(false);
    }
  };

  const openNewModal = () => {
    setFormData({
      code: '',
      title: '',
      category: 'Groceries',
      buy_rate: '',
      sell_rate: '',
      fav_rate: '',
      hsn_code: '',
      mrp: '',
      pcs_per_case: '',
      gst_percent: '0',
      image_url: '',
      stock_quantity: 0,
    });
    setEditingId(null);
    setModalError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setModalError('');
    setSaving(true);

    const payload = {
      ...formData,
      code: formData.code.trim(),
      title: formData.title.trim(),
      warehouse_id: activeWarehouse.id,
      stock_quantity: Math.max(0, parseInt(formData.stock_quantity || 0, 10) || 0),
    };
    if (!editingId) {
      payload.initial_stock = payload.stock_quantity;
    }

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setFeedback({ type: 'success', text: `Product "${payload.title}" updated successfully.` });
      } else {
        await api.post('/products', payload);
        setFeedback({ type: 'success', text: `Product "${payload.title}" created successfully.` });
      }
      setShowModal(false);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setModalError(err.response?.data?.error || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (prod) => {
    setFormData({
      code: prod.code || '',
      title: prod.title || '',
      category: prod.category || 'General',
      buy_rate: prod.buy_rate ?? 0,
      sell_rate: prod.sell_rate ?? 0,
      fav_rate: prod.fav_rate ?? 0,
      hsn_code: prod.hsn_code || '',
      mrp: prod.mrp ?? '',
      pcs_per_case: prod.pcs_per_case ?? '',
      gst_percent: String(prod.gst_percent ?? 0),
      image_url: prod.image_url || '',
      stock_quantity: Math.max(0, parseInt(prod.stock_quantity || 0, 10)),
    });
    setEditingId(prod.id);
    setModalError('');
    setShowModal(true);
  };

  const handleDelete = async (prod) => {
    if (confirm(`Delete "${prod.title}"? This will remove it from all warehouses.`)) {
      try {
        await api.delete(`/products/${prod.id}`);
        setFeedback({ type: 'success', text: `Product "${prod.title}" deleted.` });
        await loadData();
      } catch (err) {
        setFeedback({ type: 'error', text: err.response?.data?.error || 'Failed to delete product' });
      }
    }
  };

  const metrics = useMemo(() => {
    let buyValue = 0;
    let sellValue = 0;
    let lowCount = 0;
    let outCount = 0;

    products.forEach((p) => {
      const qty = Math.max(0, parseInt(p.stock_quantity || 0, 10));
      buyValue += qty * (parseFloat(p.buy_rate || 0) || 0);
      sellValue += qty * (parseFloat(p.sell_rate || 0) || 0);
      if (qty <= 0) outCount += 1;
      else if (qty <= 10) lowCount += 1;
    });

    return { total: products.length, buyValue, sellValue, lowCount, outCount };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const qty = parseInt(p.stock_quantity || 0, 10);
      if (stockFilter === 'OUT' && qty > 0) return false;
      if (stockFilter === 'LOW' && (qty <= 0 || qty > 10)) return false;
      if (stockFilter === 'HEALTHY' && qty <= 10) return false;

      if (!q) return true;
      return (
        String(p.title || '').toLowerCase().includes(q) ||
        String(p.code || '').toLowerCase().includes(q) ||
        String(p.id) === q ||
        String(p.category || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, stockFilter]);

  if (!activeWarehouse) {
    return <div className="card-container text-center py-12 text-slate-500">Loading warehouse...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Products & Inventory Management</h2>
          <p className="text-sm text-slate-500">
            Create custom product names, assign unique product numbers/codes, and monitor stock for{' '}
            <span className="font-semibold text-slate-700">{activeWarehouse.name}</span>
          </p>
        </div>
        <button type="button" className="btn-primary text-sm" onClick={openNewModal}>
          <Plus size={17} /> Add Product
        </button>
      </div>

      {feedback.text && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm flex items-center justify-between ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <span className="flex items-center gap-2 font-medium">
            {feedback.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback({ type: '', text: '' })}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Inventory Valuation & Alert Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-container flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-teal-50 text-brand-accent">
            <Package size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Total Products</p>
            <p className="text-xl font-bold text-slate-900">{metrics.total}</p>
          </div>
        </div>
        <div className="card-container flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700">
            <IndianRupee size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Inventory Cost Value</p>
            <p className="text-xl font-bold text-slate-900">₹{metrics.buyValue.toFixed(2)}</p>
          </div>
        </div>
        <div className="card-container flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700">
            <IndianRupee size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Retail Stock Value</p>
            <p className="text-xl font-bold text-slate-900">₹{metrics.sellValue.toFixed(2)}</p>
          </div>
        </div>
        <div className="card-container flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700">
            <AlertTriangle size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Stock Alerts</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">
              <span className="text-amber-700">{metrics.lowCount} low</span> •{' '}
              <span className="text-red-600">{metrics.outCount} out</span>
            </p>
          </div>
        </div>
      </div>

      {/* Search & Stock Filters */}
      <div className="card-container p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by product code/number, name, or category..."
            className="input-field pl-9 py-2"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ALL', label: `All (${metrics.total})` },
            { id: 'LOW', label: `Low Stock (${metrics.lowCount})` },
            { id: 'OUT', label: `Out of Stock (${metrics.outCount})` },
            { id: 'HEALTHY', label: 'Healthy (>10)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStockFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                stockFilter === tab.id
                  ? 'bg-brand-accent text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product Table */}
      <div className="card-container overflow-hidden p-0">
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-400">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            No products found matching your search or filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Code / No.</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Purchase (₹)</th>
                  <th className="py-3 px-4 text-right">Selling (₹)</th>
                  <th className="py-3 px-4 text-right">Fav Rate (₹)</th>
                  <th className="py-3 px-4 text-center">Stock ({activeWarehouse.code})</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((p) => {
                  const qty = parseInt(p.stock_quantity || 0, 10);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <span className="inline-block bg-slate-100 text-slate-800 text-xs font-bold px-2 py-0.5 rounded">
                          {p.code || `#${p.id}`}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{p.title}</td>
                      <td className="py-3 px-4">
                        <span className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full">
                          {p.category || 'General'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-slate-600">₹{p.buy_rate}</td>
                      <td className="py-3 px-4 text-right font-semibold text-slate-900">₹{p.sell_rate}</td>
                      <td className="py-3 px-4 text-right text-amber-700">₹{p.fav_rate}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            qty <= 0
                              ? 'bg-red-100 text-red-700'
                              : qty <= 10
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {qty <= 0 ? 'Out (0)' : qty <= 10 ? `Low (${qty})` : qty}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleEdit(p)}
                          className="text-slate-600 hover:text-brand-accent p-1.5 rounded hover:bg-teal-50 transition"
                          title="Edit product"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="text-slate-500 hover:text-red-600 p-1.5 rounded hover:bg-red-50 ml-1 transition"
                          title="Delete product"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Assign a unique code/number (e.g. 1, 2, BV101) for instant POS search.
            </p>

            {modalError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-xs mb-4">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Code / Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 1"
                    className="input-field"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Rice"
                    className="input-field"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    className="input-field"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Stock ({activeWarehouse.code}) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    className="input-field"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Purchase Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    className="input-field"
                    value={formData.buy_rate}
                    onChange={(e) => setFormData({ ...formData, buy_rate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Selling Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    className="input-field"
                    value={formData.sell_rate}
                    onChange={(e) => setFormData({ ...formData, sell_rate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fav Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    className="input-field"
                    value={formData.fav_rate}
                    onChange={(e) => setFormData({ ...formData, fav_rate: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">HSN Code</label>
                  <input
                    type="text"
                    placeholder="e.g. 1006"
                    className="input-field"
                    value={formData.hsn_code}
                    onChange={(e) => setFormData({ ...formData, hsn_code: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Optional"
                    className="input-field"
                    value={formData.mrp}
                    onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pcs / Case</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    className="input-field"
                    value={formData.pcs_per_case}
                    onChange={(e) => setFormData({ ...formData, pcs_per_case: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">GST %</label>
                  <select
                    className="input-field"
                    value={formData.gst_percent}
                    onChange={(e) => setFormData({ ...formData, gst_percent: e.target.value })}
                  >
                    <option value="0">0%</option>
                    <option value="5">5%</option>
                    <option value="12">12%</option>
                    <option value="18">18%</option>
                    <option value="28">28%</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Product Image (Optional)</label>
                <div className="flex items-center gap-3">
                  {formData.image_url && (
                    <img
                      src={formData.image_url}
                      alt="Preview"
                      className="w-11 h-11 object-cover rounded-lg border border-slate-200 shrink-0"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="input-field text-xs"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => setFormData({ ...formData, image_url: reader.result });
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary text-sm">
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
