import React, { useState, useContext, useEffect } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import supermarketBg from '../assets/supermarket-bg.jpg';
import { ShieldCheck, Lock, User, ArrowLeft, Store } from 'lucide-react';

const Login = () => {
  const [isStaff, setIsStaff] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [storeName, setStoreName] = useState('Balamurugan Store');
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api
      .get('/settings/public')
      .then((res) => {
        if (active && res.data?.business_name?.trim()) {
          setStoreName(res.data.business_name.trim());
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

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
    <div className="min-h-screen w-full relative flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-stone-950">
      {/* Real Supermarket Interior Photographic Backdrop */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-[1.02]"
        style={{ backgroundImage: `url(${supermarketBg})` }}
      />
      {/* Warm Editorial Scrim */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(110deg, rgba(16, 18, 17, 0.80) 0%, rgba(16, 18, 17, 0.56) 48%, rgba(12, 16, 15, 0.88) 100%)',
        }}
      />

      {/* Editorial 2-Column Content */}
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Editorial Storefront Column */}
        <div className="lg:col-span-7 text-stone-100 space-y-6 px-1">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-stone-950/65 hover:bg-stone-900/90 text-amber-100 border border-amber-200/25 backdrop-blur-sm transition"
          >
            <ArrowLeft size={14} /> Back to Store Showcase
          </Link>

          <div className="space-y-3 pt-2">
            <div className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-lg bg-amber-100 text-stone-900 flex items-center justify-center shadow-sm">
                <Store size={20} strokeWidth={2.2} />
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200/90">
                {storeName}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
              Retail &amp; Wholesale
              <br />
              Billing Counter
            </h1>

            <p className="text-sm sm:text-base text-stone-200/90 max-w-lg leading-relaxed">
              Sign in to manage daily billing, track multi-branch warehouse stock, and generate GST tax invoices.
            </p>
          </div>

          <div className="hidden sm:grid grid-cols-3 gap-4 pt-4 border-t border-white/15 max-w-lg">
            <div>
              <p className="text-xs font-semibold text-amber-200">GST Invoices</p>
              <p className="text-[11px] text-stone-300 mt-0.5">A4 Print &amp; PDF export</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-200">Live Stock</p>
              <p className="text-[11px] text-stone-300 mt-0.5">Instant POS deduction</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-200">Role Access</p>
              <p className="text-[11px] text-stone-300 mt-0.5">Admin &amp; Cashier views</p>
            </div>
          </div>
        </div>

        {/* Right Crisp Sign-In Card */}
        <div className="lg:col-span-5">
          <div className="bg-[#FAF9F6] w-full rounded-2xl shadow-2xl border border-stone-200/80 overflow-hidden">
            <div className="px-7 pt-7 pb-5 border-b border-stone-200/80 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">Sign In</h2>
                  <p className="text-xs text-stone-500 mt-0.5">Choose your account type to continue</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200/70 text-brand-accent flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
              </div>

              <div className="flex bg-stone-100 p-1 rounded-lg mt-5 border border-stone-200/60">
                <button
                  type="button"
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-md transition ${
                    !isStaff
                      ? 'bg-white shadow-sm text-stone-900'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                  onClick={() => {
                    setIsStaff(false);
                    setError('');
                    setIdentifier('');
                    setPassword('');
                  }}
                >
                  <ShieldCheck size={15} className={!isStaff ? 'text-brand-accent' : ''} /> Admin
                </button>
                <button
                  type="button"
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-md transition ${
                    isStaff
                      ? 'bg-white shadow-sm text-stone-900'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                  onClick={() => {
                    setIsStaff(true);
                    setError('');
                    setIdentifier('');
                    setPassword('');
                  }}
                >
                  <User size={15} className={isStaff ? 'text-brand-accent' : ''} /> Staff
                </button>
              </div>
            </div>

            <div className="p-7">
              {error && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-5 border border-red-200">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    {isStaff ? 'Staff Username or Mobile' : 'Admin Username'}
                  </label>
                  <div className="relative">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      required
                      type="text"
                      autoComplete="username"
                      className="input-field pl-10 py-2.5 bg-white border-stone-300"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={isStaff ? 'Enter username or mobile' : 'admin'}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      required
                      type="password"
                      autoComplete="current-password"
                      className="input-field pl-10 py-2.5 bg-white border-stone-300"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full py-2.5 text-sm font-semibold mt-2"
                >
                  {submitting
                    ? 'Signing In...'
                    : isStaff
                    ? 'Sign In to POS Counter'
                    : 'Sign In to Admin Console'}
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-stone-200/80 flex items-center justify-between text-xs text-stone-500">
                <span>{storeName}</span>
                <Link to="/" className="font-semibold text-brand-accent hover:underline">
                  View Showcase
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
