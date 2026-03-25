/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-empty */
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanIcon, LogOutIcon, CheckCircleIcon, XCircleIcon, XIcon, UserIcon, CalendarIcon, MapPinIcon, ShieldIcon, UsersIcon, ActivityIcon, AlertTriangleIcon, ArrowRightIcon } from 'lucide-react';
import { AnalyticsPanel } from '../components/AnalyticsPanel';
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
  } catch (e) {}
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
  } catch (e) {}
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
  } catch (e) {}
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
    updateParticipant,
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
  const [isSelectionMode, setIsSelectionMode] = useState(user?.assignedEventIds && user.assignedEventIds.length > 1 && !user.assignedEventId);
  const [selectedEventIds, setSelectedEventIds] = useState<string[]>(
    user?.assignedEventIds && user.assignedEventIds.length > 0 
      ? user.assignedEventIds 
      : user?.assignedEventId ? [user.assignedEventId] : []
  );
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showStats, setShowStats] = useState(false);
  // Verification Result State
  const [verificationResult, setVerificationResult] = useState<{
    type: 'success' | 'duplicate' | 'invalid' | null;
    participant?: Participant;
  }>({ type: null });
  const [editMode, setEditMode] = useState(false);
  const [editedParticipant, setEditedParticipant] = useState<Partial<Participant>>({});
  const [showScanner, setShowScanner] = useState(false);

  // Get scan logs for this event and verifier
  const eventScanLogs = scanLogs.filter(log => selectedEventIds.includes(log.eventId) && log.verifierId === user?.id);
  // Stats
  const totalEventParticipants = participants.filter((p) => selectedEventIds.includes(p.eventId)).length;
  const approvedCount = participants.filter((p) => selectedEventIds.includes(p.eventId) && p.approvalStatus === 'approved').length;
  const verifiedCount = participants.filter((p) => selectedEventIds.includes(p.eventId) && p.status === 'verified').length;
  const duplicateCount = scanHistory.filter(s => s.status === 'duplicate').length;
  const invalidCount = scanHistory.filter(s => s.status === 'invalid').length;
  const myScansCount = eventScanLogs.length + scanHistory.length;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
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
    setSelectedEventIds(prev => 
      prev.includes(eventId) ? prev.filter(id => id !== eventId) : [...prev, eventId]
    );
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

  const handleStartVerifying = () => {
    if (selectedEventIds.length > 0) {
      setIsSelectionMode(false);
    }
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
    setEditMode(false);
    
    if (!participant || !selectedEventIds.includes(participant.eventId) || participant.approvalStatus !== 'approved') {
      setScannedParticipant(null);
      setVerificationResult({ type: 'invalid' });
      playErrorSound();
      return;
    }

    setScannedParticipant(participant);
    setEditedParticipant({ name: participant.name, email: participant.email, phone: participant.phone });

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
    <div className="h-[100dvh] bg-slate-50 font-sans text-gray-900 selection:bg-indigo-500/20 overflow-hidden flex flex-col relative">
      {/* Immersive Background Elements - Softened for Light Mode */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[150px]" />
      </div>
      {/* ===== VERIFICATION RESULT MODAL ===== */}
      <AnimatePresence>
        {verificationResult.type && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0F172A]/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 40 }}
              className="bg-white border border-slate-200 rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden flex flex-col relative"
            >
               <div className={`absolute top-0 left-0 right-0 h-1 ${
                 verificationResult.type === 'success' ? 'bg-emerald-500' : 
                 verificationResult.type === 'duplicate' ? 'bg-amber-500' : 'bg-red-500'
               }`} />
               
               {/* Modal Content */}
               <div className={`p-8 text-center ${
                 verificationResult.type === 'success' ? 'bg-emerald-500/5' : 
                 verificationResult.type === 'duplicate' ? 'bg-amber-500/5' : 'bg-red-500/5'
               }`}>
                 <motion.div 
                   initial={{ scale: 0.5 }}
                   animate={{ scale: 1 }}
                   className="w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6 shadow-2xl"
                 >
                   {verificationResult.type === 'success' && <CheckCircleIcon className="w-10 h-10 text-emerald-400" />}
                   {verificationResult.type === 'duplicate' && <AlertTriangleIcon className="w-10 h-10 text-amber-400" />}
                   {verificationResult.type === 'invalid' && <XCircleIcon className="w-10 h-10 text-red-100" />}
                 </motion.div>
                 <h2 className={`text-2xl font-black uppercase tracking-tighter ${
                   verificationResult.type === 'success' ? 'text-emerald-400' : 
                   verificationResult.type === 'duplicate' ? 'text-amber-400' : 'text-red-400'
                 }`}>
                   {verificationResult.type === 'success' ? 'Verify Success' : 
                    verificationResult.type === 'duplicate' ? 'Duplicate Link' : 'Access Denied'}
                 </h2>
                 <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.4em] mt-2">Biometric Scan Complete</p>
               </div>

               {/* Participant Details & Edit Form */}
               {verificationResult.participant && (
                 <div className="p-8 space-y-6">
                   {editMode ? (
                     <div className="space-y-4">
                       {[
                         { label: 'Identified Name', key: 'name', type: 'text' },
                         { label: 'Contact Channel', key: 'phone', type: 'text' },
                         { label: 'Digital Mail', key: 'email', type: 'email' },
                       ].map(f => (
                         <div key={f.key}>
                           <label className="text-[9px] font-black text-indigo-300/40 uppercase tracking-widest block mb-2">{f.label}</label>
                           <input 
                             type={f.type} 
                             value={(editedParticipant as any)[f.key] || ''} 
                             onChange={e => setEditedParticipant({...editedParticipant, [f.key]: e.target.value})} 
                             className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white focus:border-indigo-500 outline-none transition-all" 
                           />
                         </div>
                       ))}
                       <button 
                         onClick={async () => {
                           if (verificationResult.participant) {
                             await updateParticipant(verificationResult.participant.id, editedParticipant);
                             setVerificationResult({ ...verificationResult, participant: { ...verificationResult.participant, ...editedParticipant } as Participant });
                             setEditMode(false);
                           }
                         }}
                         className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 mt-2"
                       >
                         Sync Records
                       </button>
                     </div>
                   ) : (
                     <div className="space-y-6 text-center">
                       <div>
                         <p className="text-2xl font-black text-white mb-2">{verificationResult.participant.name}</p>
                         <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
                           <ShieldIcon className="w-3 h-3 text-indigo-400" />
                           <span className="text-[9px] font-bold text-indigo-200/60 uppercase tracking-widest line-clamp-1 max-w-[200px]">{verificationResult.participant.qrCode}</span>
                         </div>
                       </div>
                       
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex flex-col gap-4 text-left">
                          {verificationResult.participant.phone && (
                            <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Phone</span>
                              <span className="text-sm font-bold text-slate-900">{verificationResult.participant.phone}</span>
                            </div>
                          )}
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Email</span>
                            <span className="text-sm font-bold text-slate-900 truncate ml-6">{verificationResult.participant.email}</span>
                          </div>
                        </div>
                        
                        {verificationResult.type === 'success' && (
                          <button onClick={() => setEditMode(true)} className="flex items-center justify-center gap-2 w-full text-indigo-600 font-black uppercase tracking-widest text-[10px] hover:text-indigo-700 transition-colors py-2 border border-indigo-100 rounded-xl hover:bg-indigo-50">
                            <UserIcon className="w-3 h-3" /> Override Record Info
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

               {/* Footer Controls */}
               <div className="px-8 pb-8 mt-auto">
                 {!editMode && (
                   <button 
                     onClick={() => setVerificationResult({ type: null })}
                     className="w-full py-5 bg-gradient-to-r from-indigo-600 to-purple-600 shadow-xl shadow-indigo-600/20 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 group"
                   >
                     <ScanIcon className="w-5 h-5 group-hover:rotate-12 transition-transform" /> Acknowledge & Rescan
                   </button>
                 )}
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 flex-1 flex flex-col">
        {/* Bento Header */}
        <header className="shrink-0 bg-white/80 backdrop-blur-2xl border-b border-slate-200 relative z-50">
          <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/10 to-transparent" />
          <div className="max-w-[1600px] mx-auto flex items-center justify-between px-6 md:px-10 py-5">
            <div className="flex items-center gap-4 md:gap-6">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
                <ShieldIcon className="w-6 h-6 md:w-7 md:h-7 text-white" />
              </div>
              <div>
                <h1 className="text-lg md:text-2xl font-black uppercase tracking-tighter leading-none mb-1 text-slate-900">
                  Verifier <span className="text-indigo-600">Pro</span>
                </h1>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Live Protocol Active</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 md:gap-10">
              <div className="hidden lg:flex flex-col items-end">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] mb-1">{assignedEvent?.title.toUpperCase()}</span>
                <span className="text-lg font-black text-slate-900 uppercase tracking-widest tabular-nums">{currentTime.toLocaleTimeString([], { hour12: false })}</span>
              </div>
              <button
                onClick={handleLogout}
                className="group flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 md:py-4 bg-slate-50 hover:bg-red-50 border border-slate-200 rounded-2xl transition-all"
              >
                <LogOutIcon className="w-4 h-4 md:w-5 md:h-5 text-slate-400 group-hover:text-red-500 transition-colors" />
                <span className="text-[9px] font-black text-slate-400 group-hover:text-red-500 uppercase tracking-widest hidden sm:inline">Disengage</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 min-h-0 px-4 md:px-10 flex flex-col relative py-4 overflow-hidden">
          <div className="max-w-[1700px] mx-auto w-full h-full flex flex-col overflow-hidden">
            
            {/* Selection Mode Bento */}
            {isSelectionMode ? (
              <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 relative">
                {/* Decorative background for selection */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-full max-h-[600px] bg-indigo-500/5 rounded-[5rem] blur-3xl pointer-events-none" />
                
                <div className="relative text-center mb-16 shrink-0">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 border border-indigo-100 rounded-full mb-6"
                  >
                    <ShieldIcon className="w-3.5 h-3.5 text-indigo-600" />
                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em]">Authentication Protocol Active</span>
                  </motion.div>
                  <h2 className="text-4xl md:text-6xl font-black text-slate-900 uppercase tracking-tighter mb-4">
                    Initialize <span className="text-indigo-600">Node</span>
                  </h2>
                  <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-[10px] md:text-xs">Select target deployment for verification operations</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl relative overflow-y-auto no-scrollbar max-h-[50vh] px-4">
                  {events.map((event, idx) => {
                    const isSelected = selectedEventIds.includes(event.id);
                    return (
                      <motion.button
                        key={event.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        onClick={() => handleEventSelect(event.id)}
                        className={`group relative flex flex-col items-start p-8 rounded-[2.5rem] border transition-all duration-500 text-left overflow-hidden ${
                          isSelected 
                            ? 'bg-indigo-600 border-indigo-400 shadow-xl shadow-indigo-600/20' 
                            : 'bg-white border-slate-200 hover:border-indigo-300 shadow-sm hover:shadow-md'
                        }`}
                      >
                        {/* Hover/Active Gradients */}
                        <div className={`absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity ${isSelected ? 'opacity-100' : ''}`} />
                        
                        <div className="relative z-10 w-full">
                          <div className="flex justify-between items-start mb-6">
                             <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 duration-500 ${
                               isSelected ? 'bg-white/20' : 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-400'
                             }`}>
                               <CalendarIcon className="w-7 h-7" />
                             </div>
                             <div className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${
                               isSelected ? 'border-white/40 text-white' : 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5'
                             }`}>
                               Active Node
                             </div>
                          </div>
                          
                          <h3 className={`text-xl font-black uppercase tracking-tight mb-2 leading-tight ${
                            isSelected ? 'text-white' : 'text-slate-900'
                          }`}>
                            {event.title}
                          </h3>
                          
                          <div className="space-y-4 pt-4 border-t border-slate-100">
                             <div className="flex items-center gap-3">
                               <MapPinIcon className={`w-3.5 h-3.5 ${isSelected ? 'text-white/60' : 'text-indigo-600'}`} />
                               <span className={`text-[10px] font-bold uppercase tracking-widest ${isSelected ? 'text-white/70' : 'text-slate-500'}`}>
                                 {event.address}
                               </span>
                             </div>
                             <div className="flex items-center gap-3">
                               <UsersIcon className={`w-3.5 h-3.5 ${isSelected ? 'text-white/60' : 'text-indigo-600'}`} />
                               <span className={`text-[10px] font-bold uppercase tracking-widest ${isSelected ? 'text-white/70' : 'text-slate-500'}`}>
                                 {participants.filter(p => p.eventId === event.id).length} Registered Units
                               </span>
                             </div>
                          </div>
                        </div>

                        {/* Animated bottom beam for focused/active state */}
                        {isSelected && (
                          <motion.div 
                            layoutId="active-beam"
                            className="absolute bottom-0 left-0 right-0 h-1 bg-white shadow-[0_-4px_20px_white]"
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {selectedEventIds.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-16 relative group shrink-0"
                  >
                    <button
                      onClick={handleStartVerifying}
                      className="px-12 py-5 bg-indigo-600 text-white rounded-[2rem] font-black uppercase tracking-[0.3em] text-sm hover:scale-105 active:scale-95 transition-all shadow-xl shadow-indigo-600/30 flex items-center gap-4 group"
                    >
                      Initialize Uplink
                      <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                    </button>
                     <div className="absolute -inset-4 bg-indigo-500/10 rounded-[3rem] -z-10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  </motion.div>
                )}
              </div>
            ) : (
              /* Modern Single Screen / Split Dashboard */
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 h-full min-h-0 w-full relative overflow-hidden">
                
                {/* Left/Top Area: Live Scanner */}
                <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-xl relative order-1 lg:order-1 z-0 group/main-scanner overflow-hidden flex flex-col min-h-[400px] lg:h-full">
                   <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent opacity-0 group-hover/main-scanner:opacity-100 transition-opacity" />
                   {showScanner ? (
                     <div className="flex-1 w-full h-full relative overflow-hidden">
                       <QRScanner 
                         inline 
                         onScan={handleScan}
                         onClose={() => setShowScanner(false)} 
                       />
                     </div>
                   ) : (
                     <div className="flex-1 w-full flex flex-col items-center justify-center p-8 relative z-10">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleToggleScanner}
                          className="group/scan relative w-56 h-56 md:w-72 md:h-72 rounded-full flex items-center justify-center transition-all bg-indigo-600/10 border border-indigo-500/30 shadow-[0_0_50px_rgba(79,70,229,0.1)] mb-8"
                        >
                          <div className="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping opacity-20" />
                          <div className="absolute inset-4 rounded-full bg-indigo-500/10 group-hover/scan:bg-indigo-500/20 transition-colors border border-indigo-500/20" />
                          <div className="relative flex flex-col items-center gap-4">
                             <div className="p-6 bg-indigo-600 rounded-3xl shadow-lg shadow-indigo-600/40">
                               <ScanIcon className="w-12 h-12 text-white" />
                             </div>
                             <div className="text-center">
                               <span className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] group-hover:text-indigo-600 transition-colors">Initialize Scan</span>
                               <span className="text-[9px] text-slate-500 mt-1 block font-bold uppercase tracking-widest">Active Event Check Required</span>
                             </div>
                          </div>
                        </motion.button>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-center px-8">Terminal Armed & Ready</p>
                     </div>
                   )}
                </div>

                  {/* Right/Bottom Area: Control Center */}
                  <div className="flex flex-col gap-4 order-2 lg:order-2 z-10 h-full min-h-0 relative overflow-hidden">
                    
                    {/* Scrollable Container */}
                    <div className="flex-1 bg-white border border-slate-200 rounded-[2.5rem] shadow-xl p-4 md:p-6 lg:p-8 flex flex-col overflow-y-auto no-scrollbar relative min-h-0 text-slate-900">
                   
                     {/* Interaction Handle (Mobile) */}
                     <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto mb-6 lg:hidden shrink-0" />
                     
                     {/* Control Center Header */}
                      <div className="mb-6 shrink-0">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em]">Link Secure</span>
                        </div>
                        <h2 className="text-xl md:text-2xl font-black tracking-tighter text-slate-900 uppercase mb-2">
                          {selectedEventIds.length > 1 ? `Control: ${selectedEventIds.length} Nodes` : (events.find(e => e.id === selectedEventIds[0])?.title || 'Unknown Ops')}
                        </h2>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg">
                               <CalendarIcon className="w-3 h-3 text-indigo-600" />
                               <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{currentTime.toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 border border-slate-100 rounded-xl hidden sm:flex">
                               <MapPinIcon className="w-3 h-3 text-indigo-600" />
                               <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest truncate max-w-[120px]">
                                 {selectedEventIds.length > 1 ? 'Multi-Site' : (events.find(e => e.id === selectedEventIds[0])?.address || 'Standard')}
                               </span>
                            </div>
                        </div>
                      </div>

                      {/* Performance Grid */}
                      <div className="mb-6 shrink-0">
                        <AnalyticsPanel
                          totalScans={myScansCount}
                          verifiedCount={verifiedCount}
                          duplicateCount={duplicateCount}
                          invalidCount={invalidCount}
                          compact
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-6 shrink-0">
                         <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 group hover:border-indigo-500/30 transition-all shadow-sm">
                              <div className="flex items-center justify-between mb-3">
                                <div className="p-2 bg-indigo-500/10 rounded-xl">
                                  <UsersIcon className={`w-4 h-4 text-indigo-600`}/>
                                </div>
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Live</span>
                              </div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Pop</p>
                              <p className="text-2xl font-black text-slate-900 leading-none tabular-nums">{totalEventParticipants}</p>
                         </div>
                         <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 group hover:border-purple-500/30 transition-all shadow-sm">
                              <div className="flex items-center justify-between mb-3">
                                <div className="p-2 bg-purple-500/10 rounded-xl">
                                  <ActivityIcon className="w-4 h-4 text-purple-600"/>
                                </div>
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Rate</span>
                              </div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Eff</p>
                              <p className="text-2xl font-black text-slate-900 leading-none tabular-nums text-purple-600">{Math.round((verifiedCount / (approvedCount || 1)) * 100)}%</p>
                         </div>
                      </div>

                      {/* Override Entry Terminal */}
                      <div className="bg-slate-50 rounded-[2rem] p-5 mb-6 shrink-0 border border-slate-200 relative overflow-hidden group/manual shadow-sm">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-3xl -mr-16 -mt-16" />
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                           <ScanIcon className="w-3 h-3 text-indigo-600" /> Override Entry Terminal
                         </p>
                         <form onSubmit={handleManualSubmit} className="relative flex items-center gap-3">
                            <input
                             type="text"
                             value={manualCode}
                             onChange={(e) => setManualCode(e.target.value)}
                             placeholder="Code..."
                             className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-black uppercase tracking-wider focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 text-slate-900 min-w-0"
                            />
                            <button 
                             type="submit"
                             disabled={!manualCode.trim() || isProcessingManual}
                             className="shrink-0 w-12 h-12 bg-indigo-600 rounded-xl text-white font-bold flex items-center justify-center hover:bg-indigo-500 active:scale-90 transition-all disabled:opacity-30 shadow-lg shadow-indigo-600/20"
                            >
                             {isProcessingManual ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <ShieldIcon className="w-5 h-5" />}
                            </button>
                         </form>
                      </div>

                      {/* Live Event Stream */}
                      <div className="flex-1 flex flex-col min-h-0">
                         <div className="flex items-center justify-between mb-4 shrink-0 px-1">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-pulse" />
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Log Stream</span>
                            </div>
                         </div>
                         
                         <div className="flex-1 space-y-3 px-1 pb-4">
                           {scanHistory.length === 0 ? (
                             <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 min-h-[140px]">
                               <p className="text-[9px] font-black uppercase tracking-[0.3em] text-center text-slate-400 leading-relaxed">No Recent Signal Activity</p>
                             </div>
                           ) : (
                             scanHistory.slice(0, 3).map((log, idx) => (
                               <motion.div 
                                 key={idx}
                                 initial={{ opacity: 0, x: -10 }}
                                 animate={{ opacity: 1, x: 0 }}
                                 className="flex items-center justify-between p-3.5 bg-white border border-slate-100 rounded-2xl hover:border-indigo-200 hover:shadow-sm transition-all group"
                               >
                                 <div className="flex items-center gap-3 min-w-0">
                                   <div className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center transition-colors ${
                                     log.status === 'verified' ? 'bg-emerald-50 text-emerald-600' : 
                                     log.status === 'duplicate' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
                                   }`}>
                                      <UserIcon className="w-4 h-4" />
                                   </div>
                                   <div className="min-w-0">
                                      <p className="text-sm font-black text-slate-900 truncate">{log.participant.name}</p>
                                      <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-[9px] font-black text-indigo-600/60 uppercase tracking-widest truncate max-w-[80px]">{log.participant.qrCode}</span>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{log.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                      </div>
                                   </div>
                                 </div>
                                 <div className="shrink-0 ml-3">
                                    <div className={`text-[8px] font-black uppercase tracking-[0.1em] px-2 py-1 rounded-lg border ${
                                      log.status === 'verified' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 
                                      log.status === 'duplicate' ? 'text-amber-600 bg-amber-50 border-amber-100' : 'text-red-600 bg-red-50 border-red-100'
                                    }`}>
                                      {log.status}
                                    </div>
                                 </div>
                               </motion.div>
                             ))
                           )}
                         </div>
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
              className="max-w-4xl w-full bg-white rounded-[2rem] p-8 md:p-12 relative overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-[80px] -mr-32 -mt-32" />
              
              <div className="relative z-10 flex items-center justify-between mb-10">
                <div>
                  <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-1 text-slate-900">Verifier <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Report</span></h2>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Detailed Scanning Statistics</p>
                </div>
                <button onClick={() => setShowStats(false)} className="w-12 h-12 flex items-center justify-center bg-slate-50 hover:bg-slate-100 rounded-full transition-all group active:scale-95">
                  <XIcon className="w-6 h-6 text-slate-500 group-hover:text-slate-900 transition-colors" />
                </button>
              </div>
              
              <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-10">
                {[
                  { label: 'Your Scans', value: myScansCount, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-100' },
                  { label: 'Attending', value: totalEventParticipants, color: 'text-slate-900', bg: 'bg-slate-50', border: 'border-slate-100' },
                  { label: 'Total Verified', value: verifiedCount, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100' },
                  { label: 'Progress', value: `${Math.round((verifiedCount / (approvedCount || 1)) * 100)}%`, color: 'text-pink-600', bg: 'bg-pink-50', border: 'border-pink-100' }
                ].map((s, i) => (
                  <div key={i} className={`border ${s.border} ${s.bg} p-6 rounded-[1.5rem] shadow-sm`}>
                    <p className="text-[9px] md:text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 line-clamp-1">{s.label}</p>
                    <p className={`text-3xl md:text-4xl font-black tracking-tight ${s.color}`}>{s.value}</p>
                  </div>
                ))}
              </div>

               <div className="relative z-10 bg-white border border-slate-100 shadow-sm p-6 md:p-8 rounded-[2rem]">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-5 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full" />
                      <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Event Completion</span>
                    </div>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 font-black text-2xl tracking-tight">{Math.round((verifiedCount / (approvedCount || 1)) * 100)}%</span>
                  </div>
                  <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(verifiedCount / (approvedCount || 1)) * 100}%` }}
                      className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
                    />
                  </div>
                  <div className="flex justify-between mt-4 text-[10px] font-bold uppercase tracking-widest">
                    <span className="text-indigo-600">{verifiedCount} Verified</span>
                    <span className="text-slate-500">{approvedCount - verifiedCount} Remaining</span>
                  </div>
                </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
