import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, Star } from 'lucide-react';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({ name: '', phone: '', customer_type: 'REGULAR', address: '' });
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data } = await api.get('/customers');
    setCustomers(data);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/customers/${editingId}`, formData);
    } else {
      await api.post('/customers', formData);
    }
    setShowModal(false);
    setEditingId(null);
    loadData();
  };

  const handleEdit = (cust) => {
    setFormData(cust);
    setEditingId(cust.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if(confirm('Are you sure?')) {
      await api.delete(`/customers/${id}`);
      loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Customers</h2>
          <p className="text-gray-500">Manage regular and favourite customers.</p>
        </div>
        <button className="btn-primary" onClick={() => { setFormData({ name: '', phone: '', customer_type: 'REGULAR', address: '' }); setEditingId(null); setShowModal(true); }}>
          <Plus size={18} /> Add Customer
        </button>
      </div>

      <div className="card-container overflow-hidden p-0">
        <table className="w-full text-left border-collapse">
          <thead className="bg-brand-bg text-gray-600 text-sm border-b border-brand-border">
            <tr>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Phone</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Address</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.id} className="border-b border-brand-border hover:bg-gray-50">
                <td className="py-3 px-4 font-medium">{c.name}</td>
                <td className="py-3 px-4">{c.phone}</td>
                <td className="py-3 px-4">
                  {c.customer_type === 'FAVOURITE' ? (
                    <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full font-semibold">
                      <Star size={12} className="fill-amber-500 text-amber-500" /> FAVOURITE
                    </span>
                  ) : (
                    <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full font-semibold">REGULAR</span>
                  )}
                </td>
                <td className="py-3 px-4 truncate max-w-xs">{c.address}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => handleEdit(c)} className="text-blue-600 p-1"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(c.id)} className="text-red-600 p-1 ml-2"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-4">{editingId ? 'Edit Customer' : 'New Customer'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input required type="text" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input type="text" className="input-field" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select className="input-field" value={formData.customer_type} onChange={e => setFormData({...formData, customer_type: e.target.value})}>
                    <option value="REGULAR">REGULAR</option>
                    <option value="FAVOURITE">FAVOURITE</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <textarea className="input-field" rows="3" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})}></textarea>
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

export default Customers;