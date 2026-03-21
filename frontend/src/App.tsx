import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { VerifierLoginPage } from './pages/VerifierLoginPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { VerifierDashboard } from './pages/VerifierDashboard';
import { EventLandingPage } from './pages/EventLandingPage';
import { EventRegistrationPage } from './pages/EventRegistrationPage';
import { RegistrationSuccessPage } from './pages/RegistrationSuccessPage';
import { AuthProvider, useAuth } from './context/AuthContext';



function AppContent() {
  const [currentHash, setCurrentHash] = useState(window.location.hash || '#/');
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    // Simulate initial platform handshake
    const timer = setTimeout(() => setIsInitialLoading(false), 2000);
    
    const handleHashChange = () => {
      window.scrollTo(0, 0);
      setCurrentHash(window.location.hash || '#/');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      clearTimeout(timer);
    };
  }, []);

  const navigate = (path: string) => {
    window.location.hash = path;
  };

  const handleAdminClick = () => {
    navigate(isAuthenticated && user?.role === 'admin' ? '#/admin-dashboard' : '#/admin-login');
  };

  const handleVerifierClick = () => {
    navigate(isAuthenticated && user?.role === 'verifier' ? '#/verifier-dashboard' : '#/verifier-login');
  };

  const handleLogout = () => {
    navigate('#/');
  };

  const handleEventClick = (eventId: string) => {
    navigate(`#/event/${eventId}`);
  };

  const renderPage = () => {
    if (currentHash === '#/admin-login') return <AdminLoginPage onBack={() => navigate('#/')} onSuccess={() => navigate('#/admin-dashboard')} />;
    if (currentHash === '#/verifier-login') return <VerifierLoginPage onBack={() => navigate('#/')} onSuccess={() => navigate('#/verifier-dashboard')} />;
    if (currentHash === '#/admin-dashboard') return <AdminDashboard onLogout={handleLogout} />;
    if (currentHash === '#/verifier-dashboard') return <VerifierDashboard onLogout={handleLogout} />;
    
    if (currentHash.startsWith('#/event/')) {
      const id = currentHash.split('#/event/')[1];
      return <EventLandingPage eventId={id} onBack={() => navigate('#/')} onRegister={() => navigate(`#/register/${id}`)} />;
    }
    if (currentHash.startsWith('#/register/')) {
      const id = currentHash.split('#/register/')[1];
      return <EventRegistrationPage eventId={id} onCancel={() => navigate(`#/event/${id}`)} onSuccess={() => navigate(`#/success/${id}`)} />;
    }
    if (currentHash.startsWith('#/success/')) {
      const id = currentHash.split('#/success/')[1];
      return <RegistrationSuccessPage onHome={() => navigate('#/')} eventId={id} />;
    }

    return (
      <>
        <Navbar onAdminClick={handleAdminClick} onVerifierClick={handleVerifierClick} />
        <HomePage onEventClick={handleEventClick} />
        <Footer />
      </>
    );
  };

  if (isInitialLoading) {
    return (
      <div className="fixed inset-0 bg-[#F8F9FC] z-[9999] flex flex-col items-center justify-center p-6">
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-24 h-24 bg-white rounded-[2rem] shadow-bento flex items-center justify-center p-4 mb-8 logo-animate"
        >
          <img src="/pp-removebg-preview.png" alt="TSSIA Logo" className="w-full h-full object-contain" />
        </motion.div>
        
        <div className="w-48 h-1 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-full h-full bg-blue-600 rounded-full"
          />
        </div>
        
        <div className="mt-6 flex flex-col items-center gap-1">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">TSSIA EVENT HUB</p>
          <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-blue-500/50">Initializing Core Protocol...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] text-gray-900 font-sans">
      {renderPage()}
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}