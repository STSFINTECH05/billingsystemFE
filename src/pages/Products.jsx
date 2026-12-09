import React, { useState, useEffect, useContext } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { WarehouseContext } from '../context/WarehouseContext';
import { AuthContext } from '../context/AuthContext';
import SubscriptionModal from '../components/SubscriptionModal';

const Products = () => {
  const [products, setProducts] = useState([]);
  const { activeWarehouse } = useContext(WarehouseContext);
  const { user } = useContext(AuthContext);

  const [formData, setFormData] = useState({ title: '', category: 'General', buy_rate: '', sell_rate: '', fav_rate: '', image_url: '', stock_quantity: '' });
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [showSubModal, setShowSubModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  useEffect(() => {
    if(activeWarehouse) loadData();
  }, [activeWarehouse]);

  const loadData = async () => {
    const { data } = await api.get(`/products?warehouse_id=${activeWarehouse.id}`);
    setProducts(data);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = { ...formData, warehouse_id: activeWarehouse.id };
    if (!editingId) payload.initial_stock = payload.stock_quantity;

    if (editingId) {
      await api.put(`/products/${editingId}`, payload);
    } else {
      await api.post('/products', payload);
    }
    setShowModal(false);
    setEditingId(null);
    loadData();
  };

  const handleEdit = (prod) => {
    setFormData({
      title: prod.title, category: prod.category || 'General',
      buy_rate: prod.buy_rate, sell_rate: prod.sell_rate, fav_rate: prod.fav_rate,
      image_url: prod.image_url || '', stock_quantity: prod.stock_quantity || 0
    });
    setEditingId(prod.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if(confirm('Are you sure?')) {
      await api.delete(`/products/${id}`);
      loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Products Inventory</h2>
          <p className="text-gray-500">Managing catalog for <span className="font-semibold text-brand-accent">{activeWarehouse?.name}</span></p>
        </div>
        <button className="btn-primary" onClick={() => { setFormData({ title: '', category: 'General', buy_rate: '', sell_rate: '', fav_rate: '', image_url: '', stock_quantity: 0 }); setEditingId(null); setShowModal(true); }}>
          <Plus size={18} /> Add Product
        </button>
      </div>

      <div className="card-container overflow-hidden p-0">
        <table className="w-full text-left border-collapse">
          <thead className="bg-brand-bg text-gray-600 text-sm border-b border-brand-border">
            <tr>
              <th className="py-3 px-4">Product Title</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Buy Rate (₹)</th>
              <th className="py-3 px-4">Sell Rate (₹)</th>
              <th className="py-3 px-4">Fav Rate (₹)</th>
              <th className="py-3 px-4 text-center">Stock ({activeWarehouse?.code})</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} className="border-b border-brand-border hover:bg-gray-50">
                <td className="py-3 px-4 font-medium">{p.title}</td>
                <td className="py-3 px-4"><span className="bg-gray-100 text-xs px-2 py-1 rounded">{p.category}</span></td>
                <td className="py-3 px-4">₹{p.buy_rate}</td>
                <td className="py-3 px-4">₹{p.sell_rate}</td>
                <td className="py-3 px-4">₹{p.fav_rate}</td>
                <td className="py-3 px-4 text-center">
                  <span className={`font-bold ${p.stock_quantity <= 0 ? 'text-red-500' : 'text-green-600'}`}>{p.stock_quantity}</span>
                </td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => handleEdit(p)} className="text-blue-600 p-1"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(p.id)} className="text-red-600 p-1 ml-2"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-4">{editingId ? 'Edit Product' : 'New Product'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <input required type="text" className="input-field" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select className="input-field" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    {['Electronics', 'Groceries', 'Apparel', 'Stationery', 'Beverages', 'General'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Stock in {activeWarehouse?.code}</label>
                  <input required type="number" className="input-field" value={formData.stock_quantity} onChange={e => setFormData({...formData, stock_quantity: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Buy Rate (₹)</label>
                  <input required type="number" step="0.01" className="input-field" value={formData.buy_rate} onChange={e => setFormData({...formData, buy_rate: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Sell Rate (₹)</label>
                  <input required type="number" step="0.01" className="input-field" value={formData.sell_rate} onChange={e => setFormData({...formData, sell_rate: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Fav Rate (₹)</label>
                  <input required type="number" step="0.01" className="input-field" value={formData.fav_rate} onChange={e => setFormData({...formData, fav_rate: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Image</label>
                  <div className="flex items-center gap-3">
                    {formData.image_url && <img src={formData.image_url} alt="Preview" className="w-12 h-12 object-cover rounded border border-gray-200 shrink-0" />}
                    <input type="file" accept="image/*" className="input-field text-sm" onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => setFormData({...formData, image_url: reader.result});
                        reader.readAsDataURL(file);
                      }
                    }} />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;