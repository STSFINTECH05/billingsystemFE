import React, { useContext } from 'react';
import { WarehouseContext } from '../context/WarehouseContext';
import { AuthContext } from '../context/AuthContext';
import { Store, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TopNav = () => {
  const { warehouses, activeWarehouse, changeWarehouse } = useContext(WarehouseContext);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-brand-card border-b border-brand-border flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h1 className="font-semibold text-lg text-gray-800">Workspace</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center bg-brand-bg rounded-lg p-1 border border-brand-border">
          <Store size={18} className="text-gray-500 ml-2" />
          <select
            className="bg-transparent border-none focus:outline-none focus:ring-0 py-1 pl-2 pr-6 text-sm font-medium text-gray-700 cursor-pointer"
            value={activeWarehouse?.id || ''}
            onChange={(e) => changeWarehouse(e.target.value)}
          >
            {warehouses.map(wh => (
              <option key={wh.id} value={wh.id}>{wh.name} ({wh.code})</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-brand-accent text-white flex items-center justify-center font-semibold text-sm">
            {user?.role === 'ADMIN' ? 'AD' : 'ST'}
          </div>
          <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 transition" title="Logout">
            <LogOut size={20}/>
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopNav;