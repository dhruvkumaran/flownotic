import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';

// The expected values constraint for role_type
const ROLE_OPTIONS = [
  { id: 'high_school', label: 'High School Student' },
  { id: 'undergrad_general', label: 'Undergraduate (General)' },
  { id: 'cs_developer', label: 'CS / Software Developer' },
  { id: 'freelancer', label: 'Freelancer' },
  { id: 'corporate', label: 'Corporate Professional' }
];

export default function Onboarding() {
  const navigate = useNavigate();
  const { completeOnboarding, user } = useAuthStore();
  
  const [selectedRole, setSelectedRole] = useState('cs_developer');
  const [preferences, setPreferences] = useState({
    show_finance_tracker: false,
    show_sleep_tracker: false,
    show_job_feed: true,
    pomodoro_work_time: 50,
    pomodoro_break_time: 10
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    // Call the store action to perform API handshake
    const res = await completeOnboarding({
      role_type: selectedRole,
      ...preferences
    });
    
    setIsSubmitting(false);
    
    if (res.success) {
      navigate('/workspace');
    } else {
      setError(res.error || 'Failed to complete onboarding');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-900 text-white">
      <div className="w-full max-w-lg p-8 bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl">
        <h1 className="text-2xl font-black mb-2 text-center">Welcome, {user?.full_name || user?.username || 'Explorer'}!</h1>
        <p className="text-slate-400 text-center mb-8">Let's set up your workspace foundation.</p>
        
        {error && (
          <div className="p-3 mb-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Role Selection */}
          <div className="space-y-3">
            <label className="text-sm font-bold uppercase tracking-widest text-slate-400">Your Current Role</label>
            <select 
              value={selectedRole} 
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 outline-none focus:border-indigo-500"
            >
              {ROLE_OPTIONS.map(role => (
                <option key={role.id} value={role.id}>{role.label}</option>
              ))}
            </select>
            <p className="text-xs text-slate-500 italic">This helps customize your starting experience.</p>
          </div>

          {/* Pomodoro Preferences */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400 block mb-2">Focus Time (min)</label>
              <input 
                type="number" 
                value={preferences.pomodoro_work_time} 
                onChange={e => setPreferences({...preferences, pomodoro_work_time: parseInt(e.target.value) || 25})} 
                className="w-full p-2 rounded-xl bg-slate-900 border border-slate-700 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400 block mb-2">Break Time (min)</label>
              <input 
                type="number" 
                value={preferences.pomodoro_break_time} 
                onChange={e => setPreferences({...preferences, pomodoro_break_time: parseInt(e.target.value) || 5})} 
                className="w-full p-2 rounded-xl bg-slate-900 border border-slate-700 outline-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full py-4 mt-6 rounded-xl bg-indigo-600 font-black text-sm uppercase tracking-widest text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 disabled:opacity-50"
          >
            {isSubmitting ? 'Building Workspace...' : 'Initialize Workspace'}
          </button>
        </form>
      </div>
    </div>
  );
}
