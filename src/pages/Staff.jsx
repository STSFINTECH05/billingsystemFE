import React, { useState, useEffect, useContext } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, UserCheck, UserX, AlertCircle, CheckCircle2 } from 'lucide-react';
import { WarehouseContext } from '../context/WarehouseContext';

const EMPTY_FORM = {
  name: '',
  phone: '',
  username: '',
  email: '',
  role: 'CASHIER',
  warehouse_id: '',
  password: '',
  is_active: true,
};

const Staff = () => {
  const [staff, setStaff] = useState([]);
  const { warehouses } = useContext(WarehouseContext);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [modalError, setModalError] = useState('');

  // Staff Orders State
  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [activeStaffOrders, setActiveStaffOrders] = useState([]);
  const [selectedStaffName, setSelectedStaffName] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/staff');
      setStaff(Array.isArray(data) ? data : []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.error || 'Failed to load staff list' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setModalError('');
    setSaving(true);

    const payload = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      username: formData.username.trim(),
      email: formData.email.trim(),
      role: formData.role,
      warehouse_id: formData.warehouse_id || null,
      is_active: Boolean(formData.is_active),
    };
    if (formData.password) {
      payload.password = formData.password;
    }

    try {
      if (editingId) {
        await api.put(`/staff/${editingId}`, payload);
        setFeedback({ type: 'success', text: `Staff "${payload.name}" updated.` });
      } else {
        await api.post('/staff', payload);
        setFeedback({ type: 'success', text: `Staff "${payload.name}" added.` });
      }
      setShowModal(false);
      setEditingId(null);
      setFormData(EMPTY_FORM);
      await loadData();
    } catch (err) {
      setModalError(err.response?.data?.error || 'Failed to save staff member');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (s) => {
    setFormData({
      name: s.name || '',
      phone: s.phone || '',
      username: s.username || '',
      email: s.email || '',
      role: s.role || 'CASHIER',
      warehouse_id: s.warehouse_id || '',
      password: '',
      is_active: s.is_active !== false,
    });
    setEditingId(s.id);
    setModalError('');
    setShowModal(true);
  };

  const handleToggleStatus = async (s) => {
    const nextStatus = !s.is_active;
    try {
      await api.patch(`/staff/${s.id}/status`, { is_active: nextStatus });
      setFeedback({
        type: 'success',
        text: `${s.name} is now ${nextStatus ? 'enabled' : 'disabled'}.`,
      });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.error || 'Failed to update status' });
    }
  };

  const handleDelete = async (s) => {
    if (confirm(`Delete staff member "${s.name}"?`)) {
      try {
        await api.delete(`/staff/${s.id}`);
        setFeedback({ type: 'success', text: `Staff "${s.name}" deleted.` });
        await loadData();
      } catch (err) {
        setFeedback({ type: 'error', text: err.response?.data?.error || 'Failed to delete staff' });
      }
    }
  };

  const handleViewOrders = async (s) => {
    setSelectedStaffName(s.name);
    try {
      const res = await api.get(`/staff-orders?staff_id=${s.id}`);
      setActiveStaffOrders(res.data);
      setShowOrdersModal(true);
    } catch(err) {
      alert("Failed to load orders");
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.patch(`/staff-orders/${orderId}/status`, { status: newStatus });
      setActiveStaffOrders(prev => prev.map(o => o.id === orderId ? res.data : o));
    } catch(err) {
      alert("Failed to update status");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#F6F4EF]">Staff Management</h2>
          <p className="text-sm text-[#A3A8B4]">
            Add staff accounts with hashed passwords, edit details, enable/disable access, or remove staff.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary text-sm"
          onClick={() => {
            setFormData(EMPTY_FORM);
            setEditingId(null);
            setModalError('');
            setShowModal(true);
          }}
        >
          <Plus size={17} /> Add Staff
        </button>
      </div>

      {feedback.text && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm flex items-center justify-between ${
            feedback.type === 'error'
              ? 'bg-red-500/15 border-red-400/35 text-red-300'
              : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
          }`}
        >
          <span className="flex items-center gap-2 font-medium">
            {feedback.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            {feedback.text}
          </span>
          <button type="button" onClick={() => setFeedback({ type: '', text: '' })} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="card-container overflow-hidden p-0">
        {loading ? (
          <div className="py-12 text-center text-sm text-[#A3A8B4]">Loading staff...</div>
        ) : staff.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#A3A8B4]">No staff accounts found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-[#15181E] text-[#A3A8B4] text-xs uppercase border-b border-[#E5C158]/20">
                <tr>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Mobile</th>
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Warehouse</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5C158]/10">
                {staff.map((s) => (
                  <tr key={s.id} className="hover:bg-[#15181E]/70">
                    <td className="py-3 px-4 font-semibold text-[#F6F4EF]">{s.name}</td>
                    <td className="py-3 px-4 text-[#A3A8B4]">{s.phone}</td>
                    <td className="py-3 px-4 text-[#A3A8B4]">{s.username || '—'}</td>
                    <td className="py-3 px-4">
                      <span className="bg-[#E5C158]/15 text-[#E5C158] border border-[#E5C158]/30 text-xs px-2 py-0.5 rounded-full font-semibold">
                        {s.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#A3A8B4]">{s.warehouse_name || 'All Warehouses'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          s.is_active
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                            : 'bg-red-500/15 text-red-300 border border-red-400/30'
                        }`}
                      >
                        {s.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(s)}
                        className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded mr-1 ${
                          s.is_active
                            ? 'text-[#E5C158] hover:bg-[#E5C158]/15'
                            : 'text-emerald-400 hover:bg-emerald-500/15'
                        }`}
                        title={s.is_active ? 'Disable staff' : 'Enable staff'}
                      >
                        {s.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
                        {s.is_active ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleViewOrders(s)}
                        className="text-[#E5C158] hover:bg-[#E5C158]/15 px-2 py-1 rounded text-xs font-bold mr-1"
                        title="View Orders"
                      >
                        Orders
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(s)}
                        className="text-[#A3A8B4] hover:text-[#E5C158] p-1.5 rounded hover:bg-[#E5C158]/15 transition"
                        title="Edit staff"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(s)}
                        className="text-[#A3A8B4] hover:text-red-400 p-1.5 rounded hover:bg-red-500/15 ml-1 transition"
                        title="Delete staff"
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
            <h3 className="text-lg font-bold text-[#F6F4EF] mb-4">{editingId ? 'Edit Staff' : 'Add New Staff'}</h3>

            {modalError && (
              <div className="bg-red-500/15 border border-red-400/35 text-red-300 px-3 py-2 rounded-lg text-xs mb-4">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Full Name *</label>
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
                  <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Mobile *</label>
                  <input
                    required
                    type="text"
                    className="input-field"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Username</label>
                  <input
                    type="text"
                    placeholder="e.g., cashier1"
                    className="input-field"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Email (Optional, for notifications)</label>
                <input
                  type="email"
                  placeholder="staff@example.com"
                  className="input-field"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Role</label>
                  <select
                    className="input-field"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="CASHIER">CASHIER</option>
                    <option value="MANAGER">MANAGER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Warehouse</label>
                  <select
                    className="input-field"
                    value={formData.warehouse_id}
                    onChange={(e) => setFormData({ ...formData, warehouse_id: e.target.value })}
                  >
                    <option value="">All / Any</option>
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">
                  Password {editingId ? '(Leave empty to keep current)' : '*'}
                </label>
                <input
                  type="password"
                  required={!editingId}
                  className="input-field"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-[#A3A8B4] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formData.is_active)}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="rounded border-[#E5C158]/40 bg-[#111318] text-[#E5C158]"
                />
                <span>Active account (can sign in)</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5C158]/20">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary text-sm">
                  {saving ? 'Saving...' : 'Save Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Orders Admin Modal */}
      {showOrdersModal && (
        <div className="fixed inset-0 z-50 bg-[#07080B]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#191C23] border border-[#E5C158]/30 rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] text-[#F6F4EF]">
            <div className="px-5 py-4 border-b border-[#E5C158]/20 flex justify-between items-center bg-[#0F1115] rounded-t-xl">
              <h3 className="font-bold text-lg text-[#F6F4EF]">Orders by {selectedStaffName}</h3>
              <button onClick={() => setShowOrdersModal(false)} className="text-[#A3A8B4] hover:text-[#F6F4EF]">
                <UserX size={20} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {activeStaffOrders.map(order => (
                <div key={order.id} className="border border-[#E5C158]/20 rounded-lg p-4 shadow-sm bg-[#1C1F26]">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs text-[#A3A8B4] font-medium">{new Date(order.created_at).toLocaleString()}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                      order.status === 'CONFIRMED' ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30' :
                      order.status === 'REJECTED' ? 'bg-red-500/15 text-red-300 border border-red-400/30' : 'bg-[#E5C158]/15 text-[#E5C158] border border-[#E5C158]/30'
                    }`}>
                      {order.status}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-[#F6F4EF]">{order.shop_name} ({order.native})</p>
                  <p className="text-xs text-[#A3A8B4] mb-2">Owner: {order.shop_owner_info}</p>

                  <div className="bg-[#15181E] p-2 rounded text-xs mb-3 border border-[#E5C158]/15">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-[#A3A8B4] mb-1">
                        <span className="truncate pr-2">{item.item_title}</span>
                        <span className="font-semibold text-[#F6F4EF]">x{item.qty}</span>
                      </div>
                    ))}
                  </div>

                  {order.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button onClick={() => handleUpdateOrderStatus(order.id, 'CONFIRMED')} className="bg-emerald-500 hover:bg-emerald-400 text-[#0D0E11] text-xs font-bold px-3 py-1.5 rounded flex-1">
                        Confirm Order
                      </button>
                      <button onClick={() => handleUpdateOrderStatus(order.id, 'REJECTED')} className="bg-red-500 hover:bg-red-400 text-white text-xs font-bold px-3 py-1.5 rounded flex-1">
                        Reject Order
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {activeStaffOrders.length === 0 && <p className="text-center text-sm text-[#A3A8B4] py-6">No orders found for this staff member.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Staff;
