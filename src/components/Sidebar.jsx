import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Warehouse,
  Users,
  Store,
  Settings,
  UserCog,
  ClipboardCheck,
  FileCheck2,
  X,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';

const Sidebar = ({ mobileOpen = false, onCloseMobile }) => {
  const { user } = useContext(AuthContext);
  const { pendingApprovalCount } = useContext(NotificationContext) || {};
  const isAdmin = user?.role === 'ADMIN';

  const navItems = isAdmin
    ? [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard, end: true },
        {
          name: 'Bill Approvals',
          path: '/admin/approvals',
          icon: ClipboardCheck,
          badge: pendingApprovalCount > 0 ? pendingApprovalCount : null,
        },
        { name: 'POS Billing', path: '/pos', icon: ShoppingCart },
        { name: 'Products', path: '/products', icon: Package },
        { name: 'Customers', path: '/customers', icon: Users },
        { name: 'Warehouses', path: '/warehouses', icon: Warehouse },
        { name: 'Staff', path: '/staff', icon: UserCog },
        { name: 'Invoice Settings', path: '/settings', icon: Settings },
      ]
    : [
        { name: 'POS Billing', path: '/pos', icon: ShoppingCart },
        { name: 'My Bills & Status', path: '/my-bills', icon: FileCheck2 },
        { name: 'Customers', path: '/customers', icon: Users },
      ];

  const handleLinkClick = () => {
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 shrink-0 bg-[#EDE7FA] border-r border-[#DCD3EE] h-screen flex flex-col select-none transform transition-transform duration-200 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-[#DCD3EE] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#D97706] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Store size={19} />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-[#1E103E] text-sm leading-tight truncate">Balamurugan</div>
              <div className="text-[11px] font-medium text-[#5B4E7A] truncate">Supermarket POS</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-[#2E1B5B] hover:bg-[#DCD3EE]"
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3">
          <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#5B4E7A]">
            Menu
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.end}
                onClick={handleLinkClick}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${
                    isActive
                      ? 'bg-[#DCD3EE] text-[#2E1B5B] border border-[#2E1B5B]/30 font-bold shadow-xs'
                      : 'text-[#2E1B5B] hover:bg-[#DCD3EE]/50 hover:text-[#1E103E] border border-transparent'
                  }`
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <item.icon size={18} className="shrink-0 text-[#2E1B5B]" />
                  <span className="truncate">{item.name}</span>
                </span>
                {item.badge !== null && item.badge !== undefined && (
                  <span className="bg-[#D97706] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-[#DCD3EE] shrink-0">
          <div className="bg-[#DCD3EE]/40 rounded-lg px-3 py-2.5 border border-[#DCD3EE]">
            <p className="text-xs font-semibold text-[#1E103E]">
              {isAdmin ? 'Admin Console' : 'Staff Terminal'}
            </p>
            <p className="text-[11px] text-[#5B4E7A] mt-0.5">
              {isAdmin ? 'Approval & Stock Control' : 'POS Billing & Submissions'}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
