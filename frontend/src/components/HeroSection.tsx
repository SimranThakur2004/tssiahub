import { motion } from 'framer-motion';
import { ArrowRightIcon } from 'lucide-react';

interface HeroSectionProps {
  onExploreClick?: () => void;
}


export function HeroSection({ onExploreClick }: HeroSectionProps) {
  return (
    <section id="home" className="relative pt-24 pb-20 overflow-hidden bg-white">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/industrial_event_bg.png" 
          alt="TSSIA Professional Industrial Backdrop" 
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent" />
      </div>
      
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 px-3 py-1.5 rounded-full text-xs font-semibold mb-6">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
              Industrial Event Management Platform
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-[1.15] mb-5">
              TSSIA<br />
              <span className="text-blue-600">EVENT HUB</span>
            </h1>

            <p className="text-gray-500 text-lg leading-relaxed mb-8 max-w-lg">
              Streamline registrations, verify attendees in real-time, and gain powerful insights — all from one unified platform.
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={onExploreClick}
                className="flex items-center gap-3 bg-blue-600 text-white font-black uppercase tracking-widest px-8 py-4 rounded-2xl hover:bg-blue-700 active:scale-95 transition-all shadow-xl shadow-blue-200 group"
              >
                Explore Events
                <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>

          {/* Right: Static Visual */}
          <div className="relative aspect-square flex items-center justify-center">
            <div className="relative w-full max-w-[400px]">
              {/* Main Logo Card */}
              <div className="relative w-full aspect-square bg-white rounded-[3rem] shadow-2xl border border-gray-100 flex items-center justify-center p-12 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.5, duration: 1 }}
                  className="relative z-10 w-full h-full flex items-center justify-center logo-glow"
                >
                  <img 
                    src="/pp-removebg-preview.png" 
                    alt="TSSIA Logo" 
                    className="w-full h-full object-contain filter drop-shadow-2xl"
                  />
                </motion.div>

                {/* Decorative Floating Elements */}
                <div className="absolute top-12 left-12 w-6 h-6 bg-blue-600 rounded-lg opacity-10 animate-pulse" />
                <div className="absolute bottom-12 right-12 w-8 h-8 bg-blue-400 rounded-full opacity-10 animate-pulse" />
              </div>

              {/* Reflection / Shadow */}
              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-2/3 h-4 bg-blue-900/5 rounded-full" />
            </div>

            {/* Background Accents */}
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.05)_0%,transparent_50%)]" />
          </div>
        </div>
      </div>
    </section>
  );
}