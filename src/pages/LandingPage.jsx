import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import {
  Store,
  Package,
  ArrowRight,
  LogIn,
  ShoppingBasket,
  Coffee,
  Wheat,
  Sparkles,
  ShoppingCart,
  ShieldCheck,
  X,
} from 'lucide-react';

const FALLBACK_PRODUCTS = [
  { id: 'f1', code: 'GR01', title: 'Premium Basmati Rice', category: 'Groceries', desc: 'Aged long-grain pantry staple' },
  { id: 'f2', code: 'BV01', title: 'Filter Coffee Powder', category: 'Beverages', desc: 'Freshly roasted aromatic blend' },
  { id: 'f3', code: 'GR02', title: 'Pure Cow Ghee', category: 'Dairy & Fresh', desc: 'Rich traditional clarified butter' },
  { id: 'f4', code: 'BV02', title: 'Masala Tea Pack', category: 'Beverages', desc: 'Spiced Assam leaf infusion' },
  { id: 'f5', code: 'GR03', title: 'Cold-Pressed Gingelly Oil', category: 'Groceries', desc: 'Pure unrefined cooking oil' },
  { id: 'f6', code: 'SN01', title: 'Assorted Butter Cookies', category: 'Snacks', desc: 'Crisp oven-baked daily treat' },
  { id: 'f7', code: 'ST01', title: 'Spiral Notebooks', category: 'Stationery', desc: 'Smooth ruled pages for daily use' },
  { id: 'f8', code: 'GR04', title: 'Kristal Refined Salt', category: 'Groceries', desc: 'Fine free-flowing kitchen salt' },
];

const CATEGORY_DESCRIPTIONS = {
  Groceries: 'Essential kitchen & pantry staple',
  Beverages: 'Refreshing daily brew & drink',
  'Dairy & Fresh': 'Farm-fresh everyday goodness',
  Snacks: 'Light bites & tea-time favourites',
  Stationery: 'Everyday school & office supply',
  Electronics: 'Reliable home utility item',
  Apparel: 'Comfortable everyday cotton wear',
  General: 'Trusted supermarket essential',
};

const isGenericName = (title) => /^Product\s+[A-Za-z0-9_-]+$/i.test(String(title || '').trim());

const getShortDescription = (product) => {
  if (product.desc) return product.desc;
  const cat = product.category || 'General';
  return CATEGORY_DESCRIPTIONS[cat] || 'Trusted supermarket essential';
};

const ProductCard3D = ({ product, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(product)}
    className="group relative w-64 sm:w-72 shrink-0 text-left rounded-2xl p-3.5 border border-amber-200/20 backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:scale-[1.04] hover:border-amber-300/60 active:scale-95 cursor-pointer"
    style={{
      background:
        'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(15, 23, 42, 0.8) 100%)',
      boxShadow:
        '0 18px 40px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(243, 229, 171, 0.16)',
      transformStyle: 'preserve-3d',
    }}
  >
    <div className="flex items-center gap-3.5">
      <div className="w-14 h-14 shrink-0 rounded-xl bg-slate-950/75 border border-amber-200/20 flex items-center justify-center overflow-hidden p-1.5 group-hover:border-amber-300/50 transition">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.title}
            className="w-full h-full object-cover rounded-lg"
          />
        ) : (
          <Package size={24} className="text-amber-300/80" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-teal-400/15 text-teal-200 border border-teal-300/20 uppercase truncate">
            {product.category || 'Supermarket'}
          </span>
        </div>

        <h4
          className="font-semibold text-sm text-amber-50 leading-snug truncate"
          title={product.title}
        >
          {product.title}
        </h4>

        <p className="text-[11px] text-slate-300/80 mt-0.5 truncate">
          {getShortDescription(product)}
        </p>
      </div>
    </div>
  </button>
);

const LandingPage = () => {
  const { user } = useContext(AuthContext);
  const [storeName, setStoreName] = useState('Balamurugan Store');
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let active = true;

    api
      .get('/settings')
      .then((res) => {
        if (active && res.data?.business_name?.trim()) {
          setStoreName(res.data.business_name.trim());
        }
      })
      .catch(() => {});

    api
      .get('/products')
      .then((res) => {
        if (!active || !Array.isArray(res.data) || res.data.length === 0) return;
        const customNamed = res.data.filter((p) => p.title && !isGenericName(p.title));
        const list = customNamed.length >= 4 ? customNamed : [...customNamed, ...FALLBACK_PRODUCTS];
        setProducts(list);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedProduct) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProduct]);

  const handleMouseMove = (e) => {
    const { innerWidth, innerHeight } = window;
    const nx = (e.clientX / innerWidth - 0.5) * 6;
    const ny = (e.clientY / innerHeight - 0.5) * -6;
    setTilt({ x: ny, y: nx });
  };

  const ensureTrack = (items) => {
    const base = items.length > 0 ? items : FALLBACK_PRODUCTS;
    let expanded = [...base];
    while (expanded.length < 8) {
      expanded = [...expanded, ...base];
    }
    return [...expanded, ...expanded];
  };

  const mid = Math.ceil(products.length / 2);
  const topRowSource = products.slice(0, mid);
  const bottomRowSource =
    products.length > 1 ? [...products.slice(mid), ...products.slice(0, mid)] : products;

  const topTrack = ensureTrack(topRowSource);
  const bottomTrack = ensureTrack(bottomRowSource);

  return (
    <div
      onMouseMove={handleMouseMove}
      className="min-h-screen w-full flex flex-col justify-between overflow-x-hidden relative text-slate-100"
    >
      <video
        src="/gemini_generated_video_641f0ed1.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover z-0 pointer-events-none"
      />

      <div className="fixed inset-0 bg-black/45 z-10 pointer-events-none" />

      <div className="relative z-20 min-h-screen w-full flex flex-col justify-between">
        {/* Subtle 3D floor perspective grid */}
        <div
          className="fixed inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(212, 175, 55, 0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(212, 175, 55, 0.15) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            transform: 'perspective(1100px) rotateX(64deg) translateY(34%) scale(1.8)',
            transformOrigin: 'center bottom',
          }}
        />

        {/* Top Navigation Header */}
      <header className="relative z-20 w-full px-6 md:px-12 py-4 flex items-center justify-between border-b border-amber-200/10 backdrop-blur-md bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center border border-amber-200/50 shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #FAF0CA 0%, #D4AF37 55%, #8F6B1E 100%)',
            }}
          >
            <Store size={20} className="text-slate-950" strokeWidth={2.2} />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-amber-50 leading-tight">{storeName}</h2>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300/80">
              Supermarket &amp; Wholesale
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <Link
              to={user.role === 'ADMIN' ? '/' : '/pos'}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold text-slate-950 transition shadow-lg hover:brightness-110"
              style={{
                background: 'linear-gradient(135deg, #FAF0CA 0%, #D4AF37 60%, #B68D2C 100%)',
              }}
            >
              Open Workspace <ArrowRight size={16} />
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold text-slate-950 transition shadow-lg hover:brightness-110"
              style={{
                background: 'linear-gradient(135deg, #FAF0CA 0%, #D4AF37 60%, #B68D2C 100%)',
              }}
            >
              <LogIn size={16} /> Login
            </Link>
          )}
        </div>
      </header>

      {/* Center 3D Hero Section */}
      <section className="relative z-10 px-6 pt-10 pb-8 text-center">
        <div
          className="max-w-4xl mx-auto transition-transform duration-200 ease-out"
          style={{
            perspective: '1200px',
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >
          <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.4em] text-amber-300 mb-3">
            Welcome To
          </p>
          <h1
            className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight leading-none pb-2"
            style={{
              background: 'linear-gradient(180deg, #FFFFFF 0%, #F3E5AB 60%, #C9A227 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {storeName}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto mt-3">
            Quality groceries, daily essentials, and seamless retail billing under one roof.
          </p>

          <div className="mt-7 flex items-center justify-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-8 py-3 rounded-xl text-sm sm:text-base font-bold text-slate-950 transition shadow-xl hover:scale-[1.02]"
              style={{
                background: 'linear-gradient(135deg, #FAF0CA 0%, #D4AF37 55%, #A67C1E 100%)',
                boxShadow: '0 14px 35px rgba(212, 175, 55, 0.28)',
              }}
            >
              <LogIn size={18} />
              Login to Store
            </Link>
          </div>
        </div>
      </section>

      {/* Full-Width 2-Row 3D Scrolling Supermarket Products */}
      <section
        className="relative z-10 py-6 w-full overflow-hidden flex flex-col gap-5"
        style={{
          maskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
        }}
      >
        {/* Row 1 (Top Row): Moves Right */}
        <div className="w-full overflow-hidden py-2">
          <div
            className={`flex w-max gap-5 px-3 animate-marquee-right hover:[animation-play-state:paused] ${
              selectedProduct ? '[animation-play-state:paused]' : ''
            }`}
          >
            {topTrack.map((p, idx) => (
              <ProductCard3D
                key={`row-right-${p.id}-${idx}`}
                product={p}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        </div>

        {/* Row 2 (Bottom Row): Moves Left */}
        <div className="w-full overflow-hidden py-2">
          <div
            className={`flex w-max gap-5 px-3 animate-marquee-left hover:[animation-play-state:paused] ${
              selectedProduct ? '[animation-play-state:paused]' : ''
            }`}
          >
            {bottomTrack.map((p, idx) => (
              <ProductCard3D
                key={`row-left-${p.id}-${idx}`}
                product={p}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Footer Strip */}
      <footer className="relative z-10 border-t border-amber-200/10 bg-slate-950/50 backdrop-blur-md py-4 px-6 md:px-12 mt-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-6">
            <span className="inline-flex items-center gap-1.5 text-amber-200/90">
              <Wheat size={15} /> Staples &amp; Grains
            </span>
            <span className="inline-flex items-center gap-1.5 text-teal-200/90">
              <Coffee size={15} /> Beverages
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-200/90">
              <ShoppingBasket size={15} /> Daily Essentials
            </span>
            <span className="inline-flex items-center gap-1.5 text-teal-200/90">
              <Sparkles size={15} /> Wholesale &amp; Retail
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-200/90">
              <ShoppingCart size={15} /> Live POS
            </span>
          </div>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-semibold text-amber-300 hover:text-amber-200 transition"
          >
            <ShieldCheck size={15} />
            Admin &amp; Staff Login →
          </Link>
        </div>
      </footer>

      {/* Enlarged 3D Product Pop-Out Modal */}
      {selectedProduct && (
        <div
          onClick={() => setSelectedProduct(null)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-hero-3d relative w-full max-w-md rounded-3xl border border-amber-200/35 overflow-hidden shadow-2xl"
            style={{
              background:
                'linear-gradient(155deg, rgba(24, 34, 56, 0.96) 0%, rgba(9, 14, 26, 0.98) 100%)',
              boxShadow:
                '0 32px 90px rgba(0, 0, 0, 0.75), inset 0 1px 0 rgba(243, 229, 171, 0.25)',
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-900/80 border border-white/15 text-slate-200 hover:text-white hover:bg-slate-800 flex items-center justify-center transition"
              title="Close"
            >
              <X size={18} />
            </button>

            <div className="p-6 sm:p-8 text-center">
              <div className="w-40 h-40 sm:w-48 sm:h-48 mx-auto rounded-2xl bg-slate-950/80 border border-amber-200/25 flex items-center justify-center overflow-hidden p-3 mb-5 shadow-xl">
                {selectedProduct.image_url ? (
                  <img
                    src={selectedProduct.image_url}
                    alt={selectedProduct.title}
                    className="w-full h-full object-contain rounded-xl"
                  />
                ) : (
                  <Package size={64} className="text-amber-300/85" />
                )}
              </div>

              <div className="flex items-center justify-center gap-2 mb-2.5">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-400/15 text-teal-200 border border-teal-300/25 uppercase tracking-wider">
                  {selectedProduct.category || 'Supermarket'}
                </span>
                {selectedProduct.code && (
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-300/15 text-amber-200 border border-amber-300/25 uppercase">
                    Code: {selectedProduct.code}
                  </span>
                )}
              </div>

              <h3 className="text-2xl font-bold text-amber-50 leading-snug">
                {selectedProduct.title}
              </h3>

              <p className="text-sm text-slate-300 mt-2">
                {getShortDescription(selectedProduct)}
              </p>

              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-200 border border-white/15 bg-white/5 hover:bg-white/10 transition"
                >
                  Close
                </button>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold text-slate-950 transition shadow-lg hover:brightness-110"
                  style={{
                    background: 'linear-gradient(135deg, #FAF0CA 0%, #D4AF37 60%, #B68D2C 100%)',
                  }}
                >
                  <LogIn size={14} /> Login to Store
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default LandingPage;
