import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import { WarehouseProvider } from './context/WarehouseContext';
import { AuthProvider, AuthContext } from './context/AuthContext';

import Login from './pages/Login';
import POS from './pages/POS';
import Products from './pages/Products';
import Warehouses from './pages/Warehouses';
import Customers from './pages/Customers';
import Staff from './pages/Staff';
import HelpersExpenses from './pages/HelpersExpenses';

const ProtectedRoute = ({ children, adminOnly }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/" />;
  return children;
};

const Layout = ({ children }) => (
  <div className="flex min-h-screen bg-brand-bg">
    <Sidebar />
    <div className="flex flex-col flex-1">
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
            <Route path="/" element={<ProtectedRoute><Layout><POS /></Layout></ProtectedRoute>} />
            <Route path="/products" element={<ProtectedRoute><Layout><Products /></Layout></ProtectedRoute>} />
            <Route path="/warehouses" element={<ProtectedRoute><Layout><Warehouses /></Layout></ProtectedRoute>} />
            <Route path="/customers" element={<ProtectedRoute><Layout><Customers /></Layout></ProtectedRoute>} />
            <Route path="/staff" element={<ProtectedRoute adminOnly><Layout><Staff /></Layout></ProtectedRoute>} />
            <Route path="/helpers-expenses" element={<ProtectedRoute><Layout><HelpersExpenses /></Layout></ProtectedRoute>} />
          </Routes>
        </BrowserRouter>
      </WarehouseProvider>
    </AuthProvider>
  );
}

export default App;