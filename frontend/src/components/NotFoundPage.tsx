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
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[36rem] h-[36rem] rounded-full bg-amber-500/8 blur-[120px]"
        />
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="absolute bottom-0 right-1/4 w-[24rem] h-[24rem] rounded-full bg-amber-600/5 blur-[100px]"
        />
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
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="relative mb-6 sm:mb-8 w-56 sm:w-64 md:w-72"
          >
            <svg
              viewBox="0 0 320 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Illustration of a disconnected solar panel under a glowing amber sun"
              className="w-full h-auto"
            >
              {/* Animated sun rays */}
              <motion.g
                stroke="#f59e0b"
                strokeWidth="2.5"
                strokeLinecap="round"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '160px 74px' }}
                strokeOpacity="0.4"
              >
                <line x1="160" y1="16" x2="160" y2="28" />
                <line x1="118" y1="30" x2="126" y2="39" />
                <line x1="202" y1="30" x2="194" y2="39" />
                <line x1="94" y1="64" x2="106" y2="66" />
                <line x1="226" y1="64" x2="214" y2="66" />
              </motion.g>

              {/* Glowing sun arc */}
              <motion.circle
                cx="160"
                cy="74"
                r="32"
                fill="#f59e0b"
                animate={{ scale: [1, 1.18, 1], opacity: [0.12, 0.24, 0.12] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '160px 74px' }}
              />
              <motion.circle
                cx="160"
                cy="74"
                r="22"
                fill="#f59e0b"
                fillOpacity="0.28"
                stroke="#fbbf24"
                strokeWidth="2"
                animate={{ scale: [1, 1.04, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '160px 74px' }}
              />

              {/* Horizon line */}
              <line x1="36" y1="158" x2="284" y2="158" stroke="#334155" strokeWidth="2" strokeLinecap="round" />

              {/* Solar panel pole */}
              <rect x="155" y="132" width="10" height="26" rx="2" fill="#334155" />
              <rect x="138" y="155" width="44" height="6" rx="3" fill="#475569" />

              {/* Gently floating tilted solar panel */}
              <motion.g
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              >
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
                  {/* Subtle animated cell glint */}
                  <motion.rect
                    x="-54"
                    y="-18"
                    width="21"
                    height="8"
                    rx="1.5"
                    fill="#fbbf24"
                    animate={{ opacity: [0.15, 0.45, 0.15] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </g>
              </motion.g>

              {/* Dashed signal lost arcs */}
              <motion.path
                d="M228 118 C240 108 248 98 252 86"
                stroke="#f59e0b"
                strokeOpacity="0.55"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
                animate={{ strokeDashoffset: [16, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              />
              {/* Pulsing signal beacon */}
              <motion.circle
                cx="256"
                cy="76"
                r="4"
                fill="#f59e0b"
                animate={{ scale: [1, 1.5, 1], opacity: [0.9, 0.35, 0.9] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '256px 76px' }}
              />
            </svg>
          </motion.div>

          {/* Prominent 404 Indicator with Jelly Animation */}
          <motion.p
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{
              opacity: 1,
              scaleX: [1, 1.25, 0.75, 1.15, 0.95, 1.05, 1],
              scaleY: [1, 0.75, 1.25, 0.85, 1.05, 0.95, 1],
              backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
            }}
            whileHover={{
              scaleX: [1, 1.25, 0.75, 1.15, 0.95, 1.05, 1],
              scaleY: [1, 0.75, 1.25, 0.85, 1.05, 0.95, 1],
              transition: { duration: 0.75, ease: 'easeInOut' },
            }}
            transition={{
              opacity: { duration: 0.35, delay: 0.1, ease: 'easeOut' },
              scaleX: { duration: 0.9, delay: 0.15, ease: 'easeInOut' },
              scaleY: { duration: 0.9, delay: 0.15, ease: 'easeInOut' },
              backgroundPosition: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="text-7xl sm:text-8xl md:text-9xl font-bold tracking-tight leading-none text-transparent bg-clip-text bg-[linear-gradient(120deg,#fbbf24,#f59e0b,#fde68a,#f59e0b,#fbbf24)] bg-size-[200%_200%] select-none cursor-default inline-block"
            aria-hidden="true"
          >
            404
          </motion.p>

          {/* Heading */}
          <h1
            id="not-found-heading"
            className="mt-4 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white flex flex-wrap items-center justify-center gap-x-2"
          >
            {['Oops!', 'Page', 'Not', 'Found'].map((word, index) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: 0.18 + index * 0.08,
                  ease: 'easeOut',
                }}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          {/* Supporting Message */}
          <motion.p
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.55, delay: 0.45, ease: 'easeOut' }}
            className="mt-3 max-w-md text-sm sm:text-base leading-relaxed text-slate-400"
          >
            The page you&apos;re looking for doesn&apos;t exist, may have been moved, or is
            temporarily unavailable.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.34, ease: 'easeOut' }}
            className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto"
          >
            <button
              type="button"
              onClick={onNavigateHome}
              aria-label="Back to Home"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-[#060913] shadow-[0_0_20px_rgba(245,158,11,0.28)] hover:bg-amber-400 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060913]"
            >
              <Home className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" aria-hidden="true" />
              <span>Back to Home</span>
            </button>

            <button
              type="button"
              onClick={handleGoBack}
              aria-label="Go Back to previous page"
              className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-100 hover:bg-white/10 hover:border-amber-500/40 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060913]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
              <span>Go Back</span>
            </button>
          </motion.div>
        </motion.section>
      </main>
    </div>
  );
}
