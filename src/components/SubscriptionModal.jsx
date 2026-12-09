import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { Crown, CheckCircle } from 'lucide-react';

const SubscriptionModal = ({ onClose, onSuccess }) => {
  const { user, updateSubscription } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const handleActivate = async () => {
    setLoading(true);
    try {
      await api.post(`/staff/${user.id}/subscribe`);
      updateSubscription();
      onSuccess();
    } catch(err) {
      alert("Activation failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative">
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-8 text-center text-white relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/80 hover:text-white font-bold text-xl">&times;</button>
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
            <Crown size={32} className="text-white drop-shadow-md" />
          </div>
          <h2 className="text-2xl font-bold mb-1 shadow-sm">Pro Staff Inventory Plan</h2>
          <p className="text-amber-100 text-sm font-medium">Unlock Full Product & Excel Access</p>
        </div>

        <div className="p-8">
          <div className="text-center mb-6">
            <span className="text-5xl font-extrabold text-gray-800">₹400</span>
            <span className="text-gray-500 font-medium ml-1">/ one-time</span>
          </div>

          <ul className="space-y-4 mb-8">
            <li className="flex items-start gap-3 text-gray-700">
              <CheckCircle className="text-green-500 shrink-0" size={20} />
              <span className="text-sm font-medium">Add Unlimited Individual Products</span>
            </li>
            <li className="flex items-start gap-3 text-gray-700">
              <CheckCircle className="text-green-500 shrink-0" size={20} />
              <span className="text-sm font-medium">Bulk Import Excel (.xls, .csv) inventory sheets</span>
            </li>
            <li className="flex items-start gap-3 text-gray-700">
              <CheckCircle className="text-green-500 shrink-0" size={20} />
              <span className="text-sm font-medium">Instant sync across all warehouses & POS</span>
            </li>
          </ul>

          <button
            onClick={handleActivate}
            disabled={loading}
            className="w-full bg-brand-accent hover:bg-amber-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-transform active:scale-95 flex justify-center items-center gap-2"
          >
            {loading ? 'Activating...' : 'Activate Plan (₹400)'}
          </button>

          <p className="text-center text-xs text-gray-400 mt-4">Required for Staff accounts to manage catalog.</p>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionModal;