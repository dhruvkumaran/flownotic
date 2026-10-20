/**
 * OAuthCallbackPage.jsx
 *
 * This page handles the redirect from GitHub / LinkedIn OAuth flows.
 * The backend redirects to /auth/callback?token=<jwt> after successful auth.
 * We extract the token, store it, and navigate to the workspace.
 */
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, AlertCircle } from 'lucide-react';

export default function OAuthCallbackPage({ onAuthSuccess, isDarkMode }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    const token        = searchParams.get('token');
    const refreshToken = searchParams.get('refresh_token');
    const err          = searchParams.get('error');

    if (token) {
      localStorage.setItem('token', token);
      if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
      onAuthSuccess();
    } else if (err) {
      // Bounce the error directly to AuthPage to handle displaying the banner
      navigate(`/auth?error=${err}`, { replace: true });
    } else {
      navigate('/auth');
    }
  }, [searchParams, navigate, onAuthSuccess]);

  const bg = isDarkMode ? 'bg-[#020617] text-white' : 'bg-[#F7F7FF] text-[#27187E]';

  return (
    <div className={`min-h-screen flex items-center justify-center ${bg}`}>
      <div className="flex flex-col items-center gap-5">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping" />
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xl">
            <ShieldCheck size={28} className="text-white" />
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-xl font-black tracking-tight mb-1">Signing you in...</h2>
          <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Verifying your credentials. Please wait.
          </p>
        </div>
      </div>
    </div>
  );
}
