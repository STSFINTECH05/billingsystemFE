import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { Store, LogIn, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const { user } = useContext(AuthContext);
  const [storeName, setStoreName] = useState('Balamurugan Store');

  useEffect(() => {
    let active = true;
    api
      .get('/settings/public')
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

  return (
    <div className="min-h-screen w-full overflow-hidden relative text-slate-100">
      {/* Full-Screen Background Video */}
      <video
        src="/gemini_generated_video_641f0ed1.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover z-0 pointer-events-none"
      />

      {/* Light overlay for top header legibility without dimming video */}
      <div className="fixed inset-0 bg-black/20 z-10 pointer-events-none" />

      {/* Top Navigation Header Bar */}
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
    </div>
  );
};

export default LandingPage;
