import React, { useState, useEffect, useContext } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { WarehouseContext } from '../context/WarehouseContext';

const Staff = () => {
  const [staff, setStaff] = useState([]);
  const { warehouses } = useContext(WarehouseContext);
  const [formData, setFormData] = useState({ name: '', phone: '', role: 'CASHIER', warehouse_id: '', password: '' });
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data } = await api.get('/staff');
    setStaff(data);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = { ...formData };
    if (!payload.password) delete payload.password;
    if (!payload.warehouse_id) payload.warehouse_id = null;

    if (editingId) {
      await api.put(`/staff/${editingId}`, payload);
    } else {
      await api.post('/staff', payload);
    }
    setShowModal(false);
    setEditingId(null);
    loadData();
  };

  const handleEdit = (s) => {
    setFormData({ ...s, password: '', warehouse_id: s.warehouse_id || '' });
    setEditingId(s.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if(confirm('Are you sure?')) {
      await api.delete(`/staff/${id}`);
      loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Staff</h2>
          <p className="text-gray-500">Manage employee accounts and roles.</p>
        </div>
        <button className="btn-primary" onClick={() => { setFormData({ name: '', phone: '', role: 'CASHIER', warehouse_id: '', password: '' }); setEditingId(null); setShowModal(true); }}>
          <Plus size={18} /> Add Staff
        </button>
      </div>

      <div className="card-container overflow-hidden p-0">
        <table className="w-full text-left border-collapse">
          <thead className="bg-brand-bg text-gray-600 text-sm border-b border-brand-border">
            <tr>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Phone</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Warehouse</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {staff.map(s => (
              <tr key={s.id} className="border-b border-brand-border hover:bg-gray-50">
                <td className="py-3 px-4 font-medium">{s.name}</td>
                <td className="py-3 px-4">{s.phone}</td>
                <td className="py-3 px-4"><span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-semibold">{s.role}</span></td>
                <td className="py-3 px-4">{s.warehouse_name || 'N/A'}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => handleEdit(s)} className="text-blue-600 p-1"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(s.id)} className="text-red-600 p-1 ml-2"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-4">{editingId ? 'Edit Staff' : 'New Staff'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input required type="text" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input required type="text" className="input-field" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Role</label>
                  <select className="input-field" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                    <option value="ADMIN">ADMIN</option>
                    <option value="MANAGER">MANAGER</option>
                    <option value="CASHIER">CASHIER</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Warehouse</label>
                  <select className="input-field" value={formData.warehouse_id} onChange={e => setFormData({...formData, warehouse_id: e.target.value})}>
                    <option value="">All / None</option>
                    {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password {editingId && '(Leave empty to keep)'}</label>
                <input type="password" required={!editingId} className="input-field" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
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

export default Staff;