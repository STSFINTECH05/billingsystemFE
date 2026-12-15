import React, { useEffect, useState } from 'react';
import api from '../api';
import {
  ShoppingBasket,
  Coffee,
  Milk,
  Apple,
  Wheat,
  Cookie,
  Package,
  Sparkles,
  CupSoda,
  ShoppingCart,
  ArrowRight,
  Store,
} from 'lucide-react';

const SUPERMARKET_ITEMS = [
  {
    name: 'Basmati Rice & Grains',
    tag: 'STAPLES',
    icon: Wheat,
    pos: 'top-[7%] left-[4%] md:left-[6%]',
    delay: '0.15s',
    rot: '-rotate-6',
    accent: 'from-amber-300/25 to-amber-500/10 border-amber-300/35 text-amber-200',
  },
  {
    name: 'Filter Coffee & Tea',
    tag: 'BEVERAGES',
    icon: Coffee,
    pos: 'top-[9%] right-[5%] md:right-[8%]',
    delay: '0.3s',
    rot: 'rotate-6',
    accent: 'from-teal-400/25 to-emerald-500/10 border-teal-300/35 text-teal-200',
  },
  {
    name: 'Fresh Farm Produce',
    tag: 'ORGANIC',
    icon: Apple,
    pos: 'top-[26%] left-[2%] md:left-[12%]',
    delay: '0.45s',
    rot: 'rotate-3',
    accent: 'from-emerald-400/20 to-teal-500/10 border-emerald-300/30 text-emerald-200',
  },
  {
    name: 'Dairy & Essentials',
    tag: 'FRESH',
    icon: Milk,
    pos: 'top-[25%] right-[2%] md:right-[13%]',
    delay: '0.6s',
    rot: '-rotate-3',
    accent: 'from-amber-200/25 to-yellow-500/10 border-amber-200/35 text-amber-100',
  },
  {
    name: 'Snacks & Bakery',
    tag: 'DAILY',
    icon: Cookie,
    pos: 'bottom-[24%] left-[3%] md:left-[9%]',
    delay: '0.75s',
    rot: '-rotate-6',
    accent: 'from-amber-400/20 to-orange-500/10 border-amber-300/30 text-amber-200',
  },
  {
    name: 'Cold Drinks & Juices',
    tag: 'CHILLED',
    icon: CupSoda,
    pos: 'bottom-[24%] right-[3%] md:right-[9%]',
    delay: '0.9s',
    rot: 'rotate-6',
    accent: 'from-teal-300/25 to-cyan-500/10 border-teal-300/35 text-teal-200',
  },
  {
    name: 'Spices & Masala',
    tag: 'GROCERY',
    icon: Sparkles,
    pos: 'bottom-[9%] left-[7%] md:left-[18%]',
    delay: '1.05s',
    rot: 'rotate-3',
    accent: 'from-amber-300/25 to-amber-600/10 border-amber-300/30 text-amber-200',
  },
  {
    name: 'Bulk & Wholesale Packs',
    tag: 'WHOLESALE',
    icon: Package,
    pos: 'bottom-[9%] right-[7%] md:right-[18%]',
    delay: '1.2s',
    rot: '-rotate-3',
    accent: 'from-emerald-400/20 to-teal-600/10 border-emerald-300/30 text-emerald-200',
  },
  {
    name: 'Express Cart',
    tag: 'FAST POS',
    icon: ShoppingCart,
    pos: 'top-[48%] left-[1.5%] md:left-[4%] hidden sm:flex',
    delay: '1.35s',
    rot: 'rotate-6',
    accent: 'from-amber-200/20 to-amber-500/10 border-amber-200/30 text-amber-100',
  },
  {
    name: 'Supermarket Basket',
    tag: 'QUALITY',
    icon: ShoppingBasket,
    pos: 'top-[48%] right-[1.5%] md:right-[4%] hidden sm:flex',
    delay: '1.5s',
    rot: '-rotate-6',
    accent: 'from-teal-400/20 to-emerald-500/10 border-teal-300/30 text-teal-200',
  },
];

const LandingPage = ({ onComplete }) => {
  const [storeName, setStoreName] = useState('Balamurugan Store');
  const [fadingOut, setFadingOut] = useState(false);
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
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    // 4.5 seconds total intro (between 4 and 5 seconds)
    const fadeTimer = setTimeout(() => setFadingOut(true), 4000);
    const doneTimer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 4500);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const handleMouseMove = (e) => {
    const { innerWidth, innerHeight } = window;
    const nx = (e.clientX / innerWidth - 0.5) * 10;
    const ny = (e.clientY / innerHeight - 0.5) * -10;
    setTilt({ x: ny, y: nx });
  };

  const handleSkip = () => {
    setFadingOut(true);
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 220);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`fixed inset-0 w-screen h-screen z-50 overflow-hidden select-none transition-all duration-500 ${
        fadingOut ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(212, 175, 55, 0.16) 0%, rgba(15, 118, 110, 0.12) 34%, rgba(5, 8, 17, 0.98) 76%), linear-gradient(160deg, #04070E 0%, #0B1221 55%, #071A19 100%)',
      }}
    >
      {/* Full-viewport 3D perspective floor grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(212, 175, 55, 0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(212, 175, 55, 0.16) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          transform: 'perspective(1100px) rotateX(66deg) translateY(34%) scale(1.8)',
          transformOrigin: 'center bottom',
        }}
      />

      {/* Netflix-inspired 3D cinematic light ribbons across full width */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <div
          className="w-[140vw] h-36 animate-ribbon-sweep blur-2xl"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(212, 175, 55, 0.35) 35%, rgba(20, 184, 166, 0.35) 65%, transparent 100%)',
          }}
        />
      </div>

      {/* Full-Page 3D Camera Stage */}
      <div
        className="relative w-full h-full flex items-center justify-center transition-transform duration-200 ease-out"
        style={{
          perspective: '1400px',
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* 3D Pop-Out Supermarket Items distributed across the entire viewport */}
        {SUPERMARKET_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.name}
              className={`absolute ${item.pos} pointer-events-none animate-item-pop-3d`}
              style={{ animationDelay: item.delay }}
            >
              <div
                className={`animate-item-drift ${item.rot} rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 border bg-gradient-to-br ${item.accent} backdrop-blur-md shadow-2xl flex items-center gap-3`}
                style={{
                  boxShadow: '0 22px 45px rgba(0, 0, 0, 0.55)',
                }}
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-950/60 border border-white/15 flex items-center justify-center shrink-0">
                  <Icon size={19} />
                </div>
                <div className="text-left">
                  <span className="text-[9px] font-bold tracking-[0.2em] uppercase opacity-80 block">
                    {item.tag}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-amber-50 whitespace-nowrap block">
                    {item.name}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {/* Centerpiece Netflix-Style 3D Brand Reveal */}
        <div
          className="relative z-20 text-center px-6 max-w-4xl"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Floating 3D Gold Store Emblem */}
          <div className="flex justify-center mb-5" style={{ transformStyle: 'preserve-3d' }}>
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center animate-emblem-3d border border-amber-200/50"
              style={{
                background: 'linear-gradient(135deg, #FAF0CA 0%, #D4AF37 52%, #8F6B1E 100%)',
                boxShadow:
                  '0 25px 60px rgba(212, 175, 55, 0.4), inset 0 2px 5px rgba(255, 255, 255, 0.7)',
              }}
            >
              <Store size={42} className="text-slate-950" strokeWidth={2.2} />
            </div>
          </div>

          <div className="animate-netflix-reveal">
            <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.42em] text-amber-300 mb-3">
              Welcome To
            </p>
            <h1
              className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight leading-none pb-2"
              style={{
                background: 'linear-gradient(180deg, #FFFFFF 0%, #F3E5AB 58%, #C9A227 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: '0 18px 40px rgba(0, 0, 0, 0.45)',
              }}
            >
              {storeName}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-4 font-medium tracking-wide">
              Supermarket Billing • Fresh Inventory • GST Tax Invoicing
            </p>
          </div>
        </div>
      </div>

      {/* Full-Width Bottom Progress & Skip Control */}
      <div className="absolute bottom-0 inset-x-0 z-30">
        <div className="px-6 sm:px-10 pb-4 flex items-center justify-between text-xs text-slate-400">
          <span className="tracking-wider uppercase text-[11px] font-medium text-amber-200/70">
            Entering Store Workspace...
          </span>
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-amber-200/25 bg-white/5 hover:bg-white/10 text-amber-200 font-semibold transition"
          >
            Skip Intro <ArrowRight size={13} />
          </button>
        </div>
        <div className="h-1 w-full bg-slate-900">
          <div
            className="h-full animate-progress-4-5s"
            style={{
              background: 'linear-gradient(90deg, #0F766E 0%, #D4AF37 55%, #FAF0CA 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
