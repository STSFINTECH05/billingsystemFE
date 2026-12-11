import React, { useContext, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import { WarehouseProvider } from './context/WarehouseContext';
import { AuthProvider, AuthContext } from './context/AuthContext';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Products from './pages/Products';
import Warehouses from './pages/Warehouses';
import Customers from './pages/Customers';

const ProtectedRoute = ({ children }) => {
  const { user, loading, logout } = useContext(AuthContext);

  useEffect(() => {
    if (!loading && user && user.role !== 'ADMIN') {
      logout();
    }
  }, [loading, user, logout]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
        Loading workspace...
      </div>
    );
  }
  if (!user || user.role !== 'ADMIN') return <Navigate to="/login" replace />;
  return children;
};

const Layout = ({ children }) => (
  <div className="flex h-screen overflow-hidden bg-brand-bg">
    <Sidebar />
    <div className="flex flex-col flex-1 min-w-0 h-screen overflow-hidden">
      <TopNav />
      <main className="flex-1 overflow-y-auto p-6">
        {children}
      </main>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <WarehouseProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
            <Route path="/pos" element={<ProtectedRoute><Layout><POS /></Layout></ProtectedRoute>} />
            <Route path="/products" element={<ProtectedRoute><Layout><Products /></Layout></ProtectedRoute>} />
            <Route path="/warehouses" element={<ProtectedRoute><Layout><Warehouses /></Layout></ProtectedRoute>} />
            <Route path="/customers" element={<ProtectedRoute><Layout><Customers /></Layout></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </WarehouseProvider>
    </AuthProvider>
  );
}

export default App;
