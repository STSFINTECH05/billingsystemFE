import React, { useState, useEffect, useMemo } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, Star, Search, Users } from 'lucide-react';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', customer_type: 'REGULAR', address: '', area: '', gstin: '', state: '' });
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/customers');
      setCustomers(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/customers/${editingId}`, formData);
      } else {
        await api.post('/customers', formData);
      }
      setShowModal(false);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save customer');
    }
  };

  const handleEdit = (cust) => {
    setFormData({
      name: cust.name || '',
      phone: cust.phone || '',
      email: cust.email || '',
      customer_type: cust.customer_type || 'REGULAR',
      address: cust.address || '',
      area: cust.area || '',
      gstin: cust.gstin || '',
      state: cust.state || '',
    });
    setEditingId(cust.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this customer?')) {
      try {
        await api.delete(`/customers/${id}`);
        await loadData();
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to delete customer');
      }
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        String(c.name || '').toLowerCase().includes(q) ||
        String(c.phone || '').toLowerCase().includes(q) ||
        String(c.address || '').toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#F6F4EF]">Customers Directory</h2>
          <p className="text-sm text-[#A3A8B4]">Manage regular and favourite VIP customers for quick POS billing.</p>
        </div>
        <button
          type="button"
          className="btn-primary text-sm"
          onClick={() => {
            setFormData({ name: '', phone: '', email: '', customer_type: 'REGULAR', address: '', area: '', gstin: '', state: '' });
            setEditingId(null);
            setShowModal(true);
          }}
        >
          <Plus size={17} /> Add Customer
        </button>
      </div>

      {error && (
        <div className="bg-red-500/15 border border-red-400/35 text-red-300 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div className="card-container p-4">
        <div className="relative max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A3A8B4]" />
          <input
            type="text"
            placeholder="Search customers by name, phone, or address..."
            className="input-field pl-9 py-2"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card-container overflow-hidden p-0">
        {loading ? (
          <div className="py-12 text-center text-sm text-[#A3A8B4]">Loading customers...</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#A3A8B4] flex flex-col items-center">
            <Users size={28} className="mb-2 text-[#E5C158]/50" />
            No customers found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-[#15181E] text-[#A3A8B4] text-xs uppercase border-b border-[#E5C158]/20">
                <tr>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Tier</th>
                  <th className="py-3 px-4">Billing Address / Notes</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5C158]/10">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#15181E]/70">
                    <td className="py-3 px-4 font-semibold text-[#F6F4EF]">{c.name}</td>
                    <td className="py-3 px-4 text-[#A3A8B4]">{c.phone || '—'}</td>
                    <td className="py-3 px-4">
                      {c.customer_type === 'FAVOURITE' ? (
                        <span className="inline-flex items-center gap-1 bg-[#E5C158]/20 text-[#E5C158] border border-[#E5C158]/35 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                          <Star size={11} className="fill-[#E5C158] text-[#E5C158]" /> FAVOURITE
                        </span>
                      ) : (
                        <span className="bg-[#15181E] border border-[#E5C158]/20 text-[#A3A8B4] text-xs px-2.5 py-0.5 rounded-full font-semibold">
                          REGULAR
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#A3A8B4] truncate max-w-xs">{c.address || '—'}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleEdit(c)}
                        className="text-[#A3A8B4] hover:text-[#E5C158] p-1.5 rounded hover:bg-[#E5C158]/15 transition"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id)}
                        className="text-[#A3A8B4] hover:text-red-400 p-1.5 rounded hover:bg-red-500/15 ml-1 transition"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-[#07080B]/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#191C23] rounded-2xl w-full max-w-md p-6 shadow-2xl border border-[#E5C158]/30 text-[#F6F4EF]">
            <h3 className="text-lg font-bold text-[#F6F4EF] mb-4">{editingId ? 'Edit Customer' : 'New Customer'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Name *</label>
                <input
                  required
                  type="text"
                  className="input-field"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Phone</label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Tier</label>
                  <select
                    className="input-field"
                    value={formData.customer_type}
                    onChange={(e) => setFormData({ ...formData, customer_type: e.target.value })}
                  >
                    <option value="REGULAR">REGULAR</option>
                    <option value="FAVOURITE">FAVOURITE</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Email (Optional)</label>
                <input
                  type="email"
                  placeholder="customer@example.com"
                  className="input-field"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Area (Optional)</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g., T. Nagar"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Customer GSTIN (Optional)</label>
                  <input
                    type="text"
                    maxLength={15}
                    className="input-field uppercase"
                    placeholder="15-char GSTIN"
                    value={formData.gstin}
                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Address / To Details</label>
                <textarea
                  className="input-field"
                  rows="3"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5C158]/20">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline text-sm">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-sm">
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
