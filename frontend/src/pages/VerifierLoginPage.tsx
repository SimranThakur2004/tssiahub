import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  MailIcon, LockIcon, ArrowLeftIcon,
  EyeIcon, EyeOffIcon, CalendarIcon, MapPinIcon, ArrowRightIcon, CheckCircleIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface VerifierLoginPageProps {
  onBack: () => void;
  onSuccess: () => void;
}

export function VerifierLoginPage({ onBack, onSuccess }: VerifierLoginPageProps) {
  const { login, events, verifierAccounts, selectVerifierEvent } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showEventSelection, setShowEventSelection] = useState(false);
  const [loggedInEmail, setLoggedInEmail] = useState('');

  const validate = () => {
    const e = { email: '', password: '' };
    let valid = true;
    if (!email.trim()) { e.email = 'Email is required'; valid = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { e.email = 'Enter a valid email'; valid = false; }
    if (!password.trim()) { e.password = 'Password is required'; valid = false; }
    setErrors(e);
    return valid;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!validate()) return;
    setIsLoading(true);
    try {
      const success = await login(email, password, 'verifier');
      if (success) {
        setLoggedInEmail(email);
        const account = verifierAccounts.find((v) => v.email === email);
        const hasMultiple = account?.assignedEventIds && account.assignedEventIds.length > 1;
        if (hasMultiple) {
          setShowEventSelection(true);
        } else {
          onSuccess();
        }
      } else {
        setLoginError('Invalid credentials. Check your email and password.');
      }
    } catch {
      setLoginError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Event Selection View ---
  if (showEventSelection) {
    const assignedAccount = verifierAccounts.find((va) => va.email === loggedInEmail);
    const assignedEventIds = assignedAccount?.assignedEventIds && assignedAccount.assignedEventIds.length > 0
      ? assignedAccount.assignedEventIds
      : assignedAccount ? [assignedAccount.assignedEventId] : [];
    const assignedEvents = events.filter((e) => assignedEventIds.includes(e.id));

    return (
      <div className="min-h-screen bg-[#F8F9FC] flex items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg"
        >
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-bento logo-animate logo-glow cursor-pointer overflow-hidden border border-gray-100">
                <img src="/pp-removebg-preview.png" alt="TSSIA Logo" className="w-full h-full object-contain p-1.5" />
              </div>
              <div>
                <h2 className="text-xl font-black text-gray-900 tracking-tight">TSSIA <span className="text-blue-600">EVENT HUB</span></h2>
                <p className="text-sm text-gray-500 font-medium">Select Your Event</p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {assignedEvents.map((event) => (
                <button
                  key={event.id}
                  onClick={() => {
                    selectVerifierEvent(event.id);
                    onSuccess();
                  }}
                  className="w-full flex items-center gap-4 p-4 bg-gray-50 border border-gray-200 hover:bg-blue-50 hover:border-blue-200 rounded-xl transition-all text-left group"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <CalendarIcon className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{event.title}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <CalendarIcon className="w-3 h-3" />
                        {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                      {event.address && (
                        <span className="text-xs text-gray-500 flex items-center gap-1 truncate">
                          <MapPinIcon className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{event.address}</span>
                        </span>
                      )}
                    </div>
                  </div>
                  <ArrowRightIcon className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // --- Login View ---
  return (
    <div className="min-h-screen bg-[#F8F9FC] flex items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm font-medium mb-8 transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Home
        </button>

        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-bento logo-animate logo-glow cursor-pointer overflow-hidden border border-gray-100">
              <img src="/pp-removebg-preview.png" alt="TSSIA Logo" className="w-full h-full object-contain p-1.5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-gray-900 tracking-tight">TSSIA <span className="text-blue-600">EVENT HUB</span></h1>
              <p className="text-gray-500 text-sm font-medium">Official Verifier Portal</p>
            </div>
          </div>

          {loginError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-6">
              {loginError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <div className="relative">
                <MailIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors({ ...errors, email: '' }); }}
                  className={`input-field pl-10 ${errors.email ? 'border-red-400' : ''}`}
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <LockIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (errors.password) setErrors({ ...errors, password: '' }); }}
                  className={`input-field pl-10 pr-10 ${errors.password ? 'border-red-400' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in...</>
              ) : (
                <><CheckCircleIcon className="w-4 h-4" />Sign In as Verifier</>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
