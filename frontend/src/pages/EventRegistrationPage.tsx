import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftIcon, CalendarIcon, MapPinIcon, ShieldCheckIcon, AlertCircleIcon, CheckCircleIcon } from 'lucide-react';
import { useAuth, CustomField } from '../context/AuthContext';

interface EventRegistrationPageProps {
  eventId: string;
  onCancel: () => void;
  onSuccess: () => void;
}

export function EventRegistrationPage({
  eventId,
  onCancel,
  onSuccess
}: EventRegistrationPageProps) {
  const {
    events,
    registerForEvent,
    isLoadingEvents
  } = useAuth();
  
  const event = events.find((e) => e.id === eventId);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);


  if (isLoadingEvents) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-500 font-bold text-sm animate-pulse">Loading Event Details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-gray-900 p-6 selection:bg-violet-500/30">
        <ShieldCheckIcon className="w-24 h-24 text-violet-500 mb-6 opacity-40 mix-blend-multiply" />
        <h2 className="text-3xl font-black md:text-5xl tracking-tight mb-4">Event Not Found</h2>
        <p className="text-gray-500 font-medium text-lg mb-8">The requested event page is unavailable or has been removed.</p>
        <button 
          onClick={onCancel} 
          className="px-8 py-3 bg-violet-600 text-white font-bold rounded-xl shadow-lg hover:bg-violet-700 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          Go Back Home
        </button>
      </div>
    );
  }

  const activeFields = event.customFields.filter((f) => f.enabled).sort((a, b) => a.order - b.order);
  const config = event.landingPageConfig;

  const handleChange = (id: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [id]: value
    }));
    if (errors[id]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    activeFields.forEach((field) => {
      if (field.required && !formData[field.id]?.toString().trim()) {
        newErrors[field.id] = `${field.label} is required`;
      }
      if (field.type === 'email' && formData[field.id]) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData[field.id])) {
          newErrors[field.id] = 'Please enter a valid email address';
        }
      }
    });

    if (!formData.registrationType) {
      newErrors.registrationType = 'Please select registration type';
    }
    setErrors(newErrors);
    
    // Scroll to first error if exists
    if (Object.keys(newErrors).length > 0) {
      const firstErrorField = document.getElementById(`field-${Object.keys(newErrors)[0]}`);
      if (firstErrorField) {
        firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      setSubmitError(null);
      const standardFields = ['name', 'email', 'phone', 'designation', 'organization', 'gstNumber', 'tssiaMembershipNumber'];
      const standardData: any = {};
      const customData: any = {};
      Object.entries(formData).forEach(([key, value]) => {
        if (standardFields.includes(key)) {
          standardData[key] = value;
        } else {
          customData[key] = value;
        }
      });
      try {
        await registerForEvent({
          eventId: event.id,
          name: standardData.name || 'Anonymous Registrant',
          email: standardData.email || 'no-email@example.com',
          phone: standardData.phone || '',
          designation: standardData.designation,
          organization: standardData.organization,
          gstNumber: standardData.gstNumber,
          tssiaMembershipNumber: standardData.tssiaMembershipNumber,
          customData: Object.keys(customData).length > 0 ? customData : undefined
        });
        onSuccess();
      } catch (err: any) {
        setSubmitError(err.message === "your data has been already passed wait for the approval" ? err.message : "Registration failed. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };


  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row font-sans text-gray-900 selection:bg-fuchsia-500/30">
      
      {/* ── Left Side: Event Info & Vibrant Hero ── */}
      <div className="hidden lg:flex lg:w-[45%] lg:fixed lg:inset-y-0 lg:left-0 relative flex-col overflow-hidden bg-black">
        {/* Background Image / Gradient */}
        <div className="absolute inset-0 z-0">
          {event.imageUrl ? (
            <img 
              src={event.imageUrl} 
              alt={event.title} 
              className="w-full h-full object-cover opacity-50 mix-blend-overlay"
            />
          ) : (
            <div className="w-full h-full bg-slate-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-br from-violet-900/90 via-fuchsia-900/80 to-orange-600/60" />
        </div>
        
        {/* Content */}
        <div className="relative z-10 p-6 md:p-12 lg:p-16 flex flex-col h-full lg:overflow-y-auto custom-scrollbar">
          <button 
            type="button" 
            onClick={onCancel} 
            className="self-start w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all shadow-md active:scale-95 mb-8 md:mb-16"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          
          <div className="mt-auto md:mt-0 flex-1 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 transition-colors border border-white/20 text-white text-[10px] md:text-xs font-bold uppercase tracking-widest mb-6 rounded-full backdrop-blur-md w-max shadow-sm group">
              <div className="w-5 h-5 logo-animate">
                <img src="/pp-removebg-preview.png" alt="Logo" className="w-full h-full object-contain" />
              </div>
              TSSIA EVENT HUB
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.1] tracking-tight mb-6 drop-shadow-xl">
              {config.heroTitle || event.title}
            </h1>
            
            <p className="text-white/80 font-medium text-sm md:text-base leading-relaxed mb-10 max-w-lg drop-shadow-md">
              {event.description || "Join us and elevate your industrial network. Please complete the form to confirm your participation."}
            </p>
            
            <div className="space-y-4">
               <div className="flex items-center gap-4 py-4 px-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 shadow-lg">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                    <CalendarIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-0.5">Date & Time</p>
                    <p className="text-sm md:text-base font-bold text-white tracking-tight">
                      {new Date(event.date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                      {event.startTime && ` • ${event.startTime}`}
                    </p>
                  </div>
               </div>
               
               <div className="flex items-center gap-4 py-4 px-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 shadow-lg">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                    <MapPinIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-0.5">Venue</p>
                    <p className="text-sm md:text-base font-bold text-white tracking-tight line-clamp-2">{event.address}</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right Side: Registration Form ── */}
      <div className="lg:w-[55%] lg:ml-auto w-full min-h-screen bg-gray-50 pb-12">
        <div className="max-w-3xl mx-auto p-6 md:p-12 lg:p-16">
          <div className="bg-white rounded-[2rem] shadow-xl shadow-gray-200/50 p-6 md:p-10 border border-gray-100">
            <div className="mb-10 text-center lg:text-left">
              <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mb-3">Participant Details</h2>
              <p className="text-gray-500 font-medium text-sm md:text-base">Please fill in the information below carefully.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {activeFields.map((field) => (
                  <div id={`field-${field.id}`} key={field.id} className={field.type === 'textarea' || field.type === 'checkbox' ? 'md:col-span-2' : ''}>
                    {field.type !== 'checkbox' && (
                      <label className="block text-xs font-bold text-gray-700 mb-2 ml-1">
                        {field.label}
                        {field.required && <span className="text-fuchsia-600 font-bold ml-1">*</span>}
                      </label>
                    )}
                    {renderField(field, formData, handleChange, errors)}
                    {errors[field.id] && (
                      <motion.p 
                        initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                        className="mt-2 ml-1 text-xs font-bold text-red-500 flex items-center gap-1.5"
                      >
                        <AlertCircleIcon className="w-3.5 h-3.5" />
                        {errors[field.id]}
                      </motion.p>
                    )}
                  </div>
                ))}

                {/* Registration Type (Free/Paid) */}
                <div id="field-registrationType" className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-2 ml-1">
                    Registration Type
                    <span className="text-fuchsia-600 font-bold ml-1">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={formData.registrationType || ''}
                      onChange={(e) => handleChange('registrationType', e.target.value)}
                      className={`w-full bg-gray-50 border ${errors.registrationType ? 'border-red-400' : 'border-gray-200'} rounded-xl px-5 py-3.5 appearance-none cursor-pointer pr-10 text-sm md:text-base font-medium focus:bg-white focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all`}
                    >
                      <option value="" disabled>Select Registration Type</option>
                      <option value="free">Free</option>
                      <option value="paid">Paid</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </div>
                  </div>
                  {errors.registrationType && (
                    <motion.p 
                      initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                      className="mt-2 ml-1 text-xs font-bold text-red-500 flex items-center gap-1.5"
                    >
                      <AlertCircleIcon className="w-3.5 h-3.5" />
                      {errors.registrationType}
                    </motion.p>
                  )}
                </div>
              </div>

              <div className="pt-8 mt-8 border-t border-gray-100">
                {submitError && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700"
                  >
                    <AlertCircleIcon className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-sm">Could not register</p>
                      <p className="text-sm mt-0.5">{submitError}</p>
                    </div>
                  </motion.div>
                )}
                
                <button 
                  disabled={isSubmitting}
                  type="submit" 
                  className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold text-lg rounded-2xl shadow-lg shadow-fuchsia-600/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
                >
                  Confirm Registration
                </button>
                <div className="text-center mt-6">
                  <p className="text-xs font-medium text-gray-400">
                    By confirming, you agree to our <a href="#" className="underline hover:text-gray-600">Privacy Policy</a> and <a href="#" className="underline hover:text-gray-600">Terms of Service</a>.
                  </p>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

const renderField = (field: CustomField, formData: any, handleChange: (id: string, val: any) => void, errors: Record<string, string>) => {
    const hasError = !!errors[field.id];
    // High contrast styling, clear borders, modern padding.
    const baseClasses = `w-full bg-gray-50 border ${hasError ? 'border-red-400 bg-red-50/50 text-red-900' : 'border-gray-200 text-gray-900 focus:bg-white'} rounded-xl px-5 py-3.5 font-medium placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all text-sm md:text-base`;
    
    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            value={formData[field.id] || ''}
            onChange={(e) => handleChange(field.id, e.target.value)}
            placeholder={`Enter your ${field.label.toLowerCase()}...`}
            className={`${baseClasses} resize-y min-h-[120px]`}
          />
        );
      case 'select':
        return (
          <div className="relative">
            <select
              value={formData[field.id] || ''}
              onChange={(e) => handleChange(field.id, e.target.value)}
              className={`${baseClasses} appearance-none cursor-pointer pr-10`}
            >
              <option value="" disabled>Select {field.label}</option>
              {field.options?.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
          </div>
        );
      case 'checkbox':
        return (
          <label className={`flex items-start gap-4 cursor-pointer p-4 md:p-5 bg-white border ${hasError ? 'border-red-400' : 'border-gray-200'} rounded-xl hover:border-violet-300 transition-all shadow-sm`}>
            <div className="relative flex items-center shrink-0 mt-0.5">
              <input
                type="checkbox"
                checked={formData[field.id] || false}
                onChange={(e) => handleChange(field.id, e.target.checked)}
                className="peer h-6 w-6 cursor-pointer appearance-none rounded-md border-2 border-gray-300 bg-white checked:bg-violet-600 checked:border-violet-600 transition-all"
              />
              <CheckCircleIcon className="absolute w-4 h-4 text-white opacity-0 peer-checked:opacity-100 left-1 pointer-events-none transition-opacity" />
            </div>
            <span className="text-gray-700 font-bold text-sm leading-tight pt-0.5">
              {field.label} {field.required && <span className="text-fuchsia-600 font-bold">*</span>}
            </span>
          </label>
        );
      default:
        // Use type="tel" for phone, etc. The field type comes from CustomField.
        return (
          <input
            type={field.type}
            value={formData[field.id] || ''}
            onChange={(e) => handleChange(field.id, e.target.value)}
            placeholder={`Enter your ${field.label.toLowerCase()}`}
            className={baseClasses}
          />
        );
    }
  };