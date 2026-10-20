import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, User, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';

export default function CommunityRegisterPage({ isDarkMode }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    community_name: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await api.post('/api/auth/register-community', {
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name,
        community_name: formData.community_name
      });
      setSuccess(true);
      setTimeout(() => navigate('/auth'), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClasses = `w-full pl-12 pr-4 py-4 rounded-2xl border transition-all duration-300 focus:ring-4 focus:ring-indigo-500/20 outline-none ${
    isDarkMode 
    ? 'bg-slate-900/50 border-white/10 text-white placeholder-slate-500 focus:border-indigo-500' 
    : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-600'
  }`;

  const iconClasses = `absolute left-4 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`;

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-transparent">
        <div className={`max-w-md w-full p-12 rounded-[2.5rem] border text-center animate-in fade-in zoom-in duration-500 ${
          isDarkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white border-slate-200 shadow-xl'
        }`}>
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="text-emerald-500" size={40} />
          </div>
          <h2 className={`text-3xl font-black mb-4 tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            Application Sent!
          </h2>
          <p className={`font-medium mb-8 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Your community registration for <span className="text-indigo-500 font-bold">{formData.community_name}</span> is pending verification by our admins. Redirecting you to login...
          </p>
          <div className="flex justify-center">
            <Loader2 className="animate-spin text-indigo-500" size={24} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-transparent">
      <div className={`max-w-xl w-full p-8 md:p-12 rounded-[3rem] border backdrop-blur-xl animate-in fade-in slide-in-from-bottom-8 duration-700 ${
        isDarkMode ? 'bg-slate-900/40 border-white/10' : 'bg-white/90 border-slate-200 shadow-2xl'
      }`}>
        <div className="mb-10 text-center">
          <div className="inline-flex p-3 rounded-2xl bg-indigo-500/10 text-indigo-500 mb-4">
            <Building2 size={32} />
          </div>
          <h1 className={`text-4xl font-black mb-3 tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            Launch your Community
          </h1>
          <p className={`font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Join Flownotic as an Organization and build custom learning ecosystems for your members.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm font-bold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Building2 className={iconClasses} size={20} />
            <input
              type="text"
              required
              placeholder="Organization Name (e.g. Physics Wallah)"
              className={inputClasses}
              value={formData.community_name}
              onChange={(e) => setFormData({ ...formData, community_name: e.target.value })}
            />
          </div>

          <div className="relative">
            <User className={iconClasses} size={20} />
            <input
              type="text"
              required
              placeholder="Full Name of Owner"
              className={inputClasses}
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            />
          </div>

          <div className="relative">
            <Mail className={iconClasses} size={20} />
            <input
              type="email"
              required
              placeholder="Work Email Address"
              className={inputClasses}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="relative">
            <Lock className={iconClasses} size={20} />
            <input
              type="password"
              required
              placeholder="Account Password"
              className={inputClasses}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 mt-6 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 group shadow-lg shadow-indigo-500/20"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                Register Organization
                <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
              </>
            )}
          </button>
        </form>

        <p className={`mt-8 text-center text-sm font-medium ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
          Already registered as a community owner?{' '}
          <button onClick={() => navigate('/auth')} className="text-indigo-500 font-bold hover:underline">
            Login here
          </button>
        </p>
      </div>
    </div>
  );
}
