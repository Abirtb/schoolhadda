import React from 'react';
import { useNavigate } from 'react-router-dom';
import { KawaiiMascot } from '@/components/KawaiiMascot';
import { AstronomyBackground, Planet } from '@/components/AstronomyBackground';

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-900">
      {/* Astronomy background */}
      <AstronomyBackground />
      
      {/* Planets */}
      <Planet size={60} color="#60a5fa" x="8%" y="8%" />
      <Planet size={45} color="#a78bfa" x="92%" y="12%" />
      <Planet size={50} color="#fbbf24" x="12%" y="88%" />
      <Planet size={40} color="#34d399" x="90%" y="85%" />
      <Planet size={42} color="#818cf8" x="5%" y="45%" />
      <Planet size={38} color="#fb923c" x="95%" y="50%" />

      {/* Main content */}
      <div className="relative z-10 w-full h-full flex flex-col">
        
        {/* Compact Navbar */}
        <header className="flex justify-between items-center py-5 px-8 max-w-7xl w-full mx-auto">
          <div
            role="button"
            tabIndex={0}
            className="flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 flex items-center justify-center shadow-lg text-xl font-black text-white border-2 border-white/50">
              م
            </div>
            <span className="text-xl font-black text-white drop-shadow-lg">رفيقي في قسمي</span>
          </div>
          
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 border-2 border-white/50 text-white text-sm font-bold shadow-lg flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform"
            >
              دروسي
            </button>
            <button
              type="button"
              onClick={() => navigate('/teacher')}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 border-2 border-white/50 text-white text-sm font-bold shadow-lg flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform"
            >
              المعلم
            </button>
          </div>
        </header>

        {/* Hero Section - Start only */}
        <div className="flex-1 flex items-center justify-center px-8 py-12">
          <div className="flex items-center justify-between gap-8 max-w-4xl w-full">
            <div className="hidden lg:block flex-shrink-0">
              <KawaiiMascot size={140} variant="wave" animate={false} />
            </div>
            <div className="text-center flex-grow">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-4 drop-shadow-lg">
                رفيقي في قسمي
              </h1>
              <p className="text-base md:text-lg text-white/95 font-semibold mb-8">
                رحلة تعليمية ممتعة بين النجوم
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 text-white font-black text-xl shadow-xl border-2 border-white/70 hover:scale-105 active:scale-95 transition-transform"
              >
                ابدأ
              </button>
            </div>
            <div className="hidden lg:block flex-shrink-0">
              <KawaiiMascot size={140} variant="wave" animate={false} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};