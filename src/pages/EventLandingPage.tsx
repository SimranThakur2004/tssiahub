import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPinIcon,
  CalendarIcon,
  ClockIcon,
  ArrowRightIcon,
  ShareIcon,
  UsersIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
  InfoIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface EventLandingPageProps {
  eventId: string;
  onBack: () => void;
  onRegister: () => void;
}

// ── Theme palette ─────────────────────────────────────────────────────────────
const THEME_COLORS: Record<string, { accent: string; glow: string; border: string; bg: string; badge: string; text: string }> = {
  blue:    { accent: 'from-blue-600 to-cyan-500',    glow: 'bg-blue-600/20',    border: 'border-blue-500/30',   bg: 'bg-blue-500/10',    badge: 'border-blue-500/40 bg-blue-500/10 text-blue-300',   text: 'text-blue-400' },
  indigo:  { accent: 'from-indigo-600 to-violet-500',glow: 'bg-indigo-600/20',  border: 'border-indigo-500/30', bg: 'bg-indigo-500/10',  badge: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300', text: 'text-indigo-400' },
  violet:  { accent: 'from-violet-600 to-purple-500',glow: 'bg-violet-600/20',  border: 'border-violet-500/30', bg: 'bg-violet-500/10',  badge: 'border-violet-500/40 bg-violet-500/10 text-violet-300', text: 'text-violet-400' },
  fuchsia: { accent: 'from-fuchsia-600 to-pink-500', glow: 'bg-fuchsia-600/20', border: 'border-fuchsia-500/30',bg: 'bg-fuchsia-500/10', badge: 'border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-300', text: 'text-fuchsia-400' },
  emerald: { accent: 'from-emerald-500 to-teal-400', glow: 'bg-emerald-500/20', border: 'border-emerald-500/30',bg: 'bg-emerald-500/10', badge: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300', text: 'text-emerald-400' },
  rose:    { accent: 'from-rose-600 to-pink-500',    glow: 'bg-rose-600/20',    border: 'border-rose-500/30',   bg: 'bg-rose-500/10',    badge: 'border-rose-500/40 bg-rose-500/10 text-rose-300',     text: 'text-rose-400' },
  amber:   { accent: 'from-amber-500 to-orange-400', glow: 'bg-amber-500/20',   border: 'border-amber-500/30',  bg: 'bg-amber-500/10',   badge: 'border-amber-500/40 bg-amber-500/10 text-amber-300',   text: 'text-amber-400' },
  slate:   { accent: 'from-slate-500 to-gray-400',   glow: 'bg-slate-500/20',   border: 'border-slate-500/30',  bg: 'bg-slate-500/10',   badge: 'border-slate-500/40 bg-slate-500/10 text-slate-300',   text: 'text-slate-400' },
};

// ── Countdown ─────────────────────────────────────────────────────────────────
function Countdown({ targetDate, targetTime }: { targetDate: string; targetTime?: string }) {
  const [time, setTime] = useState({ d: 0, h: 0, m: 0, s: 0, ended: false });
  useEffect(() => {
    const tick = () => {
      const t = new Date(`${targetDate}T${targetTime || '00:00'}:00`).getTime();
      const diff = t - Date.now();
      if (diff <= 0) { setTime({ d: 0, h: 0, m: 0, s: 0, ended: true }); return; }
      setTime({ d: Math.floor(diff / 86400000), h: Math.floor((diff / 3600000) % 24), m: Math.floor((diff / 60000) % 60), s: Math.floor((diff / 1000) % 60), ended: false });
    };
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, [targetDate, targetTime]);
  if (time.ended) return <span className="text-emerald-400 font-black text-xs tracking-widest uppercase">Event Live Now!</span>;
  const unit = (v: number, l: string) => (
    <div className="flex flex-col items-center min-w-[2.5rem]">
      <span className="text-xl sm:text-2xl font-black text-white tabular-nums leading-none">{String(v).padStart(2, '0')}</span>
      <span className="text-[8px] sm:text-[9px] uppercase tracking-widest text-white/40 mt-0.5 font-bold">{l}</span>
    </div>
  );
  return (
    <div className="flex items-end gap-2">
      {unit(time.d, 'Days')}
      <span className="text-white/30 font-black text-lg mb-2">:</span>
      {unit(time.h, 'Hrs')}
      <span className="text-white/30 font-black text-lg mb-2">:</span>
      {unit(time.m, 'Min')}
      <span className="text-white/30 font-black text-lg mb-2">:</span>
      {unit(time.s, 'Sec')}
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.9 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-5 py-3 bg-white text-gray-900 rounded-2xl shadow-2xl text-sm font-bold flex items-center gap-2 whitespace-nowrap"
        >
          <CheckCircleIcon className="w-4 h-4 text-emerald-500" /> Link copied to clipboard!
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Notice Block ──────────────────────────────────────────────────────────────
function NoticeBlock({ notice }: { notice: NonNullable<import('../context/AuthContext').LandingPageConfig['noticeBlock']> }) {
  const styles = {
    info:    { border: 'border-blue-500/30',   bg: 'bg-blue-500/10',   icon: <InfoIcon className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />,          label: 'text-blue-300' },
    warning: { border: 'border-amber-500/30',  bg: 'bg-amber-500/10',  icon: <AlertTriangleIcon className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />, label: 'text-amber-300' },
    success: { border: 'border-emerald-500/30',bg: 'bg-emerald-500/10',icon: <CheckCircleIcon className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />,  label: 'text-emerald-300' },
  };
  const s = styles[notice.type] || styles.info;
  return (
    <div className={`rounded-2xl border ${s.border} ${s.bg} overflow-hidden`}>
      {notice.imageUrl && <img src={notice.imageUrl} alt={notice.title} className="w-full h-40 object-cover" />}
      <div className="p-4 sm:p-5 flex gap-3">
        {s.icon}
        <div>
          <p className={`font-black text-sm ${s.label} mb-1`}>{notice.title}</p>
          <p className="text-white/60 text-sm leading-relaxed">{notice.content}</p>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export function EventLandingPage({ eventId, onBack, onRegister }: EventLandingPageProps) {
  const { events, isLoadingEvents } = useAuth();
  const event = events.find((e) => e.id === eventId);
  const [showToast, setShowToast] = useState(false);

  const tc = THEME_COLORS[(event?.landingPageConfig?.themeColor) || 'blue'] ?? THEME_COLORS.blue;

  const handleShare = async () => {
    try { await navigator.clipboard.writeText(window.location.href); } catch { /* noop */ }
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  if (isLoadingEvents) {
    return (
      <div className="min-h-[100dvh] bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <div className="w-14 h-14 bg-white/10 rounded-2xl" />
          <div className="h-4 w-40 bg-white/10 rounded-full" />
          <div className="h-3 w-28 bg-white/5 rounded-full" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-[100dvh] bg-slate-950 flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-2xl font-black text-white mb-4">Event Not Found</h2>
          <button onClick={onBack} className="px-6 py-3 bg-white/10 border border-white/20 text-white rounded-xl font-bold hover:bg-white/20 transition-all">Go Back</button>
        </div>
      </div>
    );
  }

  const cfg = event.landingPageConfig;
  const formattedDate = new Date(event.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const sponsors = cfg.sponsors ?? [];
  const customSections = cfg.customSections?.filter(s => s.enabled) ?? [];

  return (
    <>
      <Toast show={showToast} />

      <div className="relative bg-slate-950 font-sans text-white selection:bg-white/20">

        {/* ── Ambient glows (fixed) ── */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className={`absolute top-[-15%] left-[-10%] w-[65vw] h-[65vw] ${tc.glow} rounded-full blur-[130px] opacity-70`} />
          <div className="absolute bottom-[-20%] right-[-10%] w-[55vw] h-[55vw] bg-slate-700/20 rounded-full blur-[120px]" />
          <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.6) 1px,transparent 1px)', backgroundSize: '60px 60px' }} />
        </div>

        {/* ── HEADER ── */}
        <motion.header
          initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 sm:px-6 lg:px-10 lg:py-4 border-b border-white/5 backdrop-blur-xl bg-slate-950/70"
        >
          <button onClick={onBack} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-semibold text-white/70 hover:text-white active:scale-95 transition-all">
            <ArrowRightIcon className="w-4 h-4 rotate-180" />
            <span className="hidden sm:inline">Back</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shadow-lg logo-animate logo-glow cursor-pointer overflow-hidden backdrop-blur-sm border border-white/10">
              <img src="/pp-removebg-preview.png" alt="TSSIA Logo" className="w-full h-full object-contain p-1" />
            </div>
            <span className="text-sm font-black tracking-widest text-white uppercase hidden sm:block">TSSIA <span className="text-white/50">EVENT HUB</span></span>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={handleShare} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-semibold text-white/70 hover:text-white active:scale-95 transition-all">
              <ShareIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Share</span>
            </button>
            <a href="https://tssia.org/become-a-member" target="_blank" rel="noopener noreferrer"
              className={`px-3 py-2 rounded-xl bg-gradient-to-r ${tc.accent} text-white text-xs font-black uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-lg`}>
              Join TSSIA
            </a>
          </div>
        </motion.header>

        {/* ── HERO ── */}
        <section className="relative h-[100svh] max-h-[720px] sm:max-h-none sm:h-auto sm:min-h-[80vh] flex flex-col overflow-hidden">
          {/* Hero image */}
          {cfg.showImage && event.imageUrl && (
            <div className="absolute inset-0">
              <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover opacity-25" />
              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-950/30 to-slate-950" />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/60 to-transparent" />
            </div>
          )}

          {/* Hero content */}
          <div className="relative z-10 flex flex-col flex-1 justify-end px-4 pb-8 sm:px-6 lg:px-10 lg:pb-14 pt-10">

            {/* Badge */}
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-4 inline-flex">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${tc.badge} text-[10px] sm:text-xs font-black tracking-widest uppercase backdrop-blur-sm`}>
                <span className={`w-1.5 h-1.5 rounded-full ${tc.text.replace('text-', 'bg-')} animate-pulse`} />
                {cfg.showMemberBlock ? 'TSSIA Members Event' : 'Open Event'}
              </span>
            </motion.div>

            {/* Title */}
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
              className="text-4xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.0] tracking-tight mb-3 sm:mb-4 max-w-4xl">
              {cfg.heroTitle || event.title}
            </motion.h1>

            {/* Subtitle */}
            {cfg.heroSubtitle && (
              <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="text-sm sm:text-lg text-white/55 font-medium max-w-2xl mb-5 sm:mb-6 leading-relaxed">
                {cfg.heroSubtitle}
              </motion.p>
            )}

            {/* Meta chips */}
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}
              className="flex flex-wrap items-center gap-2 sm:gap-4 mb-6 sm:mb-8">
              {cfg.showSchedule && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs font-semibold">
                  <CalendarIcon className={`w-3.5 h-3.5 ${tc.text} shrink-0`} />
                  <span>{formattedDate}</span>
                </div>
              )}
              {event.startTime && cfg.showSchedule && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs font-semibold">
                  <ClockIcon className={`w-3.5 h-3.5 ${tc.text} shrink-0`} />
                  <span>{event.startTime}{event.endTime ? ` – ${event.endTime}` : ''}</span>
                </div>
              )}
              {cfg.showVenue && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs font-semibold">
                  <MapPinIcon className={`w-3.5 h-3.5 ${tc.text} shrink-0`} />
                  <span className="line-clamp-1 max-w-[200px] sm:max-w-xs">{event.address}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs font-semibold">
                <UsersIcon className={`w-3.5 h-3.5 ${tc.text} shrink-0`} />
                <span>{event.participantCount} Registered</span>
              </div>
            </motion.div>

            {/* CTA + Countdown */}
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-8">
              <button onClick={onRegister}
                className={`group flex items-center gap-3 px-7 py-3.5 sm:px-8 sm:py-4 rounded-2xl bg-gradient-to-r ${tc.accent} text-white font-black text-sm sm:text-base shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all`}>
                Register Now
                <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              {cfg.showCountdown && (
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] uppercase tracking-widest text-white/30 font-bold">Event starts in</span>
                  <Countdown targetDate={event.date} targetTime={event.startTime} />
                </div>
              )}
            </motion.div>
          </div>

          {/* Removed Scroll hint */}
        </section>

        {/* ── CONTENT SECTIONS (mobile: scrollable below fold; desktop: inline) ── */}
        <div className="relative z-10 px-4 sm:px-6 lg:px-10 pb-10 space-y-6 mt-6 sm:mt-8">

          {/* Info cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Date card */}
            {cfg.showSchedule && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                className={`bg-white/[0.04] border ${tc.border} hover:bg-white/[0.07] rounded-2xl p-5 transition-all group`}>
                <div className={`w-9 h-9 rounded-xl ${tc.bg} border ${tc.border} flex items-center justify-center mb-3`}>
                  <CalendarIcon className={`w-4 h-4 ${tc.text}`} />
                </div>
                <p className="text-[10px] uppercase tracking-widest text-white/35 font-bold mb-1">Date & Time</p>
                <p className="text-white font-bold text-sm leading-relaxed">{formattedDate}</p>
                {event.startTime && <p className="text-white/45 text-xs mt-0.5">{event.startTime}{event.endTime ? ` – ${event.endTime}` : ''}</p>}
              </motion.div>
            )}

            {/* Venue card */}
            {cfg.showVenue && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                className="bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] rounded-2xl p-5 transition-all">
                <div className={`w-9 h-9 rounded-xl ${tc.bg} border ${tc.border} flex items-center justify-center mb-3`}>
                  <MapPinIcon className={`w-4 h-4 ${tc.text}`} />
                </div>
                <p className="text-[10px] uppercase tracking-widest text-white/35 font-bold mb-1">Venue</p>
                <p className="text-white font-bold text-sm leading-relaxed">{event.address}</p>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`} target="_blank" rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 mt-2 text-[10px] ${tc.text} hover:opacity-70 font-bold uppercase tracking-wider transition-opacity`}>
                  View on Map <ArrowRightIcon className="w-3 h-3" />
                </a>
              </motion.div>
            )}

            {/* About snippet card */}
            {(cfg.aboutEvent || event.description) && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
                className="bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] rounded-2xl p-5 transition-all sm:col-span-2 lg:col-span-1">
                <div className={`w-9 h-9 rounded-xl ${tc.bg} border ${tc.border} flex items-center justify-center mb-3`}>
                  <UsersIcon className={`w-4 h-4 ${tc.text}`} />
                </div>
                <p className="text-[10px] uppercase tracking-widest text-white/35 font-bold mb-1">About</p>
                <p className="text-white/60 text-sm leading-relaxed line-clamp-4">{cfg.aboutEvent || event.description}</p>
              </motion.div>
            )}
          </div>

          {/* Full description */}
          {(cfg.aboutEvent || event.description) && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className={`rounded-2xl border ${tc.border} ${tc.bg} p-5 sm:p-8`}>
              <h2 className={`text-xs uppercase tracking-widest ${tc.text} font-black mb-3`}>About This Event</h2>
              <p className="text-white/65 text-sm sm:text-base leading-relaxed whitespace-pre-wrap">{cfg.aboutEvent || event.description}</p>
            </motion.div>
          )}

          {/* Notice block */}
          {cfg.noticeBlock?.enabled && cfg.noticeBlock.content && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.52 }}>
              <NoticeBlock notice={cfg.noticeBlock} />
            </motion.div>
          )}

          {/* Custom sections */}
          {customSections.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {customSections.map((sec, i) => (
                <motion.div key={sec.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.54 + i * 0.04 }}
                  className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 transition-all flex flex-col">
                  {sec.imageUrl && (
                    <div className="h-48 w-full">
                      <img src={sec.imageUrl} alt={sec.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="text-white font-black text-lg mb-3 uppercase tracking-tight">{sec.title}</h3>
                    <p className="text-white/50 text-sm leading-relaxed whitespace-pre-wrap">{sec.content}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Sponsors */}
          {sponsors.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              <p className="text-[10px] uppercase tracking-widest text-white/25 font-bold text-center mb-4">Our Sponsors</p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                {sponsors.map((s, i) => (
                  <div key={i} className="px-5 py-3 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3 hover:bg-white/10 transition-all">
                    {s.logoUrl && <img src={s.logoUrl} alt={s.name} className="h-7 w-auto object-contain opacity-75" />}
                    <span className="text-white/55 font-bold text-sm">{s.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Bottom CTA — single, stays for both mobile and desktop */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
            className={`rounded-2xl bg-gradient-to-r ${tc.accent} p-0.5 shadow-2xl hidden sm:block`}>
            <div className="bg-slate-950/80 rounded-[14px] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5">
              <div>
                <p className="text-white font-black text-lg sm:text-xl">Ready to join?</p>
                <p className="text-white/50 text-sm mt-0.5">{event.participantCount} people have already registered.</p>
              </div>
              <button onClick={onRegister}
                className={`shrink-0 flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r ${tc.accent} text-white font-black text-sm shadow-lg hover:-translate-y-0.5 active:scale-[0.97] transition-all w-full sm:w-auto justify-center`}>
                Register Now <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

        </div>

        {/* Bottom padding for mobile */}
        <div className="h-6" />
      </div>
    </>
  );
}