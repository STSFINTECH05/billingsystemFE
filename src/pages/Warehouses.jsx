import React, { useState, useEffect, useContext, useRef } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, Upload, FileDown, Package, X, Check, Search } from 'lucide-react';
import { WarehouseContext } from '../context/WarehouseContext';

const Warehouses = () => {
  const [warehouses, setLocalWarehouses] = useState([]);
  const { fetchWarehouses, activeWarehouse } = useContext(WarehouseContext);

  const [formData, setFormData] = useState({ name: '', code: '', location: '', manager_name: '', phone: '' });
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Excel Upload State
  const fileInputRef = useRef(null);
  const [uploadingWhId, setUploadingWhId] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');

  // Manage Inventory State
  const [managingWh, setManagingWh] = useState(null);
  const [whProducts, setWhProducts] = useState([]);
  const [searchProd, setSearchProd] = useState('');
  const [editingProdId, setEditingProdId] = useState(null);
  const [prodEditData, setProdEditData] = useState({});

  // Add Product Modal inside Inventory Panel
  const [showAddProdModal, setShowAddProdModal] = useState(false);
  const [newProdData, setNewProdData] = useState({ title: '', code: '', category: 'General', buy_rate: '', sell_rate: '', fav_rate: '', quantity: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data } = await api.get('/warehouses');
    setLocalWarehouses(data);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/warehouses/${editingId}`, formData);
    } else {
      await api.post('/warehouses', formData);
    }
    setShowModal(false);
    setFormData({ name: '', code: '', location: '', manager_name: '', phone: '' });
    setEditingId(null);
    loadData();
    fetchWarehouses();
  };

  const handleEdit = (wh) => {
    setFormData(wh);
    setEditingId(wh.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if(confirm('Are you sure?')) {
      await api.delete(`/warehouses/${id}`);
      loadData();
      fetchWarehouses();
    }
  };

  const handleFileUpload = async (e, whId) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadingWhId(whId);
    setUploadStatus('Uploading & Parsing Excel...');

    try {
      const res = await api.post(`/warehouses/${whId}/upload-excel`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadStatus(`Success! Imported/Updated ${res.data.imported_count} products.`);
      setTimeout(() => setUploadStatus(''), 4000);

      // If we are currently managing this warehouse's inventory, reload it
      if (managingWh?.id === whId) {
        loadWarehouseProducts(whId);
      }

      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      console.error(err);
      setUploadStatus(`Upload failed: ${err.response?.data?.error || err.message}`);
      setTimeout(() => setUploadStatus(''), 4000);
    } finally {
      setUploadingWhId(null);
    }
  };

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,Code,Title,Category,Buy Rate,Sell Rate,Fav Rate,Stock\nSKU-001,Sample Product,General,100,150,140,50";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Inventory_Template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openManageInventory = async (wh) => {
    setManagingWh(wh);
    loadWarehouseProducts(wh.id);
  };

  const loadWarehouseProducts = async (whId) => {
    try {
      const { data } = await api.get(`/warehouses/${whId}/products`);
      setWhProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const startProdEdit = (p) => {
    setEditingProdId(p.id);
    setProdEditData({
      title: p.title, category: p.category,
      buy_rate: p.buy_rate, sell_rate: p.sell_rate, fav_rate: p.fav_rate,
      quantity: p.quantity
    });
  };

  const saveProdEdit = async (pId) => {
    try {
      await api.put(`/warehouses/${managingWh.id}/products/${pId}`, prodEditData);
      setEditingProdId(null);
      loadWarehouseProducts(managingWh.id);
    } catch (err) {
      alert("Failed to save product updates");
    }
  };

  const filteredWhProducts = whProducts.filter(p => p.title.toLowerCase().includes(searchProd.toLowerCase()) || (p.code && p.code.toLowerCase().includes(searchProd.toLowerCase())));

  return (
    <div className="space-y-6">

      {/* Upload Status Banner */}
      {uploadStatus && (
        <div className={`p-4 rounded-lg font-medium text-sm flex justify-center transition-all ${uploadStatus.includes('Success') ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-blue-100 text-blue-800 border border-blue-200'}`}>
           {uploadStatus}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Warehouses</h2>
          <p className="text-gray-500">Manage store branches and inventory imports.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={downloadTemplate} className="btn-outline flex items-center gap-2">
            <FileDown size={16}/> Template
          </button>
          <button className="btn-primary" onClick={() => { setFormData({ name: '', code: '', location: '', manager_name: '', phone: '' }); setEditingId(null); setShowModal(true); }}>
            <Plus size={18} /> Add Warehouse
          </button>
        </div>
      </div>

      <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls, .csv" onChange={(e) => handleFileUpload(e, uploadingWhId)} />

      {/* Main Table */}
      <div className="card-container overflow-hidden p-0">
        <table className="w-full text-left border-collapse">
          <thead className="bg-brand-bg text-gray-600 text-sm border-b border-brand-border">
            <tr>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Manager</th>
              <th className="py-3 px-4 text-center">Inventory</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {warehouses.map(wh => (
              <tr key={wh.id} className={`border-b border-brand-border hover:bg-gray-50 ${managingWh?.id === wh.id ? 'bg-brand-gold/10' : ''}`}>
                <td className="py-3 px-4 font-semibold text-brand-accent">{wh.code}</td>
                <td className="py-3 px-4">
                  <p className="font-medium text-gray-800">{wh.name}</p>
                  <p className="text-xs text-gray-500">{wh.location}</p>
                </td>
                <td className="py-3 px-4 text-sm">{wh.manager_name} <br/><span className="text-xs text-gray-400">{wh.phone}</span></td>

                <td className="py-3 px-4 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <button onClick={() => openManageInventory(wh)} className="btn-secondary py-1 text-xs whitespace-nowrap">
                      <Package size={14}/> Manage Stock
                    </button>
                    <button onClick={() => { setUploadingWhId(wh.id); fileInputRef.current.click(); }} disabled={uploadingWhId !== null} className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 mt-1">
                      <Upload size={12}/> {uploadingWhId === wh.id ? 'Uploading...' : 'Import Excel'}
                    </button>
                  </div>
                </td>

                <td className="py-3 px-4 text-right align-middle">
                  <button onClick={() => handleEdit(wh)} className="text-blue-600 hover:text-blue-800 p-1"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(wh.id)} className="text-red-600 hover:text-red-800 p-1 ml-2"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {warehouses.length === 0 && (
              <tr><td colSpan="5" className="text-center py-6 text-gray-500">No warehouses found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* INVENTORY MANAGEMENT DRAWER/SECTION */}
      {managingWh && (
        <div className="card-container mt-6 border-t-4 border-t-brand-accent shadow-lg animate-in slide-in-from-bottom-4">
          <div className="flex justify-between items-center mb-4 border-b border-brand-border pb-4">
            <div>
              <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                <Package className="text-brand-accent"/> Inventory: {managingWh.name} ({managingWh.code})
              </h3>
              <p className="text-xs text-gray-500 mt-1">Directly edit products and stock. Changes reflect immediately in POS Billing.</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                <input type="text" placeholder="Search by name/code..." className="input-field pl-9 py-2 text-sm w-64" value={searchProd} onChange={e=>setSearchProd(e.target.value)} />
              </div>
              <button onClick={handleAddProductClick} className="btn-primary py-2">
                <Plus size={16}/> Add Product
              </button>
              <button onClick={() => handleExcelClick(managingWh.id)} className="btn-secondary py-2">
                <Upload size={16}/> Excel Import
              </button>
              <button onClick={() => setManagingWh(null)} className="p-2 hover:bg-gray-100 rounded-full text-gray-500"><X size={20}/></button>
            </div>
          </div>

          <div className="max-h-[500px] overflow-y-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-gray-50 text-gray-500 sticky top-0 shadow-sm">
                <tr>
                  <th className="py-2 px-3">Code / Name</th>
                  <th className="py-2 px-2 w-28">Category</th>
                  <th className="py-2 px-2 w-24">Buy (₹)</th>
                  <th className="py-2 px-2 w-24">Sell (₹)</th>
                  <th className="py-2 px-2 w-24">Fav (₹)</th>
                  <th className="py-2 px-2 w-24 text-center">Stock</th>
                  <th className="py-2 px-3 w-16 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredWhProducts.map(p => {
                  const isEditing = editingProdId === p.id;
                  return (
                    <tr key={p.id} className={isEditing ? 'bg-amber-50/50' : 'hover:bg-gray-50'}>
                      <td className="py-2 px-3">
                        <span className="text-[10px] text-gray-400 font-mono block">{p.code || 'NO-CODE'}</span>
                        {isEditing ? (
                          <input type="text" className="border border-gray-300 rounded px-1.5 py-0.5 w-full text-sm" value={prodEditData.title} onChange={e => setProdEditData({...prodEditData, title: e.target.value})} />
                        ) : (
                          <span className="font-medium text-gray-800">{p.title}</span>
                        )}
                      </td>
                      <td className="py-2 px-2">
                        {isEditing ? (
                           <input type="text" className="border border-gray-300 rounded px-1.5 py-0.5 w-full text-sm" value={prodEditData.category} onChange={e => setProdEditData({...prodEditData, category: e.target.value})} />
                        ) : p.category}
                      </td>
                      <td className="py-2 px-2">
                        {isEditing ? (
                           <input type="number" step="0.01" className="border border-gray-300 rounded px-1.5 py-0.5 w-full text-sm" value={prodEditData.buy_rate} onChange={e => setProdEditData({...prodEditData, buy_rate: e.target.value})} />
                        ) : `₹${p.buy_rate}`}
                      </td>
                      <td className="py-2 px-2">
                        {isEditing ? (
                           <input type="number" step="0.01" className="border border-gray-300 rounded px-1.5 py-0.5 w-full text-sm" value={prodEditData.sell_rate} onChange={e => setProdEditData({...prodEditData, sell_rate: e.target.value})} />
                        ) : `₹${p.sell_rate}`}
                      </td>
                      <td className="py-2 px-2">
                        {isEditing ? (
                           <input type="number" step="0.01" className="border border-gray-300 rounded px-1.5 py-0.5 w-full text-sm" value={prodEditData.fav_rate} onChange={e => setProdEditData({...prodEditData, fav_rate: e.target.value})} />
                        ) : `₹${p.fav_rate}`}
                      </td>
                      <td className="py-2 px-2 text-center">
                        {isEditing ? (
                           <input type="number" className="border border-brand-accent rounded px-1.5 py-0.5 w-full text-sm font-bold text-center" value={prodEditData.quantity} onChange={e => setProdEditData({...prodEditData, quantity: e.target.value})} />
                        ) : (
                          <span className={`font-bold ${p.quantity > 0 ? 'text-green-600' : 'text-red-500'}`}>{p.quantity}</span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-center">
                        {isEditing ? (
                          <div className="flex justify-center gap-2">
                            <button onClick={() => saveProdEdit(p.id)} className="text-green-600 bg-green-100 p-1 rounded hover:bg-green-200"><Check size={14}/></button>
                            <button onClick={() => setEditingProdId(null)} className="text-gray-500 bg-gray-200 p-1 rounded hover:bg-gray-300"><X size={14}/></button>
                          </div>
                        ) : (
                          <button onClick={() => startProdEdit(p)} className="text-blue-600 hover:text-blue-800 p-1"><Edit2 size={14}/></button>
                        )}
                      </td>
                    </tr>
                  )
                })}
                {filteredWhProducts.length === 0 && <tr><td colSpan="7" className="text-center py-6 text-gray-400">No products found in this warehouse.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Warehouse Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-4">{editingId ? 'Edit Warehouse' : 'New Warehouse'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
                <input required type="text" className="input-field" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} placeholder="WH-02" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input required type="text" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Branch Name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input type="text" className="input-field" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Manager</label>
                  <input type="text" className="input-field" value={formData.manager_name} onChange={e => setFormData({...formData, manager_name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input type="text" className="input-field" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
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
      {/* Add Product Modal */}
      {showAddProdModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-4">Add Product to {managingWh?.name}</h3>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 flex gap-4">
                  <div className="w-1/3">
                    <label className="block text-sm font-medium mb-1">Code</label>
                    <input type="text" className="input-field" value={newProdData.code} onChange={e => setNewProdData({...newProdData, code: e.target.value})} placeholder="Optional SKU" />
                  </div>
                  <div className="w-2/3">
                    <label className="block text-sm font-medium mb-1">Title</label>
                    <input required type="text" className="input-field" value={newProdData.title} onChange={e => setNewProdData({...newProdData, title: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select className="input-field" value={newProdData.category} onChange={e => setNewProdData({...newProdData, category: e.target.value})}>
                    {['Electronics', 'Groceries', 'Apparel', 'Stationery', 'Beverages', 'General'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Initial Stock</label>
                  <input required type="number" className="input-field" value={newProdData.quantity} onChange={e => setNewProdData({...newProdData, quantity: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Buy Rate (₹)</label>
                  <input required type="number" step="0.01" className="input-field" value={newProdData.buy_rate} onChange={e => setNewProdData({...newProdData, buy_rate: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Sell Rate (₹)</label>
                  <input required type="number" step="0.01" className="input-field" value={newProdData.sell_rate} onChange={e => setNewProdData({...newProdData, sell_rate: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Fav Rate (₹)</label>
                  <input required type="number" step="0.01" className="input-field" value={newProdData.fav_rate} onChange={e => setNewProdData({...newProdData, fav_rate: e.target.value})} />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowAddProdModal(false)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Warehouses;