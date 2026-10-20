import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Github, ArrowRight, CheckCircle, AlertCircle, Eye, EyeOff, Linkedin, ShieldCheck } from 'lucide-react';
import axios from 'axios';
import { useGoogleLogin } from '@react-oauth/google';

const API_BASE_URL = "http://localhost:8001";

// ── Google SVG icon ────────────────────────────────────────────────────────────
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

// ── LinkedIn SVG icon ──────────────────────────────────────────────────────────
const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg" fill="#0A66C2">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

// ── Password strength meter ────────────────────────────────────────────────────
const PasswordStrength = ({ password }) => {
  const getStrength = (p) => {
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  };
  const strength = getStrength(password);
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', '#ef4444', '#f97316', '#eab308', '#22c55e'];
  if (!password) return null;
  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {[1,2,3,4].map(i => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{ backgroundColor: i <= strength ? colors[strength] : 'rgba(148,163,184,0.2)' }}
          />
        ))}
      </div>
      {strength > 0 && (
        <p className="text-[10px] font-bold" style={{ color: colors[strength] }}>
          {labels[strength]} password
        </p>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
const AuthPage = ({ onAuthSuccess, isDarkMode }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'verify'
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '', password: '', username: '', full_name: '', otp_code: ''
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(''); // 'google' | 'github' | 'linkedin'

  // Extract URL errors
  useEffect(() => {
    const errCode = searchParams.get('error');
    if (errCode) {
      const messages = {
        github_failed: 'GitHub sign-in failed. Please try again.',
        github_no_email: 'Your GitHub account has no verified email. Please add one and retry.',
        linkedin_failed: 'LinkedIn sign-in failed. Please try again.',
        linkedin_no_email: 'Your LinkedIn account has no email attached. Please retry.',
        general: 'Authentication failed. Please try again.'
      };
      
      setError(messages[errCode] || messages.general);
      
      // Remove query string gracefully without hard reload
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  // ── Local email/password auth ────────────────────────────────────────────
  const handleLocalSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');
    setMessage('');

    try {
      if (mode === 'signup') {
        await axios.post(`${API_BASE_URL}/api/auth/register`, {
          email: formData.email,
          password: formData.password,
          username: formData.username || formData.email.split('@')[0],
          full_name: formData.full_name
        });
        setMessage('Account created! Check your email for the 6-digit OTP.');
        setMode('verify');

      } else if (mode === 'login') {
        const res = await axios.post(`${API_BASE_URL}/api/auth/login`, {
          email: formData.email,
          password: formData.password
        });
        localStorage.setItem('token', res.data.access_token);
        if (res.data.refresh_token) localStorage.setItem('refresh_token', res.data.refresh_token);
        onAuthSuccess();

      } else if (mode === 'verify') {
        const res = await axios.post(`${API_BASE_URL}/api/auth/verify-otp`, {
          email: formData.email,
          otp_code: formData.otp_code
        });
        localStorage.setItem('token', res.data.access_token);
        if (res.data.refresh_token) localStorage.setItem('refresh_token', res.data.refresh_token);
        setMessage('Email verified! Logging you in...');
        onAuthSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Google OAuth (real flow via @react-oauth/google) ─────────────────────
  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setOauthLoading('google');
      setError('');
      try {
        const res = await axios.post(`${API_BASE_URL}/api/auth/google`, {
          access_token: tokenResponse.access_token
        });
        localStorage.setItem('token', res.data.access_token);
        if (res.data.refresh_token) localStorage.setItem('refresh_token', res.data.refresh_token);
        onAuthSuccess();
      } catch (err) {
        setError(err.response?.data?.detail || 'Google sign-in failed. Please try again.');
      } finally {
        setOauthLoading('');
      }
    },
    onError: () => {
      setError('Google sign-in was cancelled or failed.');
      setOauthLoading('');
    }
  });

  // ── GitHub OAuth (redirect flow) ─────────────────────────────────────────
  const handleGithubLogin = () => {
    setOauthLoading('github');
    const clientID = import.meta.env.VITE_GITHUB_CLIENT_ID || "your_github_client_id";
    const redirectUri = `${API_BASE_URL}/api/auth/github/callback`;
    window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientID}&scope=user:email&redirect_uri=${encodeURIComponent(redirectUri)}`;
  };

  // ── LinkedIn OAuth (redirect flow) ───────────────────────────────────────
  const handleLinkedinLogin = () => {
    setOauthLoading('linkedin');
    const clientID = import.meta.env.VITE_LINKEDIN_CLIENT_ID || "your_linkedin_client_id";
    const redirectUri = encodeURIComponent(`${API_BASE_URL}/api/auth/linkedin/callback`);
    const scope = encodeURIComponent('openid profile email');
    window.location.href = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientID}&redirect_uri=${redirectUri}&scope=${scope}`;
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setError('');
    setMessage('');
  };

  // ── OTP digit inputs (visual split) ──────────────────────────────────────
  const isVerify = mode === 'verify';
  const isSignup = mode === 'signup';
  const isLogin  = mode === 'login';

  const inputClass = (extra = '') =>
    `w-full pl-12 pr-6 py-4 rounded-2xl border transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-sm ${
      isDarkMode
        ? 'bg-slate-800/50 border-white/5 text-white placeholder:text-slate-500'
        : 'bg-slate-50/80 border-slate-200 text-slate-900 placeholder:text-slate-400'
    } ${extra}`;

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-6 relative overflow-hidden transition-colors duration-500 ${
        isDarkMode ? 'bg-[#020617]' : 'bg-[#F7F7FF]'
      }`}
    >
      {/* ── Animated background blobs ── */}
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full filter blur-[100px] opacity-25 animate-blob"
        style={{ background: 'radial-gradient(circle, #6366f1, #8b5cf6)' }} />
      <div className="absolute top-[20%] right-[-5%] w-[400px] h-[400px] rounded-full filter blur-[100px] opacity-20 animate-blob animation-delay-2000"
        style={{ background: 'radial-gradient(circle, #0ea5e9, #6366f1)' }} />
      <div className="absolute bottom-[-10%] left-[20%] w-[450px] h-[450px] rounded-full filter blur-[100px] opacity-15 animate-blob animation-delay-4000"
        style={{ background: 'radial-gradient(circle, #ec4899, #a855f7)' }} />

      {/* ── Card ── */}
      <div className={`relative w-full max-w-[460px] p-10 rounded-[2.5rem] border backdrop-blur-2xl shadow-2xl transition-all duration-500 ${
        isDarkMode
          ? 'bg-slate-900/80 border-white/8 shadow-black/50'
          : 'bg-white/85 border-[#27187E]/8 shadow-[#27187E]/10'
      }`}>
        {/* ── Gradient top accent ── */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80" />

        {/* ── Header ── */}
        <div className="text-center mb-8 pt-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5 shadow-lg bg-gradient-to-br from-indigo-500 to-purple-600">
            <ShieldCheck size={28} className="text-white" strokeWidth={2} />
          </div>
          <h2 className={`text-3xl font-black tracking-tight mb-2 ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>
            {isLogin ? 'Welcome Back' : isSignup ? 'Join Flownotic' : 'Verify Your Email'}
          </h2>
          <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {isLogin
              ? 'Sign in to continue your journey.'
              : isSignup
              ? 'Create an account and start building.'
              : `Enter the 6-digit code sent to ${formData.email || 'your email'}.`}
          </p>
        </div>

        {/* ── Error / Success banners ── */}
        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm flex items-start gap-3 animate-shake">
            <AlertCircle size={17} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {message && (
          <div className="mb-5 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm flex items-start gap-3">
            <CheckCircle size={17} className="shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>
        )}

        {/* ── OAuth Buttons (only on login/signup) ── */}
        {!isVerify && (
          <>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {/* Google */}
              <button
                id="btn-google-oauth"
                type="button"
                onClick={() => { setOauthLoading('google'); handleGoogleLogin(); }}
                disabled={!!oauthLoading}
                className={`group flex flex-col items-center justify-center gap-1.5 py-3.5 px-3 rounded-2xl border transition-all duration-200 hover:-translate-y-1 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed ${
                  isDarkMode
                    ? 'border-white/8 bg-slate-800/60 hover:bg-slate-800 hover:border-white/15'
                    : 'border-slate-200 bg-white hover:shadow-slate-200'
                }`}
              >
                {oauthLoading === 'google' ? (
                  <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <GoogleIcon />
                )}
                <span className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Google
                </span>
              </button>

              {/* GitHub */}
              <button
                id="btn-github-oauth"
                type="button"
                onClick={handleGithubLogin}
                disabled={!!oauthLoading}
                className={`group flex flex-col items-center justify-center gap-1.5 py-3.5 px-3 rounded-2xl border transition-all duration-200 hover:-translate-y-1 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed ${
                  isDarkMode
                    ? 'border-white/8 bg-slate-800/60 hover:bg-slate-800 hover:border-white/15'
                    : 'border-slate-200 bg-white hover:shadow-slate-200'
                }`}
              >
                {oauthLoading === 'github' ? (
                  <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Github size={20} className={isDarkMode ? 'text-white' : 'text-slate-800'} />
                )}
                <span className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  GitHub
                </span>
              </button>

              {/* LinkedIn */}
              <button
                id="btn-linkedin-oauth"
                type="button"
                onClick={handleLinkedinLogin}
                disabled={!!oauthLoading}
                className={`group flex flex-col items-center justify-center gap-1.5 py-3.5 px-3 rounded-2xl border transition-all duration-200 hover:-translate-y-1 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed ${
                  isDarkMode
                    ? 'border-white/8 bg-slate-800/60 hover:bg-slate-800 hover:border-white/15'
                    : 'border-slate-200 bg-white hover:shadow-slate-200'
                }`}
              >
                {oauthLoading === 'linkedin' ? (
                  <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <LinkedInIcon />
                )}
                <span className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  LinkedIn
                </span>
              </button>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4 mb-6">
              <div className={`h-px flex-1 ${isDarkMode ? 'bg-white/8' : 'bg-slate-200'}`} />
              <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                or with email
              </span>
              <div className={`h-px flex-1 ${isDarkMode ? 'bg-white/8' : 'bg-slate-200'}`} />
            </div>
          </>
        )}

        {/* ── Form ── */}
        <form onSubmit={handleLocalSubmit} className="space-y-4">
          {/* Signup-only fields */}
          {isSignup && (
            <>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text" name="full_name" placeholder="Full Name"
                  required autoComplete="name"
                  className={inputClass()}
                  onChange={handleChange} value={formData.full_name}
                />
              </div>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text" name="username" placeholder="Username (optional)"
                  autoComplete="username"
                  className={inputClass()}
                  onChange={handleChange} value={formData.username}
                />
              </div>
            </>
          )}

          {/* Email + Password (login/signup) */}
          {!isVerify && (
            <>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="email" name="email" placeholder="Email Address"
                  required autoComplete="email"
                  className={inputClass()}
                  onChange={handleChange} value={formData.email}
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password" placeholder="Password"
                  required autoComplete={isSignup ? 'new-password' : 'current-password'}
                  className={inputClass('pr-14')}
                  onChange={handleChange} value={formData.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-500 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {isSignup && <PasswordStrength password={formData.password} />}
            </>
          )}

          {/* OTP input */}
          {isVerify && (
            <div className="relative">
              <input
                type="text" name="otp_code"
                placeholder="• • • • • •"
                maxLength={6} required
                className={`w-full text-center text-4xl tracking-[0.6em] font-black py-6 rounded-2xl border transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                  isDarkMode
                    ? 'bg-slate-800/50 border-white/5 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
                onChange={handleChange} value={formData.otp_code}
              />
            </div>
          )}


          {/* Forgot Password (login only) */}
          {isLogin && (
            <div className="flex justify-end -mt-1">
              <button
                type="button"
                className={`text-xs font-bold transition-colors ${
                  isDarkMode ? 'text-indigo-400 hover:text-indigo-300' : 'text-[#27187E] hover:text-[#2872A1]'
                }`}
              >
                Forgot password?
              </button>
            </div>
          )}

          {/* Submit */}
          <button
            id="btn-auth-submit"
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all transform active:scale-95 flex items-center justify-center gap-3 shadow-xl mt-2 ${
              isDarkMode
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 shadow-indigo-600/25'
                : 'bg-gradient-to-r from-[#27187E] to-[#2872A1] text-white hover:from-[#2872A1] hover:to-[#27187E] shadow-[#27187E]/25'
            } ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-0.5'}`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                {isLogin ? 'Sign In' : isSignup ? 'Create Account' : 'Verify Code'}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* ── Mode switcher ── */}
        <div className="mt-8 text-center space-y-4">
          {isVerify ? (
            <button
              onClick={() => switchMode('login')}
              className={`text-xs font-bold transition-colors ${
                isDarkMode ? 'text-indigo-400 hover:text-white' : 'text-[#27187E] hover:text-[#2872A1]'
              }`}
            >
              ← Back to sign in
            </button>
          ) : (
            <>
              <p className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
                <button
                  onClick={() => switchMode(isLogin ? 'signup' : 'login')}
                  className={`font-black transition-colors ${
                    isDarkMode ? 'text-indigo-400 hover:text-white' : 'text-[#27187E] hover:text-[#2872A1]'
                  }`}
                >
                  {isLogin ? 'Sign up free' : 'Sign in'}
                </button>
              </p>
              
              <div className={`h-px w-8 mx-auto ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`} />
              
              <p className={`text-[11px] font-bold ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                Representing an organization?{' '}
                <button
                  onClick={() => navigate('/auth/register-community')}
                  className={`font-black uppercase tracking-tighter ${
                    isDarkMode ? 'text-indigo-400 hover:text-white' : 'text-[#27187E] hover:text-[#2872A1]'
                  }`}
                >
                  Register Community
                </button>
              </p>
            </>
          )}
        </div>

        {/* ── Security note ── */}
        <div className={`mt-6 pt-5 border-t flex items-center justify-center gap-2 ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
          <ShieldCheck size={13} className={isDarkMode ? 'text-slate-500' : 'text-slate-400'} />
          <p className={`text-[10px] font-medium ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            Secured with OAuth 2.0 &middot; Your data is encrypted & never shared
          </p>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0%   { transform: translate(0px,   0px) scale(1); }
          33%  { transform: translate(40px, -60px) scale(1.15); }
          66%  { transform: translate(-30px, 30px) scale(0.9); }
          100% { transform: translate(0px,   0px) scale(1); }
        }
        .animate-blob { animation: blob 9s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%       { transform: translateX(-6px); }
          40%       { transform: translateX(6px); }
          60%       { transform: translateX(-4px); }
          80%       { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.5s ease-in-out; }
      `}</style>
    </div>
  );
};

export default AuthPage;
