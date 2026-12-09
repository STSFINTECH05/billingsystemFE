import React, { useState, useEffect, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { WarehouseContext } from '../context/WarehouseContext';
import { IndianRupee, Plus, Users, UserPlus } from 'lucide-react';

const HelpersExpenses = () => {
  const { user } = useContext(AuthContext);
  const { activeWarehouse } = useContext(WarehouseContext);

  const [helpers, setHelpers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [allStaff, setAllStaff] = useState([]); // For ADMIN
  const [selectedStaffId, setSelectedStaffId] = useState(''); // For ADMIN to filter

  const [showHelperModal, setShowHelperModal] = useState(false);
  const [helperData, setHelperData] = useState({ helper_name: '', helper_phone: '', role_note: '' });

  const [showExpModal, setShowExpModal] = useState(false);
  const [expData, setExpData] = useState({ helper_id: '', expense_type: 'HELPER_SALARY', amount: '', notes: '', expense_date: new Date().toISOString().split('T')[0] });

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadAllStaff();
    }
    loadData();
  }, [selectedStaffId, user]);

  const loadAllStaff = async () => {
    try {
      const { data } = await api.get('/staff');
      setAllStaff(data);
    } catch(err) { console.error(err); }
  };

  const loadData = async () => {
    try {
      const q = (user?.role === 'ADMIN' && selectedStaffId) ? `?staff_id=${selectedStaffId}` : (user?.role !== 'ADMIN' ? `?staff_id=${user.id}` : '');
      const [hRes, eRes] = await Promise.all([
        api.get(`/helpers${q}`),
        api.get(`/helpers/expenses${q}`)
      ]);
      setHelpers(hRes.data);
      setExpenses(eRes.data);
    } catch(err) { console.error(err); }
  };

  const saveHelper = async (e) => {
    e.preventDefault();
    try {
      await api.post('/helpers', { ...helperData, staff_id: user.id, warehouse_id: activeWarehouse?.id });
      setShowHelperModal(false);
      setHelperData({ helper_name: '', helper_phone: '', role_note: '' });
      loadData();
    } catch(err) { alert('Failed to save helper'); }
  };

  const saveExpense = async (e) => {
    e.preventDefault();
    try {
      await api.post('/helpers/expenses', { ...expData, staff_id: user.id, warehouse_id: activeWarehouse?.id });
      setShowExpModal(false);
      setExpData({ helper_id: '', expense_type: 'HELPER_SALARY', amount: '', notes: '', expense_date: new Date().toISOString().split('T')[0] });
      loadData();
    } catch(err) { alert('Failed to save expense'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Helpers & Expenses</h2>
          <p className="text-gray-500">Log helper salaries and field-work expenses.</p>
        </div>

        {user?.role === 'ADMIN' ? (
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-brand-border">
            <span className="text-sm font-medium text-gray-500">View Staff:</span>
            <select className="input-field py-1" value={selectedStaffId} onChange={e=>setSelectedStaffId(e.target.value)}>
              <option value="">All Staff</option>
              {allStaff.map(s => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
            </select>
          </div>
        ) : (
          <div className="flex gap-3">
            <button onClick={() => setShowHelperModal(true)} className="btn-outline flex items-center gap-2"><UserPlus size={16}/> Add Helper</button>
            <button onClick={() => setShowExpModal(true)} className="btn-primary flex items-center gap-2"><Plus size={16}/> Log Expense</button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Left: Expenses List */}
        <div className="card-container flex flex-col p-0">
          <div className="p-4 border-b border-brand-border bg-gray-50 flex items-center gap-2">
            <IndianRupee className="text-amber-600"/> <h3 className="font-bold text-gray-800">Expense Log</h3>
          </div>
          <div className="p-4 flex-1 overflow-y-auto max-h-[500px]">
            {expenses.map(e => (
              <div key={e.id} className="p-4 mb-3 border border-gray-100 rounded-lg hover:shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${e.expense_type === 'HELPER_SALARY' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                      {e.expense_type.replace('_', ' ')}
                    </span>
                    <p className="font-semibold text-gray-800 mt-1">₹{e.amount}</p>
                  </div>
                  <span className="text-xs text-gray-500">{new Date(e.expense_date).toLocaleDateString()}</span>
                </div>
                {e.expense_type === 'HELPER_SALARY' && e.helper_name && <p className="text-sm font-medium text-gray-700">Helper: {e.helper_name}</p>}
                {e.notes && <p className="text-xs text-gray-500 mt-1 italic">"{e.notes}"</p>}
                {user?.role === 'ADMIN' && <p className="text-xs font-semibold text-brand-accent mt-2 border-t pt-1">Logged by: {e.staff_name}</p>}
              </div>
            ))}
            {expenses.length === 0 && <p className="text-sm text-gray-400 text-center py-6">No expenses logged.</p>}
          </div>
        </div>

        {/* Right: Helpers List */}
        <div className="card-container flex flex-col p-0">
          <div className="p-4 border-b border-brand-border bg-gray-50 flex items-center gap-2">
            <Users className="text-blue-600"/> <h3 className="font-bold text-gray-800">My Helpers</h3>
          </div>
          <div className="p-4 flex-1 overflow-y-auto max-h-[500px]">
            {helpers.map(h => (
              <div key={h.id} className="p-4 mb-3 border border-gray-100 rounded-lg flex justify-between items-center hover:shadow-sm">
                <div>
                  <h4 className="font-semibold text-gray-800">{h.helper_name}</h4>
                  <p className="text-xs text-gray-500">{h.helper_phone}</p>
                  {h.role_note && <p className="text-xs text-blue-600 mt-1 bg-blue-50 px-2 py-0.5 rounded inline-block">{h.role_note}</p>}
                  {user?.role === 'ADMIN' && <p className="text-[10px] font-bold text-gray-400 mt-1">Under: {h.staff_name}</p>}
                </div>
              </div>
            ))}
            {helpers.length === 0 && <p className="text-sm text-gray-400 text-center py-6">No helpers added.</p>}
          </div>
        </div>

      </div>

      {/* Modals for Staff Only */}
      {showHelperModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-4">Add Helper</h3>
            <form onSubmit={saveHelper} className="space-y-4">
              <input required type="text" className="input-field" placeholder="Helper Name" value={helperData.helper_name} onChange={e=>setHelperData({...helperData, helper_name: e.target.value})}/>
              <input type="text" className="input-field" placeholder="Phone (Optional)" value={helperData.helper_phone} onChange={e=>setHelperData({...helperData, helper_phone: e.target.value})}/>
              <input type="text" className="input-field" placeholder="Role (e.g., Cleaner, Loader)" value={helperData.role_note} onChange={e=>setHelperData({...helperData, role_note: e.target.value})}/>
              <div className="flex justify-end gap-3 mt-4">
                <button type="button" onClick={()=>setShowHelperModal(false)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showExpModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-4">Log Expense</h3>
            <form onSubmit={saveExpense} className="space-y-4">
              <select className="input-field" value={expData.expense_type} onChange={e=>setExpData({...expData, expense_type: e.target.value, helper_id: ''})}>
                <option value="HELPER_SALARY">Helper Salary</option>
                <option value="FIELD_WORK">Field Work / Petty Cash</option>
              </select>
              {expData.expense_type === 'HELPER_SALARY' && (
                <select required className="input-field" value={expData.helper_id} onChange={e=>setExpData({...expData, helper_id: e.target.value})}>
                  <option value="">Select Helper...</option>
                  {helpers.map(h => <option key={h.id} value={h.id}>{h.helper_name}</option>)}
                </select>
              )}
              <input required type="number" className="input-field" placeholder="Amount (₹)" value={expData.amount} onChange={e=>setExpData({...expData, amount: e.target.value})}/>
              <input required type="date" className="input-field" value={expData.expense_date} onChange={e=>setExpData({...expData, expense_date: e.target.value})}/>
              <textarea className="input-field" rows="2" placeholder="Notes (Optional)" value={expData.notes} onChange={e=>setExpData({...expData, notes: e.target.value})}></textarea>
              <div className="flex justify-end gap-3 mt-4">
                <button type="button" onClick={()=>setShowExpModal(false)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpersExpenses;