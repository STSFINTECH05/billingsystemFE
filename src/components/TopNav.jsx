import React, { useContext } from 'react';
import { WarehouseContext } from '../context/WarehouseContext';
import { AuthContext } from '../context/AuthContext';
import { Store, LogOut, ShoppingCart } from 'lucide-react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

const PAGE_TITLES = {
  '/': 'Business Dashboard',
  '/pos': 'Live POS Billing',
  '/products': 'Products & Inventory',
  '/customers': 'Customers Directory',
  '/warehouses': 'Warehouses & Bulk Import',
  '/staff': 'Staff Management',
  '/settings': 'Business & Invoice Settings',
};

const TopNav = () => {
  const { warehouses, activeWarehouse, changeWarehouse } = useContext(WarehouseContext);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login', { state: { skipIntro: true } });
  };

  const title = PAGE_TITLES[location.pathname] || 'Balamurugan Supermarket';

  return (
    <header className="h-16 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-20">
      <div className="flex items-center gap-3 min-w-0">
        <h1 className="font-semibold text-lg text-slate-900 truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {location.pathname !== '/pos' && (
          <Link
            to="/pos"
            className="hidden md:inline-flex items-center gap-1.5 bg-brand-accent hover:bg-teal-800 text-white text-sm font-medium px-3.5 py-1.5 rounded-lg transition"
          >
            <ShoppingCart size={15} />
            New Bill
          </Link>
        )}

        <div className="flex items-center bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-200">
          <Store size={16} className="text-slate-500 shrink-0" />
          <select
            className="bg-transparent border-none focus:outline-none focus:ring-0 pl-2 pr-1 text-sm font-medium text-slate-700 cursor-pointer"
            value={activeWarehouse?.id || ''}
            onChange={(e) => changeWarehouse(e.target.value)}
          >
            {warehouses.map(wh => (
              <option key={wh.id} value={wh.id}>{wh.name} ({wh.code})</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-slate-800 leading-tight">{user?.name || 'User'}</p>
            <p className="text-[11px] font-medium text-slate-500">
              {user?.role === 'ADMIN' ? 'Administrator' : `Staff (${user?.role || 'CASHIER'})`}
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-semibold text-xs">
            {user?.role === 'ADMIN' ? 'AD' : 'ST'}
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopNav;