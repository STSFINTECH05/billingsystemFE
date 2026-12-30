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
          className="fixed inset-0 bg-[#07080B]/75 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 shrink-0 bg-[#121419] border-r border-[#E5C158]/20 h-screen flex flex-col select-none transform transition-transform duration-200 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-[#E5C158]/20 flex items-center justify-between gap-3 shrink-0 bg-[#0F1115]/40">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#E5C158] to-[#C49D3B] text-[#0D0E11] flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(229,193,88,0.28)]">
              <Store size={19} />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-[#F6F4EF] text-sm leading-tight truncate tracking-wide">Balamurugan</div>
              <div className="text-[11px] font-medium text-[#A3A8B4] truncate">Supermarket POS</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-[#A3A8B4] hover:text-[#E5C158] hover:bg-[#1C1F26]"
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3">
          <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-widest text-[#A3A8B4]/75">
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
                  `group flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                    isActive
                      ? 'bg-[#E5C158]/15 text-[#E5C158] border border-[#E5C158]/40 font-semibold shadow-[inset_0_0_16px_rgba(229,193,88,0.08)]'
                      : 'text-[#A3A8B4] hover:bg-[#1C1F26]/80 hover:text-[#F6F4EF] border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3 min-w-0">
                      <item.icon
                        size={18}
                        className={`shrink-0 transition-colors ${
                          isActive ? 'text-[#E5C158]' : 'text-[#A3A8B4] group-hover:text-[#F6F4EF]'
                        }`}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    {item.badge !== null && item.badge !== undefined && (
                      <span className="bg-[#E5C158] text-[#0D0E11] text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E5C158]/20 shrink-0">
          <div className="bg-[#0D0E11]/70 rounded-lg px-3 py-2.5 border border-[#E5C158]/20">
            <p className="text-xs font-semibold text-[#E5C158]">
              {isAdmin ? 'Admin Console' : 'Staff Terminal'}
            </p>
            <p className="text-[11px] text-[#A3A8B4] mt-0.5">
              {isAdmin ? 'Approval & Stock Control' : 'POS Billing & Submissions'}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
