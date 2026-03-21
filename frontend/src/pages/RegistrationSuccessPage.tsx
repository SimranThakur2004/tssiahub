import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeftIcon,
  AlertTriangleIcon,
  InfoIcon,
  ClockIcon,
  MapPinIcon,
  StarIcon,
  ShieldIcon,
  CalendarIcon,
  PhoneIcon,
  MailIcon,
  BellIcon,
  HeartIcon,
  ZapIcon,
  BookOpenIcon,
  GlobeIcon,
  QuoteIcon,
  CheckCircleIcon,
  LoaderIcon } from
'lucide-react';
import { useAuth, SuccessPageNote } from '../context/AuthContext';

interface RegistrationSuccessPageProps {
  onHome: () => void;
  eventId?: string;
}

const ICON_MAP: Record<string, React.ElementType> = {
  AlertTriangle: AlertTriangleIcon,
  Info: InfoIcon,
  Clock: ClockIcon,
  MapPin: MapPinIcon,
  Star: StarIcon,
  Shield: ShieldIcon,
  Calendar: CalendarIcon,
  Phone: PhoneIcon,
  Mail: MailIcon,
  Bell: BellIcon,
  Heart: HeartIcon,
  Zap: ZapIcon,
  BookOpen: BookOpenIcon,
  Globe: GlobeIcon,
  CheckCircle: CheckCircleIcon
};

// Animated ring/pulse for the "in process" icon
function ProcessingRings() {
  return (
    <div className="relative w-20 h-20 flex items-center justify-center">
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border-2 border-blue-400/40"
          style={{ width: 20 + i * 22, height: 20 + i * 22 }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.15, 0.5] }}
          transition={{ duration: 2, delay: i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      <motion.div
        className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center shadow-xl shadow-blue-600/25 z-10"
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      >
        <LoaderIcon className="w-9 h-9 text-white" />
      </motion.div>
    </div>
  );
}

// Confetti particle
function ConfettiParticle({ index }: { index: number }) {
  const colors = ['#0094c6', '#3B82F6', '#C4B5FD', '#34D399', '#FBBF24', '#F472B6', '#60A5FA', '#818CF8', '#FB923C', '#2DD4BF'];
  const color = colors[index % colors.length];
  const angle = (index / 15) * 360;
  const rad = angle * Math.PI / 180;
  const dist = 80 + Math.random() * 120;
  const size = 4 + Math.random() * 6;
  return (
    <motion.div
      initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      animate={{ opacity: [1, 1, 0], x: Math.cos(rad) * dist, y: Math.sin(rad) * dist - 40, scale: [0, 1.2, 0.6], rotate: Math.random() * 360 }}
      transition={{ duration: 1.2 + Math.random() * 0.6, delay: 0.4 + Math.random() * 0.3, ease: 'easeOut' }}
      className="absolute pointer-events-none"
      style={{ width: size, height: index % 3 !== 0 ? size : size * 1.6, backgroundColor: color, borderRadius: index % 3 !== 0 ? '50%' : '2px', top: '50%', left: '50%', marginLeft: -size / 2, marginTop: -size / 2 }}
    />
  );
}

// ReadMore text
function ReadMoreText({ text, maxLength = 150, className = '' }: { text: string; maxLength?: number; className?: string }) {
  const [expanded, setExpanded] = useState(false);
  if (!text) return null;
  const needsTruncation = text.length > maxLength;
  return (
    <div className={className}>
      <p className="break-words whitespace-pre-wrap">{expanded || !needsTruncation ? text : `${text.slice(0, maxLength)}...`}</p>
      {needsTruncation && (
        <button onClick={() => setExpanded(!expanded)} className="text-blue-600 hover:text-blue-700 text-sm font-bold mt-1 transition-colors">
          {expanded ? 'Show Less' : 'Read More'}
        </button>
      )}
    </div>
  );
}

export function RegistrationSuccessPage({ onHome, eventId }: RegistrationSuccessPageProps) {
  const { events } = useAuth();
  const event = eventId ? events.find((e) => e.id === eventId) : undefined;
  const config = event?.successPageConfig;
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 1400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-white font-sans text-[#1A1A1A] selection:bg-blue-600/10">
      {/* Background Decor */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_20%,#3B82F605_0%,transparent_50%)] blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_80%,#60A5FA05_0%,transparent_50%)] blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.01)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      {event?.imageUrl && (
        <div className="fixed inset-0 z-0">
          <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover opacity-5 blur-sm" />
          <div className="absolute inset-0 bg-white/60" />
        </div>
      )}

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 py-16 sm:py-20">

        {/* ── Header: Registration in Process ── */}
        <div className="relative flex flex-col items-center mb-12 sm:mb-16 text-center">
          {/* confetti */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {Array.from({ length: 20 }).map((_, i) => <ConfettiParticle key={i} index={i} />)}
          </div>

          {/* Pulsing processing icon */}
          <div className="mb-8">
            <ProcessingRings />
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-3xl sm:text-4xl md:text-6xl font-black uppercase tracking-tight mb-3 sm:mb-4 leading-tight"
          >
            Registration{' '}
            <span className="text-blue-600">in Process</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.4em] text-center max-w-xs sm:max-w-none"
          >
            Your information has been received — we'll confirm shortly
          </motion.p>

          {/* Processing Steps */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="mt-6 flex flex-col sm:flex-row items-center gap-3 sm:gap-6"
          >
            {[
              { label: 'Submitted', done: true },
              { label: 'Under Review', done: false, active: true },
              { label: 'Confirmed', done: false },
            ].map((step, i) => (
              <div key={step.label} className="flex items-center gap-3">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${
                  step.done ? 'bg-emerald-50 border-emerald-200 text-emerald-600' :
                  step.active ? 'bg-blue-50 border-blue-200 text-blue-600 animate-pulse' :
                  'bg-gray-50 border-gray-200 text-gray-400'
                }`}>
                  {step.done ? <CheckCircleIcon className="w-3 h-3" /> : step.active ? <LoaderIcon className="w-3 h-3 animate-spin" /> : <div className="w-3 h-3 rounded-full border-2 border-gray-300" />}
                  {step.label}
                </div>
                {i < 2 && <div className="hidden sm:block w-8 h-0.5 bg-gray-200" />}
              </div>
            ))}
          </motion.div>
        </div>

        {/* ── Main Bento Grid ── */}
        <AnimatePresence>
          {showContent && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-[1000px] grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 md:gap-8"
            >
              {/* Event Info (Large Bento) */}
              <div className="lg:col-span-8 bg-white border border-gray-100 shadow-sm rounded-2xl p-6 sm:p-10 md:p-12 relative overflow-hidden">
                <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-50 rounded-full -mr-32 -mb-32 blur-3xl" />
                {event ? (
                  <>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-100 text-blue-600 text-[9px] font-bold tracking-widest uppercase mb-6 sm:mb-8 rounded-full">
                      <ShieldIcon className="w-3.5 h-3.5" />
                      Official Event Access
                    </div>
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight mb-6 sm:mb-10 leading-none text-[#1A1A1A]">{event.title}</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-10">
                      <div className="flex items-start gap-4 sm:gap-5">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 shrink-0">
                          <CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1">Event Date</p>
                          <p className="text-base sm:text-lg font-black uppercase tracking-tight text-[#1A1A1A]">{new Date(event.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 sm:gap-5">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 shrink-0">
                          <MapPinIcon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1">Location</p>
                          <p className="text-base sm:text-lg font-black uppercase leading-tight tracking-tight text-[#1A1A1A]">{event.address.split(',')[0]}</p>
                        </div>
                      </div>
                    </div>
                    {event.description && <ReadMoreText text={event.description} maxLength={200} className="text-gray-500 font-medium text-sm leading-relaxed" />}
                  </>
                ) : (
                  /* No event — generic confirmation card */
                  <div className="flex flex-col items-start gap-4">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-100 text-blue-600 text-[9px] font-bold tracking-widest uppercase rounded-full">
                      <CheckCircleIcon className="w-3.5 h-3.5" /> Submission Received
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1A1A1A]">We've Got Your Details</h2>
                    <p className="text-sm text-gray-500 font-medium leading-relaxed">Your registration has been received and is currently under review. You will be contacted shortly with your confirmation details.</p>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-4 flex flex-row lg:flex-col gap-4 sm:gap-5 md:gap-6">
                {/* Admin Quote */}
                {config?.adminQuote && (
                  <div className="flex-1 bg-white border border-gray-100 p-6 sm:p-8 md:p-10 rounded-2xl relative overflow-hidden shadow-sm">
                    <QuoteIcon className="absolute top-4 right-4 sm:top-6 sm:right-6 w-8 sm:w-10 h-8 sm:h-10 text-blue-500/10" />
                    <p className="text-blue-600 text-sm sm:text-lg font-bold leading-tight mb-4 sm:mb-6">"{config.adminQuote}"</p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">— Event Coordinator</p>
                  </div>
                )}

                {/* Return Home */}
                <button
                  onClick={onHome}
                  className="flex-1 lg:flex-none bg-blue-600 p-6 sm:p-8 md:p-10 rounded-2xl flex flex-col items-center justify-center group hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-blue-600/20"
                >
                  <ArrowLeftIcon className="w-8 sm:w-10 h-8 sm:h-10 text-white mb-3 sm:mb-4 group-hover:-translate-x-2 transition-transform" />
                  <span className="text-white font-bold uppercase tracking-widest text-[10px] sm:text-xs">Back to Events</span>
                </button>
              </div>

              {/* Notes / Brief (Full Width) */}
              {config && (config.eventBrief || config.customNotes.length > 0) && (
                <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 md:gap-8">
                  {config.eventBrief && (
                    <div className="bg-gray-50 border border-gray-100 p-8 sm:p-10 md:p-12 rounded-[3rem] space-y-4 sm:space-y-6">
                      <h3 className="text-[9px] font-bold uppercase tracking-widest text-gray-400 flex items-center gap-3">
                        <BookOpenIcon className="w-4 h-4" /> Important Brief
                      </h3>
                      <ReadMoreText text={config.eventBrief} maxLength={300} className="text-gray-600 font-medium leading-relaxed text-sm" />
                    </div>
                  )}
                  {config.customNotes.length > 0 && (
                    <div className="space-y-3 sm:space-y-4">
                      {config.customNotes.map((note, idx) => {
                        const styles = getNoteStyles(note.type);
                        return (
                          <motion.div
                            key={note.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.8 + idx * 0.1 }}
                            className={`p-6 sm:p-8 rounded-3xl border ${styles.border} ${styles.bg}`}
                          >
                            <div className="flex gap-4 sm:gap-5">
                              <NoteIcon iconName={note.icon} className={`w-5 h-5 ${styles.iconColor} shrink-0 mt-0.5`} />
                              <div>
                                <h4 className={`text-xs font-black uppercase tracking-widest ${styles.titleColor} mb-2`}>{note.title}</h4>
                                <p className="text-xs font-medium leading-relaxed text-gray-500">{note.content}</p>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <footer className="relative z-10 py-12 sm:py-16 text-center text-[9px] font-bold text-gray-300 uppercase tracking-widest">
        Powered by TSSIA Digital Infrastructure © 2026
      </footer>
    </div>
  );
}

function getNoteStyles(type: SuccessPageNote['type']) {
  switch (type) {
    case 'warning': return { bg: 'bg-amber-500/5', border: 'border-amber-500/20', iconColor: 'text-amber-400', titleColor: 'text-amber-400' };
    case 'success': return { bg: 'bg-emerald-500/5', border: 'border-emerald-500/20', iconColor: 'text-emerald-400', titleColor: 'text-emerald-400' };
    default: return { bg: 'bg-blue-500/5', border: 'border-blue-500/20', iconColor: 'text-blue-400', titleColor: 'text-blue-400' };
  }
}

function NoteIcon({ iconName, className }: { iconName: string; className?: string }) {
  const IconComponent = ICON_MAP[iconName] || InfoIcon;
  return <IconComponent className={className} />;
}
