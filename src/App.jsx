import React, { useContext, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import { RightUtilityRail } from './components/RightUtilityRail';
import ErrorBoundary from './components/ErrorBoundary';
import { WarehouseProvider } from './context/WarehouseContext';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import MyBills from './pages/MyBills';
import AdminApprovals from './pages/AdminApprovals';
import Products from './pages/Products';
import Warehouses from './pages/Warehouses';
import Customers from './pages/Customers';
import Staff from './pages/Staff';
import InvoiceSettings from './pages/InvoiceSettings';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
        Loading workspace...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/pos" replace />;
  return children;
};

const RootEntry = () => {
  const { user, loading } = useContext(AuthContext);
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950 text-amber-200 text-sm">
        Loading store...
      </div>
    );
  }
  if (!user) {
    return <LandingPage />;
  }
  if (user.role !== 'ADMIN') {
    return <Navigate to="/pos" replace />;
  }
  return (
    <Layout>
      <Dashboard />
    </Layout>
  );
};

const Layout = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-brand-bg">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <div className="flex flex-col flex-1 min-w-0 h-screen overflow-hidden">
        <TopNav onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <ErrorBoundary>{children}</ErrorBoundary>
        </main>
      </div>
      <RightUtilityRail />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <WarehouseProvider>
          <BrowserRouter>
            <ErrorBoundary>
              <Routes>
                <Route path="/" element={<RootEntry />} />
                <Route path="/landing" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/pos" element={<ProtectedRoute><Layout><POS /></Layout></ProtectedRoute>} />
                <Route path="/my-bills" element={<ProtectedRoute><Layout><MyBills /></Layout></ProtectedRoute>} />
                <Route path="/customers" element={<ProtectedRoute><Layout><Customers /></Layout></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute adminOnly><Navigate to="/admin/approvals" replace /></ProtectedRoute>} />
                <Route path="/admin/approvals" element={<ProtectedRoute adminOnly><Layout><AdminApprovals /></Layout></ProtectedRoute>} />
                <Route path="/products" element={<ProtectedRoute adminOnly><Layout><Products /></Layout></ProtectedRoute>} />
                <Route path="/warehouses" element={<ProtectedRoute adminOnly><Layout><Warehouses /></Layout></ProtectedRoute>} />
                <Route path="/staff" element={<ProtectedRoute adminOnly><Layout><Staff /></Layout></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute adminOnly><Layout><InvoiceSettings /></Layout></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </ErrorBoundary>
          </BrowserRouter>
        </WarehouseProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
