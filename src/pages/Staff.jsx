import React, { useState, useEffect, useContext } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, UserCheck, UserX, AlertCircle, CheckCircle2 } from 'lucide-react';
import { WarehouseContext } from '../context/WarehouseContext';

const EMPTY_FORM = {
  name: '',
  phone: '',
  username: '',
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Staff Management</h2>
          <p className="text-sm text-slate-500">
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
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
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
          <div className="py-12 text-center text-sm text-slate-400">Loading staff...</div>
        ) : staff.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">No staff accounts found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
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
              <tbody className="divide-y divide-slate-100">
                {staff.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900">{s.name}</td>
                    <td className="py-3 px-4 text-slate-600">{s.phone}</td>
                    <td className="py-3 px-4 text-slate-600">{s.username || '—'}</td>
                    <td className="py-3 px-4">
                      <span className="bg-blue-50 text-blue-800 border border-blue-200 text-xs px-2 py-0.5 rounded-full font-semibold">
                        {s.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{s.warehouse_name || 'All Warehouses'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          s.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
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
                            ? 'text-amber-700 hover:bg-amber-50'
                            : 'text-emerald-700 hover:bg-emerald-50'
                        }`}
                        title={s.is_active ? 'Disable staff' : 'Enable staff'}
                      >
                        {s.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
                        {s.is_active ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(s)}
                        className="text-slate-600 hover:text-brand-accent p-1.5 rounded hover:bg-teal-50 transition"
                        title="Edit staff"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(s)}
                        className="text-slate-500 hover:text-red-600 p-1.5 rounded hover:bg-red-50 ml-1 transition"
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
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">{editingId ? 'Edit Staff' : 'Add New Staff'}</h3>

            {modalError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-xs mb-4">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile *</label>
                  <input
                    required
                    type="text"
                    className="input-field"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                  <input
                    type="text"
                    placeholder="e.g., cashier1"
                    className="input-field"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Warehouse</label>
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">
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

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formData.is_active)}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="rounded border-slate-300 text-brand-accent"
                />
                <span>Active account (can sign in)</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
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
    </div>
  );
};

export default Staff;
