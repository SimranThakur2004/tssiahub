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
        onSuccess();
      } else {
        setLoginError('Invalid credentials. Check your email and password.');
      }
    } catch {
      setLoginError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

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
