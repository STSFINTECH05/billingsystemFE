import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { Package, Store, MapPin, BadgeCheck, TrendingUp, IndianRupee } from 'lucide-react';

const LandingPage = () => {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      // Just fetch all products, ignoring specific warehouse
      const { data } = await api.get('/products');
      if (data && data.length > 0) {
        setProducts(data);
      } else {
        // Fallback dummy products if db is empty
        setProducts([
          { id: 1, title: 'Premium Raw Rice', category: 'Groceries', sell_rate: 120, stock_quantity: 50 },
          { id: 2, title: 'Gold Blend Coffee', category: 'Beverages', sell_rate: 450, stock_quantity: 200 },
          { id: 3, title: 'Fresh Organic Spices', category: 'Groceries', sell_rate: 85, stock_quantity: 120 },
          { id: 4, title: 'Stationery Notebooks', category: 'Stationery', sell_rate: 60, stock_quantity: 40 },
          { id: 5, title: 'Wireless Mouse', category: 'Electronics', sell_rate: 899, stock_quantity: 15 },
          { id: 6, title: 'Cotton T-Shirt', category: 'Apparel', sell_rate: 350, stock_quantity: 80 }
        ]);
      }
    } catch(err) {
      console.error(err);
      setProducts([
        { id: 1, title: 'Premium Raw Rice', category: 'Groceries', sell_rate: 120, stock_quantity: 50 },
        { id: 2, title: 'Gold Blend Coffee', category: 'Beverages', sell_rate: 450, stock_quantity: 200 },
        { id: 3, title: 'Fresh Organic Spices', category: 'Groceries', sell_rate: 85, stock_quantity: 120 },
      ]);
    }
  };

  const getProductImage = (p) => {
    if (p.image_url) return <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />;
    return <Package size={40} className="text-brand-accent/20" />;
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans overflow-x-hidden text-brand-text">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-brand-bg/80 backdrop-blur-md border-b border-brand-border py-4 px-6 md:px-12 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3 cursor-default">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white text-xl font-bold shadow-md">
            B
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-gray-800 tracking-tight leading-tight">Balamurugan Shop</h1>
            <p className="text-xs font-semibold text-brand-accent uppercase tracking-widest">Multi-Branch System</p>
          </div>
        </div>
        <div>
          {user ? (
            <Link to="/pos" className="bg-brand-accent hover:bg-amber-700 text-white px-5 py-2 rounded-lg font-semibold text-sm transition-all shadow-md hover:shadow-lg">
              Dashboard
            </Link>
          ) : (
            <Link to="/login" className="bg-white border border-brand-border hover:bg-gray-50 text-brand-text px-6 py-2 rounded-lg font-semibold text-sm transition-all shadow-sm">
              Login
            </Link>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16 md:py-24 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-gold/40 rounded-full blur-[100px] -z-10"></div>

        <h2 className="text-4xl md:text-6xl font-black text-gray-900 mb-6 max-w-4xl tracking-tight leading-tight">
          Next-Generation <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-accent to-amber-500">Retail & Wholesale</span> Billing
        </h2>
        <p className="text-lg md:text-xl text-gray-600 max-w-2xl mb-10 leading-relaxed font-medium">
          Manage infinite warehouses, sync real-time product catalogs, and generate live POS receipts with distinct VIP pricing dynamically.
        </p>

        <div className="flex flex-wrap justify-center gap-4 text-sm font-semibold text-gray-600 mb-16">
          <span className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-brand-border"><Store className="text-blue-500" size={18}/> Multi-Warehouse</span>
          <span className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-brand-border"><BadgeCheck className="text-green-500" size={18}/> Dual VIP Pricing</span>
          <span className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-brand-border"><IndianRupee className="text-amber-500" size={18}/> Live POS Checkout</span>
          <span className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-brand-border"><TrendingUp className="text-purple-500" size={18}/> Real-time Analytics</span>
        </div>
      </section>

      {/* Infinite Marquee Showcase */}
      <section className="py-12 bg-white border-y border-brand-border shadow-sm overflow-hidden flex flex-col gap-6">
        <div className="text-center mb-2 px-6">
           <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Live Catalog Preview</h3>
        </div>

        {/* Marquee Row 1 - Left */}
        <div className="flex w-max animate-marquee-left hover:pause-on-hover gap-6 px-3">
          {[...products, ...products, ...products, ...products].slice(0, 15).map((p, i) => (
            <div key={`left-${i}`} className="w-64 bg-brand-bg rounded-2xl p-4 border border-brand-border flex flex-col shrink-0 group transition-all hover:shadow-md">
              <div className="h-32 bg-white rounded-xl mb-4 flex items-center justify-center overflow-hidden relative">
                <span className="absolute top-2 left-2 bg-white/90 backdrop-blur text-[9px] font-bold px-2 py-0.5 rounded text-gray-600 border border-gray-100">{p.category}</span>
                {getProductImage(p)}
              </div>
              <h4 className="font-bold text-gray-800 text-base truncate" title={p.title}>{p.title}</h4>
              <div className="flex justify-between items-end mt-2">
                <p className="text-lg font-black text-brand-accent">₹{p.sell_rate}</p>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${p.stock_quantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {p.stock_quantity > 0 ? `${p.stock_quantity} IN STOCK` : 'OUT OF STOCK'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Marquee Row 2 - Right */}
        <div className="flex w-max animate-marquee-right hover:pause-on-hover gap-6 px-3" style={{ transform: 'translateX(-50%)' }}>
          {[...products, ...products, ...products, ...products].reverse().slice(0, 15).map((p, i) => (
            <div key={`right-${i}`} className="w-64 bg-brand-bg rounded-2xl p-4 border border-brand-border flex flex-col shrink-0 group transition-all hover:shadow-md">
              <div className="h-32 bg-white rounded-xl mb-4 flex items-center justify-center overflow-hidden relative">
                <span className="absolute top-2 left-2 bg-white/90 backdrop-blur text-[9px] font-bold px-2 py-0.5 rounded text-gray-600 border border-gray-100">{p.category}</span>
                {getProductImage(p)}
              </div>
              <h4 className="font-bold text-gray-800 text-base truncate" title={p.title}>{p.title}</h4>
              <div className="flex justify-between items-end mt-2">
                <p className="text-lg font-black text-brand-accent">₹{p.sell_rate}</p>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${p.stock_quantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {p.stock_quantity > 0 ? `${p.stock_quantity} IN STOCK` : 'OUT OF STOCK'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer / Departments Strip */}
      <footer className="bg-brand-bg py-8 border-t border-brand-border mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex gap-2">
            {['Groceries', 'Beverages', 'Apparel', 'Electronics'].map(cat => (
              <span key={cat} className="text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-md border border-gray-200">{cat}</span>
            ))}
          </div>
          <div className="text-sm font-medium text-gray-400 flex items-center gap-1">
             <MapPin size={14}/> Balamurugan Shop © {new Date().getFullYear()}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;