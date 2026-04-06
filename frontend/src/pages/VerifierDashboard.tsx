/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-empty */
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanIcon, LogOutIcon, CheckCircleIcon, XCircleIcon, XIcon, UserIcon, CalendarIcon, MapPinIcon, ShieldIcon, UsersIcon, ActivityIcon, AlertTriangleIcon, ArrowRightIcon, MenuIcon } from 'lucide-react';

import { useAuth, Participant, Event } from '../context/AuthContext';
import { QRScanner } from '../components/QRScanner';

function playSuccessSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.frequency.value = 1000;
    osc.type = 'sine';
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(1.0, ctx.currentTime + 0.01);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.25);
  } catch (e) { }
}

function playErrorSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.frequency.value = 200;
    osc.type = 'sawtooth';
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.01);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.35);
  } catch (e) { }
}

function playDuplicateSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.frequency.value = 440;
    osc.type = 'square';
    gainNode.gain.setValueAtTime(0.4, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.55);
  } catch (e) { }
}

interface VerifierDashboardProps {
  onLogout: () => void;
}
export function VerifierDashboard({
  onLogout
}: VerifierDashboardProps) {
  const {
    user,
    logout,
    getParticipantByQR,
    updateParticipantStatus,
    events,
    participants,
    addScanLog,
    scanLogs,
    isLoadingEvents
  } = useAuth();
  if (isLoadingEvents) {
    return (
      <div className="min-h-screen bg-[#F8F9FC] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-bento animate-pulse logo-glow">
            <img src="/pp-removebg-preview.png" alt="Logo" className="w-10 h-10 object-contain" />
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="h-1 w-32 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-blue-600"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Verifier Protocol Initializing</p>
          </div>
        </div>
      </div>
    );
  }

  const assignedEventId = user?.assignedEventId || '1';
  const assignedEvent = events.find((e) => e.id === assignedEventId);
  const [manualCode, setManualCode] = useState('');
  const [isProcessingManual, setIsProcessingManual] = useState(false);
  const [, setScannedParticipant] = useState<Participant | null>(null);
  const [scanHistory, setScanHistory] = useState<Array<{
    participant: Participant;
    timestamp: Date;
    status: string;
  }>>([]);
  // Fix: Improved selection mode logic - always show selection if multiple events exist
  const hasMultipleEvents = (user?.assignedEventIds && user.assignedEventIds.length > 1);
  console.log('Multiple events:', hasMultipleEvents);
  const [isSelectionMode, setIsSelectionMode] = useState(true);
  const [selectedEventIds, setSelectedEventIds] = useState<string[]>(
    user?.assignedEventId ? [user.assignedEventId] : (user?.assignedEventIds || [])
  );

  // Auto-select if only one event is assigned
  useEffect(() => {
    // Keep it in selection mode initially as requested
    setIsSelectionMode(true);
  }, [user]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showStats, setShowStats] = useState(false);
  // Verification Result State
  const [verificationResult, setVerificationResult] = useState<{
    type: 'success' | 'duplicate' | 'invalid' | null;
    participant?: Participant;
  }>({ type: null });
  const [showScanner, setShowScanner] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const eventScanLogs = scanLogs.filter(log => selectedEventIds.includes(log.eventId));
  // Stats
  const totalEventParticipants = participants.filter((p) => selectedEventIds.includes(p.eventId)).length;
  const approvedCount = participants.filter((p) => selectedEventIds.includes(p.eventId) && p.approvalStatus === 'approved').length;
  const verifiedCount = participants.filter((p) => selectedEventIds.includes(p.eventId) && p.status === 'verified').length;
  const myScansCount = eventScanLogs.length;

  // Derive stats from eventScanLogs + scanHistory
  const duplicateCount = scanHistory.filter(s => s.status === 'duplicate').length;
  const invalidCount = scanHistory.filter(s => s.status === 'invalid').length;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    // Request audio context permission on first click/interaction if needed
    const unlockAudio = () => {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        ctx.resume();
      }
      window.removeEventListener('click', unlockAudio);
    };
    window.addEventListener('click', unlockAudio);
    return () => {
      clearInterval(timer);
      window.removeEventListener('click', unlockAudio);
    };
  }, []);

  const isEventActive = (ev: Event) => {
    const now = new Date();
    const start = new Date(ev.date);
    if (ev.startTime) {
      const [h, m] = ev.startTime.split(':');
      start.setHours(parseInt(h), parseInt(m), 0, 0);
    } else {
      start.setHours(0, 0, 0, 0);
    }

    const end = ev.endDate ? new Date(ev.endDate) : new Date(ev.date);
    if (ev.endTime) {
      const [h, m] = ev.endTime.split(':');
      end.setHours(parseInt(h), parseInt(m), 59, 999);
    } else {
      end.setHours(23, 59, 59, 999);
    }

    return now >= start && now <= end;
  };

  const handleEventSelect = (eventId: string) => {
    setSelectedEventIds([eventId]);
    const event = events.find(e => e.id === eventId);
    if (event && isEventActive(event)) {
      setIsSelectionMode(false);
      setShowScanner(true);
    } else {
      alert("Selected event is not currently active. Check the event date and time.");
    }
  };

  const handleToggleScanner = () => {
    if (!showScanner) {
      // Check if any selected event is active
      const activeEvents = events.filter(e => selectedEventIds.includes(e.id) && isEventActive(e));
      if (activeEvents.length === 0) {
        alert("Verification scanner can only be activated when the event is active (check date and time).");
        return;
      }
    }
    setShowScanner(!showScanner);
  };



  const handleLogout = () => {
    logout();
    onLogout();
  };
  if (!assignedEvent && !isSelectionMode) {
    return <div className="min-h-screen bg-[#F8F9FC] flex flex-col items-center justify-center text-gray-900 p-10 text-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-50" />
      <div className="relative z-10 w-24 h-24 bg-red-500/10 border border-red-500/20 rounded-3xl flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(239,68,68,0.1)]">
        <XCircleIcon className="w-12 h-12 text-red-500" />
      </div>
      <h2 className="relative z-10 text-4xl font-black uppercase tracking-tighter mb-4">Event Not Found</h2>
      <p className="relative z-10 text-gray-600 max-w-sm font-black text-[11px] uppercase tracking-[0.4em] leading-relaxed">
        No event is currently assigned to your account identifier. Terminal access restricted.
      </p>
      <button onClick={handleLogout} className="relative z-10 mt-12 px-10 py-5 bg-white text-black font-black uppercase tracking-widest text-[11px] rounded-2xl hover:scale-[1.05] active:scale-[0.95] transition-all">
        Logout
      </button>
    </div>;
  }

  // Determine verifier schedule for this event
  const handleScan = (qrCode: string) => {
    const participant = getParticipantByQR(qrCode);
    setManualCode('');

    // Check if participant exists and belongs to selected events
    if (!participant || !selectedEventIds.includes(participant.eventId) || participant.approvalStatus !== 'approved') {
      setScannedParticipant(null);
      setVerificationResult({ type: 'invalid' });
      playErrorSound();
      return;
    }

    setScannedParticipant(participant);

    if (participant.status === 'verified') {
      setVerificationResult({ type: 'duplicate', participant });
      playDuplicateSound();
    } else {
      setVerificationResult({ type: 'success', participant });
      playSuccessSound();

      // Auto-verify immediately
      updateParticipantStatus(participant.id, 'verified');
      addScanLog({
        eventId: participant.eventId,
        verifierId: user?.id || '',
        verifierEmail: user?.email || '',
        participantId: participant.id,
        participantName: participant.name
      });

      const updatedParticipant: Participant = {
        ...participant,
        status: 'verified' as const,
        verifiedAt: new Date().toISOString()
      };

      setScanHistory((prev) => [{
        participant: updatedParticipant,
        timestamp: new Date(),
        status: 'verified'
      }, ...prev.slice(0, 49)]);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim() || isProcessingManual) return;

    setIsProcessingManual(true);
    // Simulate a small delay for "effective" feel
    setTimeout(() => {
      handleScan(manualCode.trim().toUpperCase());
      setIsProcessingManual(false);
    }, 600);
  };
  return (
    <div className="h-[100dvh] bg-gray-50 font-sans text-gray-900 selection:bg-blue-500/20 overflow-hidden flex flex-col relative">
      {/* ===== VERIFICATION RESULT MODAL ===== */}
      <AnimatePresence>
        {verificationResult.type && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 40 }}
              className="bg-white border border-slate-200 rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] w-full max-w-lg overflow-hidden flex flex-col relative"
            >
              <div className={`absolute top-0 left-0 right-0 h-2 ${verificationResult.type === 'success' ? 'bg-emerald-500' :
                  verificationResult.type === 'duplicate' ? 'bg-amber-500' : 'bg-red-500'
                }`} />

              <div className={`p-8 text-center ${verificationResult.type === 'success' ? 'bg-green-50/50' :
                  verificationResult.type === 'duplicate' ? 'bg-amber-50/50' : 'bg-red-50/50'
                }`}>
                <motion.div
                  animate={{ scale: [0.8, 1.1, 1] }}
                  className="w-20 h-20 rounded-2xl bg-white border border-gray-100 flex items-center justify-center mx-auto mb-6 shadow-sm"
                >
                  {verificationResult.type === 'success' && <CheckCircleIcon className="w-10 h-10 text-green-500" />}
                  {verificationResult.type === 'duplicate' && <AlertTriangleIcon className="w-10 h-10 text-amber-500" />}
                  {verificationResult.type === 'invalid' && <XCircleIcon className="w-10 h-10 text-red-500" />}
                </motion.div>

                <h2 className={`text-2xl font-bold uppercase tracking-tight ${verificationResult.type === 'success' ? 'text-green-700' :
                    verificationResult.type === 'duplicate' ? 'text-amber-700' : 'text-red-700'
                  }`}>
                  {verificationResult.type === 'success' ? 'Valid Ticket' :
                    verificationResult.type === 'duplicate' ? 'Already Scanned' : 'Invalid Ticket'}
                </h2>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-widest mt-2">{verificationResult.type === 'success' ? 'Successfully Verified' : 'Action Required'}</p>
              </div>

              {verificationResult.participant && (
                <div className="p-10 pt-0 space-y-8">
                  <div className="text-center group">
                    <p className="text-3xl font-black text-slate-900 mb-3">{verificationResult.participant.name}</p>
                    <div className="inline-flex items-center gap-3 px-4 py-2 bg-slate-50 border border-slate-100 rounded-2xl">
                      <ShieldIcon className="w-4 h-4 text-indigo-600" />
                      <span className="text-xs font-black text-indigo-900/60 uppercase tracking-[0.2em]">{verificationResult.participant.qrCode}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">Organization</span>
                      <p className="text-sm font-semibold text-gray-800 line-clamp-2">{verificationResult.participant.organization || '-'}</p>
                    </div>
                    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">Designation</span>
                      <p className="text-sm font-semibold text-gray-800 line-clamp-2">{verificationResult.participant.designation || '-'}</p>
                    </div>
                  </div>

                  <div className="bg-gray-900 rounded-2xl p-6 text-white relative overflow-hidden">
                    <div className="flex justify-between items-center relative z-10">
                      <div>
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">Status</span>
                        <span className="text-lg font-bold uppercase tracking-tight">{verificationResult.participant.approvalStatus}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">Session</span>
                        <span className="text-lg font-bold uppercase tracking-tight text-green-400">Active</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-8 pt-0">
                <button
                  onClick={() => setVerificationResult({ type: null })}
                  className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest text-sm shadow-lg transition-all active:scale-95 flex items-center justify-center gap-3 ${verificationResult.type === 'success' ? 'bg-green-600 hover:bg-green-700 text-white shadow-green-600/20' :
                      verificationResult.type === 'duplicate' ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20' : 'bg-red-600 hover:bg-red-700 text-white shadow-red-600/20'
                    }`}
                >
                  <ScanIcon className="w-5 h-5" /> CONTINUE SCANNING
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 flex-1 flex flex-col w-full h-full">
        {/* Bento Header */}
        <header className="shrink-0 bg-white border-b border-gray-200 relative z-50 w-full">
          <div className="w-full flex items-center justify-between px-4 md:px-10 py-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                <ShieldIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-gray-900">
                  Scanner Dashboard
                </h1>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  <span className="text-xs font-semibold text-gray-500">System Online</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 md:gap-6">
              <div className="hidden lg:flex flex-col items-end">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-0.5">
                  {isSelectionMode ? 'Events' : 'Scanner Phase'}
                </span>
                <span className="text-sm font-bold text-gray-900 tabular-nums">{currentTime.toLocaleTimeString([], { hour12: true })}</span>
              </div>
              {!isSelectionMode && (
                <button
                  onClick={() => setIsSelectionMode(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-all font-semibold text-sm"
                >
                  <ArrowRightIcon className="w-4 h-4 rotate-180" /> 
                  <span className="hidden sm:inline">Switch Event</span>
                </button>
              )}
              {!isSelectionMode && (
                <button
                  onClick={() => setShowMobileMenu(!showMobileMenu)}
                  className="xl:hidden flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                >
                  <MenuIcon className="w-5 h-5" />
                </button>
              )}
              <button
                onClick={handleLogout}
                className="group flex items-center gap-2 px-4 py-2 bg-white hover:bg-red-50 border border-gray-200 rounded-lg transition-all shadow-sm active:scale-95"
              >
                <LogOutIcon className="w-4 h-4 text-gray-500 group-hover:text-red-600 transition-colors" />
                <span className="text-sm font-semibold text-gray-600 group-hover:text-red-600 hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full px-2 md:px-6 lg:px-10 flex flex-col relative py-2 md:py-4 overflow-y-auto lg:overflow-hidden no-scrollbar">
          <div className="w-full min-h-full lg:h-full flex flex-col lg:overflow-hidden">

            {isSelectionMode ? (
              <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 relative overflow-y-auto no-scrollbar">
                <div className="relative text-center mb-12 shrink-0">
                  <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
                    Scanner Interface
                  </h2>
                  <p className="text-gray-500 font-medium text-sm md:text-base max-w-lg mx-auto">
                    Choose an event below to start scanning attendee tickets.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full pt-2">
                  {[...events.filter(e => !e.isDeleted)].sort((a, b) => {
                    const timeA = new Date(`${a.date}T${a.startTime || '00:00'}`).getTime();
                    const timeB = new Date(`${b.date}T${b.startTime || '00:00'}`).getTime();
                    return timeA - timeB;
                  }).map((event, idx) => {
                    const isSelected = selectedEventIds.includes(event.id);
                    return (
                      <motion.button
                        key={event.id}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => handleEventSelect(event.id)}
                        className={`group relative flex flex-col items-start p-10 rounded-[3rem] border-2 transition-all duration-500 text-left overflow-hidden h-full ${isSelected
                            ? 'bg-slate-900 border-indigo-500 shadow-[0_20px_50px_rgba(31,41,55,0.3)]'
                            : 'bg-white border-slate-100 hover:border-indigo-200 shadow-xl hover:shadow-2xl'
                          }`}
                      >
                        <div className="relative z-10 w-full flex flex-col h-full">
                          <div className="flex justify-between items-start mb-8">
                            <div className={`w-16 h-16 rounded-[2rem] flex items-center justify-center shadow-lg transition-all duration-500 group-hover:scale-110 ${isSelected ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600'
                              }`}>
                              <CalendarIcon className="w-8 h-8" />
                            </div>
                            <div className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full border-2 transition-colors duration-500 ${isSelected ? 'border-emerald-500 text-emerald-400' : 'border-slate-100 text-slate-400 group-hover:border-indigo-100'
                              }`}>
                              {isSelected ? 'Ready' : 'Link Available'}
                            </div>
                          </div>

                          <h3 className={`text-2xl font-black uppercase tracking-tight mb-4 leading-tight group-hover:translate-x-1 transition-transform duration-500 ${isSelected ? 'text-white' : 'text-slate-900 group-hover:text-indigo-600'
                            }`}>
                            {event.title}
                          </h3>

                          <div className={`mt-auto space-y-4 pt-6 border-t ${isSelected ? 'border-white/10' : 'border-slate-50'}`}>
                            <div className="flex items-center gap-3">
                              <MapPinIcon className={`w-4 h-4 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
                              <span className={`text-[11px] font-bold uppercase tracking-widest ${isSelected ? 'text-slate-400' : 'text-slate-500'}`}>
                                {event.address}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <UsersIcon className={`w-4 h-4 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
                              <span className={`text-[11px] font-bold uppercase tracking-widest ${isSelected ? 'text-slate-400' : 'text-slate-500'}`}>
                                {participants.filter(p => p.eventId === event.id).length} Active Units
                              </span>
                            </div>
                          </div>
                        </div>

                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="absolute -right-12 -bottom-12 w-48 h-48 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none"
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>


              </div>
            ) : (
              /* Professional Command Center Dashboard */
              <div className="flex-1 w-full flex flex-col md:flex-row gap-[clamp(1rem,2vw,1.5rem)] relative lg:min-h-0 py-[clamp(1rem,3vw,2rem)]">

                {/* Left Area: Live Scanner Hub */}
                <div className="flex-1 flex flex-col gap-[clamp(1rem,2vw,1.5rem)] h-full lg:overflow-hidden">
                  
                  {/* Scanner Frame */}
                  <div className="w-full flex-1 bg-white border border-gray-200 rounded-[clamp(1.5rem,3vw,2.5rem)] shadow-lg relative overflow-hidden flex flex-col min-h-[clamp(300px,60vh,800px)]">
                    {showScanner ? (
                      <div className="flex-1 w-full h-full relative">
                        <QRScanner
                          inline
                          onScan={handleScan}
                          onClose={() => setShowScanner(false)}
                        />
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center p-[clamp(2rem,5vw,4rem)] text-center bg-gray-50/50">
                        <div className="w-[clamp(5rem,10vw,8rem)] h-[clamp(5rem,10vw,8rem)] bg-blue-100 rounded-full flex items-center justify-center mb-8 relative shadow-inner">
                          <div className="absolute inset-0 bg-blue-500/10 rounded-full animate-ping opacity-25" />
                          <ScanIcon className="w-[clamp(2.5rem,5vw,4rem)] h-[clamp(2.5rem,5vw,4rem)] text-blue-600 relative z-10" />
                        </div>
                        <h3 className="text-[clamp(1.5rem,3vw,2rem)] font-bold text-gray-900 mb-3 tracking-tight">Scanner Offline</h3>
                        <p className="text-gray-500 font-medium text-[clamp(0.875rem,1.5vw,1rem)] mb-10 max-w-sm">Ready to scan tickets. Click below to activate the camera.</p>
                        <button
                          onClick={handleToggleScanner}
                          className="px-[clamp(2rem,4vw,3rem)] py-[clamp(1rem,2vw,1.5rem)] bg-gray-900 text-white rounded-2xl font-bold uppercase tracking-wider text-[clamp(0.75rem,1.5vw,0.875rem)] shadow-lg hover:bg-blue-600 active:scale-95 transition-all"
                        >
                          Start Camera
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Manual Patch Form */}
                  <div className="bg-gray-900 border border-gray-800 rounded-[clamp(1.5rem,3vw,2.5rem)] p-[clamp(1.5rem,3vw,2.5rem)] shadow-lg w-full shrink-0 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />
                    <div className="relative z-10 flex flex-col sm:flex-row items-center gap-[clamp(1rem,3vw,2rem)]">
                      <div className="shrink-0 flex items-center gap-4 w-full sm:w-auto">
                        <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/10">
                          <ShieldIcon className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold text-blue-400 uppercase tracking-widest mb-0.5">Manual Entry</p>
                          <p className="text-white font-bold text-base tracking-tight">Verify ID</p>
                        </div>
                      </div>
                      <form onSubmit={handleManualSubmit} className="flex-1 w-full flex items-center gap-3">
                        <input
                          type="text"
                          value={manualCode}
                          onChange={(e) => setManualCode(e.target.value)}
                          placeholder="Enter Ticket ID..."
                          className="flex-1 w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 text-sm font-semibold text-white focus:bg-white/10 focus:border-blue-500 outline-none transition-all placeholder:text-white/30 tracking-wider"
                        />
                        <button
                          type="submit"
                          disabled={!manualCode.trim() || isProcessingManual}
                          className="w-14 h-14 bg-blue-600 text-white rounded-xl flex items-center justify-center hover:bg-blue-500 transition-all disabled:opacity-30 shadow-lg shrink-0"
                        >
                          {isProcessingManual ? <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" /> : <ArrowRightIcon className="w-6 h-6" />}
                        </button>
                      </form>
                    </div>
                  </div>
                </div>

                {/* Right Area: Control Center Sidebar */}
                <div className={`w-full md:w-[clamp(300px,30vw,400px)] flex-col gap-[clamp(1rem,2vw,1.5rem)] shrink-0 h-full ${showMobileMenu ? 'fixed inset-0 z-[200] bg-gray-50 p-[clamp(1rem,4vw,2rem)] flex' : 'hidden md:flex'}`}>
                  {/* Mobile Menu Close Button */}
                  {showMobileMenu && (
                    <div className="flex items-center justify-between pb-4 md:hidden shrink-0">
                      <h2 className="text-[clamp(1.25rem,3vw,1.5rem)] font-bold tracking-tight text-gray-900">Control Center</h2>
                      <button onClick={() => setShowMobileMenu(false)} className="p-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">
                        <XIcon className="w-6 h-6 text-gray-500" />
                      </button>
                    </div>
                  )}
                  {/* Live Activity Stream */}
                  <div className="flex-1 w-full bg-white border border-gray-200 rounded-[clamp(1.5rem,3vw,2.5rem)] shadow-lg flex flex-col overflow-hidden relative">
                    <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 shrink-0">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <h3 className="text-sm font-bold text-gray-900 tracking-tight">Recent Scans</h3>
                      </div>
                      <div className="text-xs font-medium text-gray-500 bg-white px-3 py-1.5 rounded-lg border border-gray-100 shadow-sm hidden md:block">
                        {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>

                    <div className="flex-1 p-4 md:p-6 space-y-3 overflow-y-auto no-scrollbar">
                      {scanHistory.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-4 shadow-sm border border-gray-100">
                            <ActivityIcon className="w-6 h-6 text-gray-400" />
                          </div>
                          <p className="text-sm font-semibold text-gray-600 mb-1">No Scans Yet</p>
                          <p className="text-xs font-medium text-gray-500">Scan tickets to see history...</p>
                        </div>
                      ) : (
                        scanHistory.map((log, idx) => (
                          <motion.div
                            key={`${log.participant.id}-${idx}`}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="p-4 md:p-5 bg-white border border-gray-100 rounded-2xl hover:border-blue-200 transition-all shadow-sm flex items-center gap-4"
                          >
                            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center shrink-0 ${log.status === 'verified' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`}>
                              <UserIcon className="w-5 h-5 md:w-6 md:h-6" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm md:text-base font-bold text-gray-900 truncate tracking-tight">{log.participant.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] font-bold text-blue-500/70 uppercase tracking-widest">{log.participant.qrCode}</span>
                                <span className="w-1 h-1 rounded-full bg-gray-300" />
                                <span className="text-[10px] font-semibold text-gray-400">{log.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                            </div>
                          </motion.div>
                        ))
                      )}
                    </div>

                    {/* Sticky Quick Summary Bottom */}
                    <div className="p-6 bg-gray-50/80 backdrop-blur-md border-t border-gray-100 flex items-center justify-between shrink-0">
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Completion</p>
                        <p className="text-xl font-bold text-gray-900 tabular-nums">{Math.round((verifiedCount / (approvedCount || 1)) * 100)}%</p>
                      </div>
                      <button
                        onClick={() => setShowStats(true)}
                        className="px-6 py-3 bg-gray-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm hover:bg-blue-600 transition-all active:scale-95"
                      >
                        View Report
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Stats Overlay Modal */}
      <AnimatePresence>
        {showStats && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 md:p-10"
            onClick={() => setShowStats(false)}
          >
            <motion.div
              initial={{ y: 20, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.95 }}
              className="w-full max-w-5xl bg-white rounded-[2rem] p-6 md:p-12 relative overflow-y-auto max-h-[90vh] shadow-2xl no-scrollbar"
              onClick={e => e.stopPropagation()}
            >
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-[80px] -mr-32 -mt-32" />

              <div className="relative z-10 flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight mb-1 text-gray-900">Scan Report</h2>
                  <p className="text-sm font-medium text-gray-500">Detailed scanning statistics for this event</p>
                </div>
                <button onClick={() => setShowStats(false)} className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-all group active:scale-95">
                  <XIcon className="w-5 h-5 text-gray-500 group-hover:text-gray-900 transition-colors" />
                </button>
              </div>

              <div className="relative z-10 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-10">
                {[
                  { label: 'Your Scans', value: myScansCount, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
                  { label: 'Total Att.', value: totalEventParticipants, color: 'text-gray-900', bg: 'bg-gray-50', border: 'border-gray-200' },
                  { label: 'Verified', value: verifiedCount, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100' },
                  { label: 'Completion', value: `${Math.round((verifiedCount / (approvedCount || 1)) * 100)}%`, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
                  { label: 'Duplicates', value: duplicateCount, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
                  { label: 'Invalid', value: invalidCount, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-100' }
                ].map((s, i) => (
                  <div key={i} className={`border ${s.border} ${s.bg} p-6 rounded-2xl shadow-sm`}>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 line-clamp-1">{s.label}</p>
                    <p className={`text-2xl md:text-3xl font-bold tracking-tight ${s.color}`}>{s.value}</p>
                  </div>
                ))}
              </div>

              <div className="relative z-10 bg-white border border-gray-100 shadow-sm p-6 md:p-8 rounded-2xl">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-sm font-bold text-gray-800 tracking-tight">Event Completion</span>
                  <span className="text-blue-600 font-bold text-2xl tracking-tight">{Math.round((verifiedCount / (approvedCount || 1)) * 100)}%</span>
                </div>
                <div className="h-4 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(verifiedCount / (approvedCount || 1)) * 100}%` }}
                    className="h-full bg-blue-600"
                  />
                </div>
                <div className="flex justify-between mt-4 text-xs font-semibold tracking-wider">
                  <span className="text-green-600">{verifiedCount} Verified</span>
                  <span className="text-gray-500">{approvedCount - verifiedCount} Remaining</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
