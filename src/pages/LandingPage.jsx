import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { Package, Store, MapPin, BadgeCheck, TrendingUp, IndianRupee, ShoppingCart, Coffee, PenTool, Smartphone, Shirt } from 'lucide-react';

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
    <div className="min-h-screen bg-[#FAF7F0] flex flex-col font-sans overflow-x-hidden text-brand-text">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-amber-100 py-3 px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-3 cursor-default">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-[#D97706] text-xl font-bold">
            B
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-bold text-slate-800 leading-tight">Balamurugan Shop</h1>
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Bill System Management</p>
          </div>
        </div>
        <div>
          {user ? (
            <Link to="/pos" className="bg-[#D97706] hover:bg-amber-700 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors">
              Dashboard
            </Link>
          ) : (
            <Link to="/login" className="bg-[#D97706] hover:bg-amber-700 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors">
              Login
            </Link>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 relative">
        <h2 className="text-5xl md:text-7xl font-black text-slate-900 mb-4 tracking-tight">
          Balamurugan Shop
        </h2>
        <h3 className="text-xl md:text-2xl font-bold text-gray-700 mb-4">
          Multi-Warehouse Inventory & Live POS Billing
        </h3>
        <p className="text-md text-gray-500 max-w-2xl mb-10 font-medium">
          Instant billing, multi-location stock tracking, and retail-wholesale pricing.
        </p>

        <div className="flex items-center justify-center gap-4">
           <a href="#catalog" className="bg-[#D97706] hover:bg-amber-700 text-white px-6 py-2.5 rounded-xl font-semibold transition shadow-md">Explore Catalog</a>
           <Link to="/login" className="border-2 border-[#D97706] text-[#D97706] hover:bg-amber-50 px-6 py-2.5 rounded-xl font-semibold transition">View Features</Link>
        </div>
      </section>

      {/* Infinite Marquee Showcase */}
      <section id="catalog" className="py-12 bg-transparent overflow-hidden flex flex-col gap-6 w-full" style={{ maskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)' }}>

        {/* Marquee Row 1 - Left */}
        <div className="flex w-max animate-marquee-left hover:pause-on-hover gap-6 px-3">
          {[...products, ...products, ...products, ...products].slice(0, 15).map((p, i) => (
            <div key={`left-${i}`} className="bg-white rounded-2xl shadow-sm border border-stone-100 p-3.5 flex items-center gap-3.5 min-w-[280px] max-w-[320px] shrink-0 group transition-all hover:shadow-md">
              <div className="w-20 h-20 shrink-0 rounded-xl bg-[#F5F0E6] flex items-center justify-center overflow-hidden p-2">
                {p.image_url ? <img src={p.image_url} alt={p.title} className="w-full h-full object-contain" /> : <Package size={32} className="text-amber-700/30" />}
              </div>
              <div className="flex flex-col justify-center flex-1 overflow-hidden">
                <h4 className="font-bold text-gray-800 text-sm leading-tight line-clamp-2 mb-1.5" title={p.title}>{p.title}</h4>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded border border-gray-200 text-gray-500 uppercase">{p.category}</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 uppercase">Stock: {p.stock_quantity} left</span>
                </div>
                <div className="font-black text-[#D97706] text-lg">₹{p.sell_rate}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Marquee Row 2 - Right */}
        <div className="flex w-max animate-marquee-right hover:pause-on-hover gap-6 px-3">
          {[...products, ...products, ...products, ...products].reverse().slice(0, 15).map((p, i) => (
            <div key={`right-${i}`} className="bg-white rounded-2xl shadow-sm border border-stone-100 p-3.5 flex items-center gap-3.5 min-w-[280px] max-w-[320px] shrink-0 group transition-all hover:shadow-md">
              <div className="w-20 h-20 shrink-0 rounded-xl bg-[#F5F0E6] flex items-center justify-center overflow-hidden p-2">
                {p.image_url ? <img src={p.image_url} alt={p.title} className="w-full h-full object-contain" /> : <Package size={32} className="text-amber-700/30" />}
              </div>
              <div className="flex flex-col justify-center flex-1 overflow-hidden">
                <h4 className="font-bold text-gray-800 text-sm leading-tight line-clamp-2 mb-1.5" title={p.title}>{p.title}</h4>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded border border-gray-200 text-gray-500 uppercase">{p.category}</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 uppercase">Stock: {p.stock_quantity} left</span>
                </div>
                <div className="font-black text-[#D97706] text-lg">₹{p.sell_rate}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer / Departments Strip */}
      <footer className="bg-white py-6 border-t border-stone-200 mt-auto">
        <div className="max-w-4xl mx-auto px-6 flex flex-wrap items-center justify-center gap-8 md:gap-12">
          <div className="flex flex-col items-center gap-2 text-gray-500 hover:text-[#D97706] transition cursor-default"><ShoppingCart size={20}/><span className="text-xs font-semibold">Groceries</span></div>
          <div className="flex flex-col items-center gap-2 text-gray-500 hover:text-[#D97706] transition cursor-default"><Coffee size={20}/><span className="text-xs font-semibold">Beverages</span></div>
          <div className="flex flex-col items-center gap-2 text-gray-500 hover:text-[#D97706] transition cursor-default"><PenTool size={20}/><span className="text-xs font-semibold">Stationery</span></div>
          <div className="flex flex-col items-center gap-2 text-gray-500 hover:text-[#D97706] transition cursor-default"><Smartphone size={20}/><span className="text-xs font-semibold">Electronics</span></div>
          <div className="flex flex-col items-center gap-2 text-gray-500 hover:text-[#D97706] transition cursor-default"><Shirt size={20}/><span className="text-xs font-semibold">Apparel</span></div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;