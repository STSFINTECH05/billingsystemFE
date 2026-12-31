import React, { useContext, useState, useRef, useEffect } from 'react';
import { WarehouseContext } from '../context/WarehouseContext';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import {
  Store,
  LogOut,
  ShoppingCart,
  Bell,
  CheckCheck,
  FileText,
  MoreVertical,
  Home,
  CheckCircle2,
  Package,
  Users,
  Warehouse,
  UserCog,
  Settings,
  ChevronDown,
  Plus,
} from 'lucide-react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

const TopNav = ({ utilityOpen = false, onToggleUtility = () => {} }) => {
  const { warehouses, activeWarehouse, changeWarehouse } = useContext(WarehouseContext);
  const { user, logout } = useContext(AuthContext);
  const { notifications, unreadCount, markAsRead, markAllRead } = useContext(NotificationContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const [productsDropdownOpen, setProductsDropdownOpen] = useState(false);

  const notifRef = useRef(null);
  const productsRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (productsRef.current && !productsRef.current.contains(e.target)) {
        setProductsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleNotificationClick = async (n) => {
    if (!n.is_read) {
      await markAsRead(n.id);
    }
    setNotifOpen(false);
    if (user?.role === 'ADMIN') {
      navigate(`/admin/approvals?billId=${n.invoice_id || ''}`);
    } else {
      navigate(`/my-bills?billId=${n.invoice_id || ''}`);
    }
  };

  const isProductsActive = ['/products', '/customers', '/warehouses', '/staff', '/settings'].includes(
    location.pathname
  );

  return (
    <header className="h-16 shrink-0 bg-[#14532D] border-b border-emerald-800/60 flex items-center justify-between px-4 sm:px-6 z-30 shadow-md text-white">
      {/* BRAND / STORE NAME (LEFT) */}
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-white text-[#14532D] shadow-sm flex items-center justify-center font-extrabold group-hover:bg-emerald-50 transition">
            <Store size={20} strokeWidth={2.2} />
          </div>
          <div className="hidden sm:block leading-tight">
            <h1 className="font-bold text-base text-white tracking-tight leading-none mb-0.5">
              Balamurugan
            </h1>
            <p className="text-[10px] font-semibold text-emerald-200 uppercase tracking-widest">
              Supermarket POS
            </p>
          </div>
        </Link>
      </div>

      {/* CENTER NAVIGATION PILL */}
      <div className="hidden md:flex items-center bg-white/10 backdrop-blur-md border border-white/20 p-1 rounded-full text-xs font-semibold shadow-inner gap-1">
        {/* Dashboard */}
        <Link
          to="/"
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
            location.pathname === '/' || location.pathname === ''
              ? 'bg-[#ECFDF5] text-[#14532D] shadow-sm font-bold'
              : 'text-emerald-100 hover:text-white hover:bg-white/15'
          }`}
        >
          <Home size={14} />
          Dashboard
        </Link>

        {/* Bill Approvals */}
        {user?.role === 'ADMIN' && (
          <Link
            to="/admin/approvals"
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
              location.pathname.startsWith('/admin')
                ? 'bg-[#ECFDF5] text-[#14532D] shadow-sm font-bold'
                : 'text-emerald-100 hover:text-white hover:bg-white/15'
            }`}
          >
            <CheckCircle2 size={14} />
            Bill Approvals
          </Link>
        )}

        {/* POS Billing */}
        <Link
          to="/pos"
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
            location.pathname === '/pos'
              ? 'bg-[#ECFDF5] text-[#14532D] shadow-sm font-bold'
              : 'text-emerald-100 hover:text-white hover:bg-white/15'
          }`}
        >
          <ShoppingCart size={14} />
          POS Billing
        </Link>

        {/* Products Dropdown */}
        <div
          className="relative"
          ref={productsRef}
          onMouseEnter={() => setProductsDropdownOpen(true)}
          onMouseLeave={() => setProductsDropdownOpen(false)}
        >
          <button
            type="button"
            onClick={() => setProductsDropdownOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
              isProductsActive
                ? 'bg-[#ECFDF5] text-[#14532D] shadow-sm font-bold'
                : 'text-emerald-100 hover:text-white hover:bg-white/15'
            }`}
          >
            <Package size={14} />
            <span>Products</span>
            <ChevronDown
              size={13}
              className={`transition-transform duration-200 ${
                productsDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {productsDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-xl shadow-xl border border-emerald-100/80 py-1.5 z-50 text-xs font-medium text-gray-800 animate-in fade-in duration-150">
              <Link
                to="/products"
                onClick={() => setProductsDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-emerald-50 hover:text-[#14532D] transition"
              >
                <Package size={15} className="text-emerald-700" />
                <span>Products</span>
              </Link>
              <Link
                to="/customers"
                onClick={() => setProductsDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-emerald-50 hover:text-[#14532D] transition"
              >
                <Users size={15} className="text-blue-600" />
                <span>Customers</span>
              </Link>
              <Link
                to="/warehouses"
                onClick={() => setProductsDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-emerald-50 hover:text-[#14532D] transition"
              >
                <Warehouse size={15} className="text-purple-600" />
                <span>Warehouses</span>
              </Link>
              {user?.role === 'ADMIN' && (
                <Link
                  to="/staff"
                  onClick={() => setProductsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-emerald-50 hover:text-[#14532D] transition"
                >
                  <UserCog size={15} className="text-emerald-600" />
                  <span>Staff</span>
                </Link>
              )}
              {user?.role === 'ADMIN' && (
                <Link
                  to="/settings"
                  onClick={() => setProductsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-emerald-50 hover:text-[#14532D] transition"
                >
                  <Settings size={15} className="text-slate-600" />
                  <span>Invoice Settings</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT ACTION STRIP */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* + New Bill Button */}
        <Link
          to="/pos"
          className="inline-flex items-center gap-1.5 bg-[#15803D] hover:bg-[#16A34A] text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 py-1.5 rounded-lg transition shadow-sm"
        >
          <Plus size={16} />
          <span>New Bill</span>
        </Link>

        {/* Warehouse Selector */}
        <div className="hidden sm:flex items-center bg-white/15 border border-white/25 rounded-lg px-2.5 py-1.5">
          <Store size={15} className="text-emerald-200 shrink-0" />
          <select
            className="bg-transparent border-none focus:outline-none focus:ring-0 pl-1.5 pr-1 text-xs font-semibold text-white cursor-pointer max-w-[140px] sm:max-w-[170px] truncate"
            value={activeWarehouse?.id || ''}
            onChange={(e) => changeWarehouse(e.target.value)}
          >
            {warehouses.map((wh) => (
              <option key={wh.id} value={wh.id} className="bg-white text-gray-800">
                {wh.name} ({wh.code})
              </option>
            ))}
          </select>
        </div>

        {/* Notifications Bell Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative p-2 rounded-lg text-emerald-100 hover:text-white hover:bg-white/15 transition"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#15803D] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-emerald-100 overflow-hidden z-50 text-gray-800">
              <div className="px-4 py-3 border-b border-gray-200 bg-emerald-50/60 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
                  <p className="text-[11px] text-gray-500">
                    {unreadCount > 0 ? `${unreadCount} unread update(s)` : 'All caught up'}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline"
                  >
                    <CheckCheck size={14} /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
                {notifications.length === 0 ? (
                  <div className="py-10 px-4 text-center text-xs text-gray-400">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => handleNotificationClick(n)}
                      className={`w-full text-left px-4 py-3 hover:bg-emerald-50/40 transition flex items-start gap-3 ${
                        !n.is_read ? 'bg-emerald-50/70' : 'bg-white'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${
                          !n.is_read ? 'bg-[#15803D]' : 'bg-gray-300'
                        }`}
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-gray-900 truncate">
                            {n.title}
                          </span>
                          <span className="text-[10px] font-bold text-[#15803D] shrink-0">
                            ₹{parseFloat(n.bill_amount || 0).toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 leading-snug">{n.message}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-gray-500">
                          {n.invoice_number && (
                            <span className="inline-flex items-center gap-1 font-medium text-gray-700">
                              <FileText size={11} className="text-[#15803D]" /> {n.invoice_number}
                            </span>
                          )}
                          {n.staff_name && <span>Staff: {n.staff_name}</span>}
                          {n.customer_name && <span>Customer: {n.customer_name}</span>}
                        </div>
                        {n.rejection_reason && (
                          <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded px-2 py-0.5 font-medium">
                            Reason: {n.rejection_reason}
                          </p>
                        )}
                        <p className="text-[10px] text-gray-400">
                          {new Date(n.submitted_at || n.created_at).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar, User Label & Three-Dots Utility Toggle */}
        <div className="flex items-center gap-2 sm:gap-2.5 pl-2 border-l border-white/20">
          <div className="w-8 h-8 rounded-full bg-emerald-800 border border-emerald-500 text-white flex items-center justify-center font-bold text-xs shadow-sm shrink-0">
            {user?.role === 'ADMIN' ? 'AD' : 'ST'}
          </div>
          <div className="hidden lg:block text-left leading-tight">
            <p className="text-xs font-bold text-white truncate">{user?.name || 'System Admin'}</p>
            <p className="text-[11px] font-medium text-emerald-200">
              {user?.role === 'ADMIN' ? 'Administrator' : `Staff (${user?.role || 'CASHIER'})`}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-white/15 transition ml-1"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
          <button
            type="button"
            onClick={onToggleUtility}
            className={`p-1.5 rounded-lg border transition flex items-center justify-center ${
              utilityOpen
                ? 'bg-white text-[#14532D] border-white'
                : 'bg-white/10 text-emerald-100 border-white/20 hover:bg-white/20 hover:text-white'
            }`}
            title="Toggle Utility Sidebar"
            aria-label="Toggle Utility Sidebar"
          >
            <MoreVertical size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopNav;
