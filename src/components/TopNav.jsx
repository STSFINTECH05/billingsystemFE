import React, { useContext, useState, useRef, useEffect } from 'react';
import { WarehouseContext } from '../context/WarehouseContext';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import { Store, LogOut, ShoppingCart, Bell, Menu, CheckCheck, FileText, MoreVertical } from 'lucide-react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

const PAGE_TITLES = {
  '/': 'Business Dashboard',
  '/pos': 'Live POS Billing',
  '/my-bills': 'My Submitted Bills',
  '/admin/approvals': 'Admin Bill Approvals',
  '/products': 'Products & Inventory',
  '/customers': 'Customers Directory',
  '/warehouses': 'Warehouses & Bulk Import',
  '/staff': 'Staff Management',
  '/settings': 'Business & Invoice Settings',
};

const TopNav = ({ onOpenMobileMenu, utilityOpen = false, onToggleUtility = () => {} }) => {
  const { warehouses, activeWarehouse, changeWarehouse } = useContext(WarehouseContext);
  const { user, logout } = useContext(AuthContext);
  const { notifications, unreadCount, markAsRead, markAllRead } = useContext(NotificationContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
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

  const title = PAGE_TITLES[location.pathname] || 'Balamurugan Supermarket';

  return (
    <header className="h-16 shrink-0 bg-[#0F1115] border-b border-[#C49D3B]/30 flex items-center justify-between px-4 sm:px-6 z-30 shadow-[0_4px_20px_rgba(0,0,0,0.35)]">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1 rounded-lg text-[#A3A8B4] hover:text-[#E5C158] hover:bg-[#1C1F26]"
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="font-semibold text-base sm:text-lg text-[#F6F4EF] tracking-wide truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {location.pathname !== '/pos' && (
          <Link
            to="/pos"
            className="hidden md:inline-flex items-center gap-1.5 bg-[#E5C158] hover:bg-[#F0D175] text-[#0D0E11] text-sm font-semibold px-3.5 py-1.5 rounded-lg transition shadow-[0_4px_14px_rgba(229,193,88,0.22)]"
          >
            <ShoppingCart size={15} />
            New Bill
          </Link>
        )}

        {/* Warehouse Selector */}
        <div className="hidden sm:flex items-center bg-[#16181F] rounded-lg px-2.5 py-1.5 border border-[#E5C158]/25 hover:border-[#E5C158]/45 transition">
          <Store size={16} className="text-[#E5C158] shrink-0" />
          <select
            className="bg-transparent border-none focus:outline-none focus:ring-0 pl-2 pr-1 text-sm font-medium text-[#F6F4EF] cursor-pointer max-w-[160px]"
            value={activeWarehouse?.id || ''}
            onChange={(e) => changeWarehouse(e.target.value)}
          >
            {warehouses.map((wh) => (
              <option key={wh.id} value={wh.id} className="bg-[#121419] text-[#F6F4EF]">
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
            className="relative p-2 rounded-lg text-[#A3A8B4] hover:text-[#E5C158] hover:bg-[#1C1F26] transition"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E5C158] text-[#0D0E11] text-[10px] font-bold flex items-center justify-center shadow-sm">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#15181E] rounded-2xl shadow-2xl border border-[#E5C158]/30 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-[#E5C158]/20 bg-[#0F1115]/70 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#F6F4EF]">Notifications</h3>
                  <p className="text-[11px] text-[#A3A8B4]">
                    {unreadCount > 0 ? `${unreadCount} unread update(s)` : 'All caught up'}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#E5C158] hover:underline"
                  >
                    <CheckCheck size={14} /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-96 overflow-y-auto divide-y divide-[#E5C158]/15">
                {notifications.length === 0 ? (
                  <div className="py-10 px-4 text-center text-xs text-[#A3A8B4]">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => handleNotificationClick(n)}
                      className={`w-full text-left px-4 py-3 hover:bg-[#1C1F26] transition flex items-start gap-3 ${
                        !n.is_read ? 'bg-[#E5C158]/10' : 'bg-transparent'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${
                          !n.is_read ? 'bg-[#E5C158]' : 'bg-[#A3A8B4]/30'
                        }`}
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#F6F4EF] truncate">
                            {n.title}
                          </span>
                          <span className="text-[10px] font-bold text-[#E5C158] shrink-0">
                            ₹{parseFloat(n.bill_amount || 0).toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-[#A3A8B4] leading-snug">{n.message}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#A3A8B4]/80">
                          {n.invoice_number && (
                            <span className="inline-flex items-center gap-1 text-[#F6F4EF] font-medium">
                              <FileText size={11} className="text-[#E5C158]" /> {n.invoice_number}
                            </span>
                          )}
                          {n.staff_name && <span>Staff: {n.staff_name}</span>}
                          {n.customer_name && <span>Customer: {n.customer_name}</span>}
                        </div>
                        {n.rejection_reason && (
                          <p className="text-[11px] text-red-300 bg-red-500/15 border border-red-400/30 rounded px-2 py-0.5 font-medium">
                            Reason: {n.rejection_reason}
                          </p>
                        )}
                        <p className="text-[10px] text-[#A3A8B4]/65">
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

        {/* Profile, Logout & Three-Dots Utility Toggle */}
        <div className="flex items-center gap-2 sm:gap-2.5 pl-2 border-l border-[#E5C158]/20">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-[#F6F4EF] leading-tight">{user?.name || 'User'}</p>
            <p className="text-[11px] font-medium text-[#A3A8B4]">
              {user?.role === 'ADMIN' ? 'Administrator' : `Staff (${user?.role || 'CASHIER'})`}
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#E5C158] to-[#C49D3B] text-[#0D0E11] flex items-center justify-center font-bold text-xs shadow-xs">
            {user?.role === 'ADMIN' ? 'AD' : 'ST'}
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-[#A3A8B4] hover:text-red-400 hover:bg-red-500/15 transition"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
          <button
            type="button"
            onClick={onToggleUtility}
            className={`p-2 rounded-full border transition flex items-center justify-center ${
              utilityOpen
                ? 'bg-[#E5C158]/20 text-[#E5C158] border-[#E5C158]'
                : 'bg-[#16181F] text-[#A3A8B4] border-[#E5C158]/30 hover:text-[#E5C158] hover:border-[#E5C158]/60'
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
