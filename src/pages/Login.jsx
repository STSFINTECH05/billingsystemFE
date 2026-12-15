import React, { useState, useContext } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import LandingPage from './LandingPage';
import { ShieldCheck, Lock, User } from 'lucide-react';

const Login = () => {
  const location = useLocation();
  const [showLanding, setShowLanding] = useState(!location.state?.skipIntro);
  const [isStaff, setIsStaff] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();

  if (user) {
    return <Navigate to={user.role === 'ADMIN' ? '/' : '/pos'} replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', {
        phone: identifier,
        password,
        isStaffLogin: isStaff,
      });
      login(res.data.user, res.data.token);
      navigate(res.data.user?.role === 'ADMIN' ? '/' : '/pos');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {showLanding && <LandingPage onComplete={() => setShowLanding(false)} />}
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          <div
            className="p-8 text-center text-white"
            style={{
              background: 'linear-gradient(135deg, #070B14 0%, #0F172A 65%, #134E4A 100%)',
            }}
          >
            <div
              className="w-14 h-14 rounded-xl mx-auto flex items-center justify-center text-slate-950 mb-4 shadow-md border border-amber-200/40"
              style={{
                background: 'linear-gradient(135deg, #F3E5AB 0%, #D4AF37 60%, #9A7B2C 100%)',
              }}
            >
              <ShieldCheck size={28} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-amber-50">Balamurugan Supermarket</h1>
            <p className="text-slate-300 text-sm mt-1">Billing & Inventory Management System</p>
          </div>

        <div className="p-8">
          <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
            <button
              type="button"
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-md transition ${
                !isStaff ? 'bg-white shadow-sm text-brand-accent' : 'text-slate-500 hover:text-slate-800'
              }`}
              onClick={() => {
                setIsStaff(false);
                setError('');
                setIdentifier('');
                setPassword('');
              }}
            >
              <ShieldCheck size={16} /> Admin
            </button>
            <button
              type="button"
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-md transition ${
                isStaff ? 'bg-white shadow-sm text-brand-accent' : 'text-slate-500 hover:text-slate-800'
              }`}
              onClick={() => {
                setIsStaff(true);
                setError('');
                setIdentifier('');
                setPassword('');
              }}
            >
              <User size={16} /> Staff
            </button>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-5 border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {isStaff ? 'Staff Username or Mobile' : 'Admin Username'}
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  required
                  type="text"
                  autoComplete="username"
                  className="input-field pl-9 py-2.5"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={isStaff ? 'Enter username or mobile' : 'admin'}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  className="input-field pl-9 py-2.5"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                />
              </div>
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5 text-base mt-2">
              {submitting ? 'Signing In...' : isStaff ? 'Sign In to POS' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
    </>
  );
};

export default Login;
