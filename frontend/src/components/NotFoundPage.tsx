import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Home } from 'lucide-react';
// @ts-ignore
import logoImg from '../assets/images/logo.png';

interface NotFoundPageProps {
  onNavigateHome: () => void;
}

export default function NotFoundPage({ onNavigateHome }: NotFoundPageProps) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = '404 - Page Not Found | SolarPole';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const handleGoBack = () => {
    const hasInternalReferrer =
      typeof document !== 'undefined' &&
      document.referrer.startsWith(window.location.origin);

    if (window.history.length > 1 && hasInternalReferrer) {
      window.history.back();
      return;
    }

    onNavigateHome();
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#060913] text-[#f8fafc] flex flex-col">
      {/* Subtle SolarPole Grid & Ambient Glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[36rem] h-[36rem] rounded-full bg-amber-500/8 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[24rem] h-[24rem] rounded-full bg-amber-600/5 blur-[100px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b14_1px,transparent_1px),linear-gradient(to_bottom,#1e293b14_1px,transparent_1px)] bg-size-[4rem_4rem]" />
      </div>

      {/* Minimal Header with SolarPole Branding */}
      <header className="relative z-10 w-full border-b border-white/5 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <button
            type="button"
            onClick={onNavigateHome}
            aria-label="SolarPole Home"
            className="flex items-center space-x-3 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060913] rounded-xl pr-2"
          >
            <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.25)] group-hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-shadow overflow-hidden p-0.5">
              <img
                src={logoImg}
                alt="SolarPole logo"
                className="w-full h-full object-contain rounded-lg"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Solar
              <span className="text-transparent bg-clip-text bg-linear-to-r from-amber-500 to-yellow-400">
                Pole
              </span>
            </span>
          </button>
        </div>
      </header>

      {/* Main 404 Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="w-full max-w-2xl text-center flex flex-col items-center"
          aria-labelledby="not-found-heading"
        >
          {/* Solar-themed SVG Illustration */}
          <div className="relative mb-6 sm:mb-8 w-56 sm:w-64 md:w-72">
            <svg
              viewBox="0 0 320 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Illustration of a disconnected solar panel under a glowing amber sun"
              className="w-full h-auto"
            >
              {/* Subtle sun rays */}
              <g stroke="#f59e0b" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round">
                <line x1="160" y1="16" x2="160" y2="28" />
                <line x1="118" y1="30" x2="126" y2="39" />
                <line x1="202" y1="30" x2="194" y2="39" />
                <line x1="94" y1="64" x2="106" y2="66" />
                <line x1="226" y1="64" x2="214" y2="66" />
              </g>

              {/* Glowing sun arc */}
              <circle cx="160" cy="74" r="32" fill="#f59e0b" fillOpacity="0.14" />
              <circle cx="160" cy="74" r="22" fill="#f59e0b" fillOpacity="0.28" stroke="#fbbf24" strokeWidth="2" />

              {/* Horizon line */}
              <line x1="36" y1="158" x2="284" y2="158" stroke="#334155" strokeWidth="2" strokeLinecap="round" />

              {/* Solar panel pole */}
              <rect x="155" y="132" width="10" height="26" rx="2" fill="#334155" />
              <rect x="138" y="155" width="44" height="6" rx="3" fill="#475569" />

              {/* Tilted solar panel */}
              <g transform="translate(160 116) rotate(-8)">
                <rect
                  x="-58"
                  y="-22"
                  width="116"
                  height="44"
                  rx="6"
                  fill="#0f172a"
                  stroke="#f59e0b"
                  strokeOpacity="0.7"
                  strokeWidth="2"
                />
                {/* Solar grid lines */}
                <line x1="-29" y1="-22" x2="-29" y2="22" stroke="#1e293b" strokeWidth="1.5" />
                <line x1="0" y1="-22" x2="0" y2="22" stroke="#1e293b" strokeWidth="1.5" />
                <line x1="29" y1="-22" x2="29" y2="22" stroke="#1e293b" strokeWidth="1.5" />
                <line x1="-58" y1="-7" x2="58" y2="-7" stroke="#1e293b" strokeWidth="1.5" />
                <line x1="-58" y1="7" x2="58" y2="7" stroke="#1e293b" strokeWidth="1.5" />
                {/* Subtle cell glint */}
                <rect x="-54" y="-18" width="21" height="8" rx="1.5" fill="#fbbf24" fillOpacity="0.22" />
              </g>

              {/* Dashed signal lost arcs */}
              <path
                d="M228 118 C240 108 248 98 252 86"
                stroke="#f59e0b"
                strokeOpacity="0.45"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              <circle cx="256" cy="76" r="4" fill="#f59e0b" fillOpacity="0.75" />
            </svg>
          </div>

          {/* Prominent 404 Indicator */}
          <p
            className="text-7xl sm:text-8xl md:text-9xl font-bold tracking-tight leading-none text-transparent bg-clip-text bg-linear-to-r from-amber-400 via-amber-500 to-yellow-400 select-none"
            aria-hidden="true"
          >
            404
          </p>

          {/* Heading */}
          <h1
            id="not-found-heading"
            className="mt-4 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white"
          >
            Oops! Page Not Found
          </h1>

          {/* Supporting Message */}
          <p className="mt-3 max-w-md text-sm sm:text-base leading-relaxed text-slate-400">
            The page you&apos;re looking for doesn&apos;t exist, may have been moved, or is
            temporarily unavailable.
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto">
            <button
              type="button"
              onClick={onNavigateHome}
              aria-label="Back to Home"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-[#060913] shadow-[0_0_20px_rgba(245,158,11,0.28)] hover:bg-amber-400 active:scale-[0.98] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060913]"
            >
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Home</span>
            </button>

            <button
              type="button"
              onClick={handleGoBack}
              aria-label="Go Back to previous page"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-100 hover:bg-white/10 hover:border-amber-500/40 active:scale-[0.98] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060913]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Go Back</span>
            </button>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
