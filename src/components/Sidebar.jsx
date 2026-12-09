import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, Warehouse, Users, UserCog } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'POS Billing', path: '/', icon: LayoutDashboard },
    { name: 'Products', path: '/products', icon: Package },
    { name: 'Warehouses', path: '/warehouses', icon: Warehouse },
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'Staff', path: '/staff', icon: UserCog },
  ];

  return (
    <div className="w-64 bg-brand-card border-r border-brand-border h-full flex flex-col">
      <div className="p-6 border-b border-brand-border">
        <div className="flex items-center gap-2 text-brand-accent font-bold text-xl">
          <div className="w-8 h-8 rounded-full bg-brand-gold flex items-center justify-center text-amber-900">
            B
          </div>
          Balamurugan Shop
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg transition-colors font-medium ${
                  isActive
                    ? 'bg-brand-gold/30 text-brand-accent'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-brand-accent'
                }`
              }
            >
              <item.icon size={20} />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;