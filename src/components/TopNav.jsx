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
    <header className="h-16 shrink-0 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 z-30 shadow-sm text-gray-900">
      {/* BRAND / STORE NAME (LEFT) */}
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[#D97706] shadow-sm group-hover:bg-amber-500/25 transition">
            <Store size={20} strokeWidth={2.2} />
          </div>
          <div className="hidden sm:block leading-tight">
            <h1 className="font-bold text-base text-gray-900 tracking-tight leading-none mb-0.5">
              Balamurugan
            </h1>
            <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
              Supermarket POS
            </p>
          </div>
        </Link>
      </div>

      {/* CENTER NAVIGATION PILL */}
      <div className="hidden md:flex items-center bg-[#F3F4F6] border border-gray-200/90 p-1 rounded-full text-xs font-semibold shadow-sm gap-1">
        {/* Dashboard */}
        <Link
          to="/"
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
            location.pathname === '/' || location.pathname === ''
              ? 'bg-[#F59E0B] text-white shadow-sm font-bold'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/70'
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
                ? 'bg-[#F59E0B] text-white shadow-sm font-bold'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/70'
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
              ? 'bg-[#F59E0B] text-white shadow-sm font-bold'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/70'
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
                ? 'bg-[#F59E0B] text-white shadow-sm font-bold'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/70'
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
            <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-xl shadow-lg border border-gray-200 py-1.5 z-50 text-xs font-medium text-gray-700 animate-in fade-in duration-150">
              <Link
                to="/products"
                onClick={() => setProductsDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-amber-50 hover:text-amber-700 transition"
              >
                <Package size={15} className="text-amber-600" />
                <span>Products</span>
              </Link>
              <Link
                to="/customers"
                onClick={() => setProductsDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-amber-50 hover:text-amber-700 transition"
              >
                <Users size={15} className="text-blue-600" />
                <span>Customers</span>
              </Link>
              <Link
                to="/warehouses"
                onClick={() => setProductsDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-amber-50 hover:text-amber-700 transition"
              >
                <Warehouse size={15} className="text-purple-600" />
                <span>Warehouses</span>
              </Link>
              {user?.role === 'ADMIN' && (
                <Link
                  to="/staff"
                  onClick={() => setProductsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-amber-50 hover:text-amber-700 transition"
                >
                  <UserCog size={15} className="text-emerald-600" />
                  <span>Staff</span>
                </Link>
              )}
              {user?.role === 'ADMIN' && (
                <Link
                  to="/settings"
                  onClick={() => setProductsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-amber-50 hover:text-amber-700 transition"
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
          className="inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 py-1.5 rounded-lg transition shadow-sm"
        >
          <Plus size={16} />
          <span>New Bill</span>
        </Link>

        {/* Warehouse Selector */}
        <div className="hidden sm:flex items-center bg-gray-50 rounded-lg px-2.5 py-1.5 border border-gray-200">
          <Store size={15} className="text-amber-600 shrink-0" />
          <select
            className="bg-transparent border-none focus:outline-none focus:ring-0 pl-1.5 pr-1 text-xs font-semibold text-gray-700 cursor-pointer max-w-[140px] sm:max-w-[170px] truncate"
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
            className="relative p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F59E0B] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:underline"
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
                      className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition flex items-start gap-3 ${
                        !n.is_read ? 'bg-amber-50/60' : 'bg-white'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${
                          !n.is_read ? 'bg-[#F59E0B]' : 'bg-gray-300'
                        }`}
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-gray-900 truncate">
                            {n.title}
                          </span>
                          <span className="text-[10px] font-bold text-amber-600 shrink-0">
                            ₹{parseFloat(n.bill_amount || 0).toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 leading-snug">{n.message}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-gray-500">
                          {n.invoice_number && (
                            <span className="inline-flex items-center gap-1 font-medium text-gray-700">
                              <FileText size={11} className="text-amber-600" /> {n.invoice_number}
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
        <div className="flex items-center gap-2 sm:gap-2.5 pl-2 border-l border-gray-200">
          <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-xs shadow-sm shrink-0">
            {user?.role === 'ADMIN' ? 'AD' : 'ST'}
          </div>
          <div className="hidden lg:block text-left leading-tight">
            <p className="text-xs font-bold text-gray-900 truncate">{user?.name || 'System Admin'}</p>
            <p className="text-[11px] font-medium text-gray-500">
              {user?.role === 'ADMIN' ? 'Administrator' : `Staff (${user?.role || 'CASHIER'})`}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition ml-1"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
          <button
            type="button"
            onClick={onToggleUtility}
            className={`p-1.5 rounded-lg border transition flex items-center justify-center ${
              utilityOpen
                ? 'bg-amber-50 text-amber-600 border-amber-300'
                : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50 hover:text-gray-800'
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
