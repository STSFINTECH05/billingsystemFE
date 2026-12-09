import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, User } from 'lucide-react';

const Login = () => {
  const [isStaff, setIsStaff] = useState(false);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', { phone, password, isStaffLogin: isStaff });
      login(res.data.user, res.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
      <div className="bg-brand-card w-full max-w-md rounded-2xl shadow-xl border border-brand-border overflow-hidden">
        <div className="p-8 text-center bg-brand-gold/10 border-b border-brand-border">
          <div className="w-16 h-16 rounded-full bg-brand-gold mx-auto flex items-center justify-center text-amber-900 text-2xl font-bold mb-4">
            B
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Balamurugan Shop</h2>
          <p className="text-gray-500 text-sm mt-1">Bill System Management</p>
        </div>

        <div className="p-8">
          <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
            <button
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition ${!isStaff ? 'bg-white shadow-sm text-brand-accent' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => { setIsStaff(false); setError(''); setPhone(''); setPassword(''); }}
            >
              <ShieldCheck size={16}/> Admin
            </button>
            <button
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition ${isStaff ? 'bg-white shadow-sm text-brand-accent' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => { setIsStaff(true); setError(''); setPhone(''); setPassword(''); }}
            >
              <User size={16}/> Staff
            </button>
          </div>

          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-100 text-center">{error}</div>}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{isStaff ? 'Phone Number' : 'Admin Username'}</label>
              <input required type="text" className="input-field py-2.5" value={phone} onChange={e => setPhone(e.target.value)} placeholder={isStaff ? "Enter phone number" : "admin"} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input required type="password" className="input-field py-2.5" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <button type="submit" className="btn-primary w-full py-2.5 text-lg mt-2">
              Sign In
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;