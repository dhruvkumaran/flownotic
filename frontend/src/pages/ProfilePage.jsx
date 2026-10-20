import React, { useState, useEffect, useRef } from 'react';
import {
  User, Shield, Bell, CreditCard, Database, Settings,
  Camera, Eye, EyeOff, Save, Trash2, Download, LogOut,
  Github, Linkedin, Globe, Lock, Unlock, Sun, Moon, Monitor,
  CheckCircle, XCircle, AlertTriangle, ChevronRight, Copy,
  Briefcase, GraduationCap, Code2, Building2, Timer,
  ToggleLeft, ToggleRight, Crown, Zap, Star, ArrowLeft,
  RefreshCw, Mail, Smartphone, Key, BrainCircuit,
  Layout, ExternalLink, History, Award, Github as GithubIcon,
} from 'lucide-react';

import api from '../api/axios';
import useAuthStore from '../store/useAuthStore';
import SubscriptionTab from '../components/profile/SubscriptionTab';

const AVATARS = [
  // Humanoid Styles
  ...Array.from({ length: 15 }, (_, i) => `https://api.dicebear.com/7.x/avataaars/svg?seed=P${i + 1}`),
  ...Array.from({ length: 15 }, (_, i) => `https://api.dicebear.com/7.x/lorelei/svg?seed=L${i + 1}`),
  ...Array.from({ length: 15 }, (_, i) => `https://api.dicebear.com/7.x/personas/svg?seed=Per${i + 1}`),
  ...Array.from({ length: 15 }, (_, i) => `https://api.dicebear.com/7.x/notionists/svg?seed=N${i + 1}`),
  
  // Fun/Toon Styles
  ...Array.from({ length: 15 }, (_, i) => `https://api.dicebear.com/7.x/toon-simple/svg?seed=T${i + 1}`),
  ...Array.from({ length: 15 }, (_, i) => `https://api.dicebear.com/7.x/croodles/svg?seed=C${i + 1}`),
  
  // Tech/Abstract Styles
  ...Array.from({ length: 15 }, (_, i) => `https://api.dicebear.com/7.x/bottts/svg?seed=B${i + 1}`),
  ...Array.from({ length: 15 }, (_, i) => `https://api.dicebear.com/7.x/pixel-art/svg?seed=Pix${i + 1}`),
  
  // Fun/Iconic Styles
  ...Array.from({ length: 15 }, (_, i) => `https://api.dicebear.com/7.x/thumbs/svg?seed=Th${i + 1}`),
  ...Array.from({ length: 15 }, (_, i) => `https://api.dicebear.com/7.x/rings/svg?seed=R${i + 1}`),
];

const ROLE_DISPLAY = {
  'high_school':       'High School Student',
  'undergrad_general': 'Undergrad / Student',
  'cs_developer':      'CS / Software Developer',
  'freelancer':        'Freelancer / Indie',
  'corporate':         'Corporate / Pro'
};

const ROLE_COLORS = {
  'high_school':       'emerald',
  'undergrad_general': 'indigo',
  'cs_developer':      'amber',
  'freelancer':        'amber',
  'corporate':         'blue'
};

const ROLE_DESCRIPTIONS = {
  'high_school':       'Focuses on core subjects, exam preparation, and beginner skill trees.',
  'undergrad_general': 'Tailored for university students with advanced academic roadmaps and internship tracking.',
  'cs_developer':      'Enables GitHub Sync, Project Flow, and the Job Feed for professional engineers.',
  'freelancer':        'Includes project management tools, finance tracking, and client delivery timelines.',
  'corporate':         'Optimized for career growth, management roadmaps, and industry networking.'
};

// ── Tiny helpers ──────────────────────────────────────────────────────────────
const Toast = ({ toast }) => {
  if (!toast) return null;
  const colors = {
    success: 'bg-emerald-500',
    error:   'bg-rose-500',
    info:    'bg-indigo-500',
  };
  return (
    <div className={`fixed bottom-6 right-6 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl text-white font-bold text-sm shadow-2xl shadow-black/40 animate-slide-up ${colors[toast.type] || colors.info}`}>
      {toast.type === 'success' && <CheckCircle size={16} />}
      {toast.type === 'error'   && <XCircle size={16} />}
      {toast.type === 'info'    && <AlertTriangle size={16} />}
      {toast.message}
    </div>
  );
};

const SectionCard = ({ children, className = '' }) => (
  <div className={`rounded-2xl border p-6 ${className}`}>{children}</div>
);

const SectionTitle = ({ icon, title, subtitle, headingCls, mutedCls }) => (
  <div className="mb-6 flex items-start gap-3">
    <div className="mt-0.5 opacity-70">{icon}</div>
    <div>
      <h2 className={`text-base font-black tracking-tight ${headingCls}`}>{title}</h2>
      {subtitle && <p className={`text-xs mt-0.5 ${mutedCls}`}>{subtitle}</p>}
    </div>
  </div>
);

const Toggle = ({ checked, onChange, isDarkMode }) => (
  <button
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${checked ? 'bg-indigo-600' : isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`}
  >
    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
  </button>
);

const FieldRow = ({ label, children, hint, isDarkMode }) => (
  <div className="flex flex-col sm:flex-row sm:items-center gap-3 py-4 border-b last:border-0"
       style={{ borderColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(39,24,126,0.07)' }}>
    <div className="sm:w-48 shrink-0">
      <div className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{label}</div>
      {hint && <div className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>{hint}</div>}
    </div>
    <div className="flex-1">{children}</div>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────

export default function ProfilePage({ isDarkMode, toggleDarkMode, setTheme, onLogout, onGoBack }) {
  const [activeSection, setActiveSection] = useState('identity');
  const [profile, setProfile]             = useState(null);
  const [loading, setLoading]             = useState(true);
  const [saving, setSaving]               = useState(false);
  const [toast, setToast]                 = useState(null);
  const toastTimer = useRef(null);

  // Form states
  const [form, setForm]         = useState({});
  const [pwForm, setPwForm]     = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [showPw, setShowPw]     = useState({ current: false, new: false, confirm: false });
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const { activeWorkspace, updateActiveWorkspaceSettings } = useAuthStore();

  // ── Style tokens ────────────────────────────────────────────────────────────
  const bg      = isDarkMode ? 'bg-[#020617]'        : 'bg-[#F0F4F8]';
  const cardBg  = isDarkMode ? 'bg-slate-900/70 border-white/5 backdrop-blur-sm' : 'bg-white border-[#27187E]/10 shadow-sm';
  const headingCls = `font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`;
  const mutedCls   = `${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`;
  const inputCls   = `w-full px-4 py-2.5 rounded-xl text-sm font-medium border outline-none transition-all ${
    isDarkMode
      ? 'bg-slate-800 border-white/10 text-white placeholder:text-slate-600 focus:border-indigo-500/60'
      : 'bg-slate-50 border-[#27187E]/15 text-slate-900 placeholder:text-slate-400 focus:border-[#27187E]/40'
  }`;
  const btnPrimary = `px-5 py-2.5 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all active:scale-95 text-white shadow-lg ${
    isDarkMode ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-[#27187E] hover:bg-[#2872A1]'
  }`;
  const btnDanger = `px-5 py-2.5 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all active:scale-95 bg-rose-600 hover:bg-rose-500 text-white shadow-lg`;
  const btnGhost  = `px-5 py-2.5 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all active:scale-95 border ${
    isDarkMode ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-[#27187E]/15 text-slate-500 hover:bg-slate-50'
  }`;

  // ── Toast helper ────────────────────────────────────────────────────────────
  const showToast = (message, type = 'success') => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  };

  // ── Fetch profile ───────────────────────────────────────────────────────────
  useEffect(() => {
    api.get('/api/profile/')
      .then(res => {
        const data = res.data;
        setProfile(data);
        setForm(data);
        setLoading(false);
        // Sync theme with global app state on load
        if (data.theme) setTheme(data.theme);
      })
      .catch(() => { showToast('Failed to load profile.', 'error'); setLoading(false); });
  }, []);

  // Update global theme immediately when form value changes (preview effect)
  useEffect(() => {
    if (form.theme) setTheme(form.theme);
  }, [form.theme]);

  const handleFormChange = (key, value) => setForm(f => ({ ...f, [key]: value }));

  // ── Save profile ────────────────────────────────────────────────────────────
  const saveProfile = async (fields) => {
    setSaving(true);
    try {
      await api.patch('/api/profile/', fields);
      setProfile(f => ({ ...f, ...fields }));
      showToast('Changes saved!', 'success');
    } catch (e) {
      showToast(e.response?.data?.detail || e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // ── Change password ─────────────────────────────────────────────────────────
  const changePassword = async () => {
    if (pwForm.new_password !== pwForm.confirm_password) {
      return showToast('Passwords do not match', 'error');
    }
    if (pwForm.new_password.length < 8) {
      return showToast('Password must be at least 8 characters', 'error');
    }
    setSaving(true);
    try {
      await api.post('/api/profile/change-password', { 
        current_password: pwForm.current_password, 
        new_password: pwForm.new_password 
      });
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
      showToast('Password changed!', 'success');
    } catch (e) {
      showToast(e.response?.data?.detail || e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // ── Export data ─────────────────────────────────────────────────────────────
  const exportData = async () => {
    try {
      const res = await api.get('/api/profile/export-data', { responseType: 'blob' });
      const url  = URL.createObjectURL(res.data);
      const a    = document.createElement('a'); a.href = url; a.download = 'flownotic_data.json'; a.click();
      URL.revokeObjectURL(url);
      showToast('Download started!', 'success');
    } catch {
      showToast('Export failed', 'error');
    }
  };

  // ── Delete account ──────────────────────────────────────────────────────────
  const deleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') return showToast('Type DELETE to confirm', 'error');
    try {
      await api.delete('/api/profile/delete-account', { data: { confirmation: 'DELETE' } });
      localStorage.removeItem('token');
      localStorage.removeItem('refresh_token');
      onLogout();
    } catch (e) {
      showToast(e.response?.data?.detail || e.message, 'error');
    }
  };

  const handlePushToggle = (checked) => {
    if (checked) {
      if (!("Notification" in window)) {
        return showToast("Browser doesn't support notifications", "error");
      }
      Notification.requestPermission().then((perm) => {
        if (perm === "granted") {
          handleFormChange("notifications_push", true);
          showToast("Push notifications granted!", "success");
        } else {
          handleFormChange("notifications_push", false);
          showToast("Permission denied", "error");
        }
      });
    } else {
      handleFormChange("notifications_push", false);
    }
  };

  // ── Sidebar nav ─────────────────────────────────────────────────────────────
  const navItems = [
    { id: 'identity',      icon: <User size={16} />,       label: 'Profile' },
    { id: 'workspace',     icon: <Settings size={16} />,   label: 'Workspace' },
    { id: 'security',      icon: <Shield size={16} />,     label: 'Security' },
    { id: 'notifications', icon: <Bell size={16} />,       label: 'Notifications' },
    { id: 'billing',       icon: <CreditCard size={16} />, label: 'Billing' },
    { id: 'data',          icon: <Database size={16} />,   label: 'Data & Privacy' },
  ];

  const roles = [
    { id: 'high_school',       label: 'High School',      icon: <GraduationCap size={18} />, color: 'emerald' },
    { id: 'undergrad_general', label: 'Undergrad',        icon: <Star size={18} />,          color: 'indigo'  },
    { id: 'cs_developer',      label: 'Software Dev',     icon: <Code2 size={18} />,         color: 'amber'   },
    { id: 'freelancer',        label: 'Freelancer',       icon: <Briefcase size={18} />,     color: 'amber'   },
    { id: 'corporate',         label: 'Corporate',        icon: <Building2 size={18} />,     color: 'blue'    },
  ];

  const planColors = { free: 'text-slate-400', basic: 'text-indigo-400', premium: 'text-amber-400' };
  const planBadges = { free: 'Free', basic: 'Basic', premium: 'Premium ✦' };

  if (loading) {
    return (
      <div className={`flex h-screen items-center justify-center ${bg}`}>
        <div className="flex flex-col items-center gap-4">
          <div className={`w-10 h-10 rounded-xl animate-pulse ${isDarkMode ? 'bg-indigo-600/30' : 'bg-[#27187E]/20'}`} />
          <p className={`text-xs font-black uppercase tracking-widest ${mutedCls}`}>Loading profile…</p>
        </div>
      </div>
    );
  }

  // ── Section renders ─────────────────────────────────────────────────────────

  const renderIdentity = () => {
    const roleId = form.active_role || 'undergrad_general';
    const roleLabel = ROLE_DISPLAY[roleId] || 'Member';
    const roleColor = ROLE_COLORS[roleId] || 'indigo';
    const flagGlow = roleColor === 'emerald' ? 'bg-emerald-400' : roleColor === 'amber' ? 'bg-amber-400' : 'bg-indigo-400';
    
    const roleGlow = {
      emerald: isDarkMode ? 'shadow-[0_0_15px_rgba(16,185,129,0.3)] bg-emerald-500/10 text-emerald-400' : 'shadow-[0_0_12px_rgba(16,185,129,0.2)] bg-emerald-50 text-emerald-600',
      indigo:  isDarkMode ? 'shadow-[0_0_15px_rgba(99,102,241,0.3)]  bg-indigo-500/10  text-indigo-400'  : 'shadow-[0_0_12px_rgba(99,102,241,0.2)]  bg-indigo-50  text-indigo-600',
      amber:   isDarkMode ? 'shadow-[0_0_15px_rgba(245,158,11,0.3)]  bg-amber-500/10   text-amber-400'   : 'shadow-[0_0_12px_rgba(245,158,11,0.2)]  bg-amber-50   text-amber-600',
      blue:    isDarkMode ? 'shadow-[0_0_15px_rgba(59,130,246,0.3)]  bg-blue-500/10    text-blue-400'    : 'shadow-[0_0_12px_rgba(59,130,246,0.2)]  bg-blue-50    text-blue-600',
    }[roleColor];

    const bannerBg = isDarkMode 
      ? 'bg-slate-900 border-white/5' 
      : 'bg-slate-100 border-slate-200';

    return (
      <div className="space-y-6">
        {/* Profile Card Header */}
        <div className={`overflow-hidden rounded-[32px] border relative ${cardBg}`}>
          {/* Cover Banner */}
          <div className={`h-32 w-full relative overflow-hidden ${bannerBg} border-b flex items-center justify-center`}>
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="grid grid-cols-12 h-full">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className={`border-r ${isDarkMode ? 'border-white/10' : 'border-slate-300'}`} />
                ))}
              </div>
            </div>
            {roleId === 'cs_developer' && <Code2 size={80} className={`${isDarkMode ? 'text-white' : 'text-slate-300'} opacity-20 rotate-12`} />}
            {roleId === 'high_school' && <GraduationCap size={80} className={`${isDarkMode ? 'text-white' : 'text-slate-300'} opacity-20 -rotate-12`} />}
          </div>

          <div className="px-8 pb-8 -mt-12 relative flex flex-col md:flex-row md:items-end gap-6">
            {/* Avatar */}
            <div className="relative shrink-0 group">
              <div className={`w-32 h-32 rounded-3xl p-1 flex items-center justify-center shadow-2xl overflow-hidden ring-4 ${isDarkMode ? 'ring-slate-950 bg-slate-800' : 'ring-white bg-slate-50'}`}>
                <div className={`w-full h-full rounded-2xl flex items-center justify-center text-4xl overflow-hidden bg-gradient-to-br ${isDarkMode ? 'from-indigo-600 to-purple-700' : 'from-[#27187E] to-[#2872A1]'}`}>
                  {form.avatar_url ? (
                    <img src={form.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white font-black">{(form.full_name || form.username || '?')[0].toUpperCase()}</span>
                  )}
                </div>
              </div>
              <button 
                onClick={() => setShowAvatarPicker(true)}
                className={`absolute bottom-2 right-2 w-10 h-10 rounded-2xl flex items-center justify-center shadow-xl transition-all scale-100 hover:scale-110 active:scale-95 ${isDarkMode ? 'bg-indigo-600 text-white' : 'bg-[#27187E] text-white'}`}>
                <Camera size={18} />
              </button>
            </div>

            {/* Name + Badge */}
            <div className="flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className={`text-3xl font-black ${headingCls}`}>{form.full_name || form.username || 'Unnamed User'}</h1>
                <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${roleGlow}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${flagGlow}`} />
                  {roleLabel}
                </div>
              </div>
              <p className={`text-base font-medium mt-1 ${mutedCls}`}>@{form.username || 'guest'}</p>
            </div>
          </div>
        </div>

        {/* Analytics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Focus Hours', value: form.stats?.total_focus_hours || '0', icon: <Timer size={18} />, color: 'indigo' },
            { label: 'Nodes',  value: form.stats?.nodes_completed || '0', icon: <Zap size={18} />, color: 'amber' },
            { label: 'Projects',   value: form.stats?.active_projects || '0', icon: <Briefcase size={18} />, color: 'emerald' },
          ].map((s, i) => (
            <div key={i} className={`p-6 rounded-[24px] border border-white/5 relative overflow-hidden group transition-all hover:-translate-y-1 ${cardBg}`}>
              <div className={`absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity rotate-12`}>
                {React.cloneElement(s.icon, { size: 100 })}
              </div>
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2.5 rounded-xl ${
                  s.color === 'indigo' ? (isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600') :
                  s.color === 'amber' ? (isDarkMode ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-600') :
                  (isDarkMode ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600')
                }`}>
                  {s.icon}
                </div>
                <span className={`text-[11px] font-black uppercase tracking-widest ${mutedCls}`}>{s.label}</span>
              </div>
              <div className={`text-3xl font-black ${headingCls}`}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Basic Info */}
        <SectionCard className={cardBg}>
          <SectionTitle icon={<User size={16} />} title="Core Identity" subtitle="Fundamental profile details" headingCls={headingCls} mutedCls={mutedCls} />
          <div className="space-y-1">
            <FieldRow label="Full Name" isDarkMode={isDarkMode}>
              <input className={inputCls} value={form.full_name || ''} onChange={e => handleFormChange('full_name', e.target.value)} placeholder="Your full name" />
            </FieldRow>
            <FieldRow label="Username" hint="@handle" isDarkMode={isDarkMode}>
              <input className={inputCls} value={form.username || ''} onChange={e => handleFormChange('username', e.target.value)} placeholder="username" />
            </FieldRow>
            <FieldRow label="Headline" hint="Brief tagline" isDarkMode={isDarkMode}>
              <input className={inputCls} value={form.headline || ''} onChange={e => handleFormChange('headline', e.target.value)} placeholder="e.g. Full-Stack Engineer · Open to Work" />
            </FieldRow>
            <FieldRow label="Bio" isDarkMode={isDarkMode}>
              <textarea rows={3} className={`${inputCls} resize-none`} value={form.bio || ''} onChange={e => handleFormChange('bio', e.target.value)} placeholder="A few sentences about yourself…" />
            </FieldRow>
          </div>
          <div className="mt-6 flex justify-end">
            <button className={btnPrimary} onClick={() => saveProfile({ full_name: form.full_name, username: form.username, headline: form.headline, bio: form.bio })} disabled={saving}>
              {saving ? <RefreshCw size={12} className="animate-spin mr-1 inline" /> : null}
              Update Basic Info
            </button>
          </div>
        </SectionCard>

        {/* Social Presence */}
        <SectionCard className={cardBg}>
          <SectionTitle icon={<Globe size={16} />} title="Social & Presence" subtitle="Where people can find you" headingCls={headingCls} mutedCls={mutedCls} />
          <div className="space-y-1">
            <FieldRow label="Portfolio" isDarkMode={isDarkMode}>
              <input className={inputCls} value={form.portfolio_url || ''} onChange={e => handleFormChange('portfolio_url', e.target.value)} placeholder="https://yoursite.com" />
            </FieldRow>
            <FieldRow label="GitHub" isDarkMode={isDarkMode}>
              <input className={inputCls} value={form.github_url || ''} onChange={e => handleFormChange('github_url', e.target.value)} placeholder="https://github.com/username" />
            </FieldRow>
            <FieldRow label="LinkedIn" isDarkMode={isDarkMode}>
              <input className={inputCls} value={form.linkedin_url || ''} onChange={e => handleFormChange('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/username" />
            </FieldRow>
          </div>
          <div className="mt-6 flex justify-end">
            <button className={btnPrimary} onClick={() => saveProfile({ portfolio_url: form.portfolio_url, github_url: form.github_url, linkedin_url: form.linkedin_url })} disabled={saving}>
              Save Links
            </button>
          </div>
        </SectionCard>

        {/* Skills Section */}
        <SectionCard className={cardBg}>
          <SectionTitle icon={<Award size={16} />} title="Top Skills" subtitle="Highlight up to 5 core competencies" headingCls={headingCls} mutedCls={mutedCls} />
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(form.skills || []).map((skill, i) => (
                <div key={i} className={`group relative px-4 py-2 rounded-xl text-xs font-bold border ${isDarkMode ? 'bg-slate-800/50 border-white/5 text-slate-300' : 'bg-white border-slate-200 text-slate-700'}`}>
                  {skill}
                  <button onClick={() => {
                    const newSkills = [...(form.skills || [])];
                    newSkills.splice(i, 1);
                    handleFormChange('skills', newSkills);
                  }} className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity hover:text-rose-500">
                    <XCircle size={12} className="inline mb-0.5" />
                  </button>
                </div>
              ))}
              {(form.skills || []).length < 5 && (
                <div className="flex gap-2">
                  <input className={`${inputCls} py-2 w-32`} placeholder="New Skill..." onKeyDown={e => {
                    if (e.key === 'Enter' && e.target.value.trim()) {
                      const newSkills = [...(form.skills || []), e.target.value.trim()];
                      handleFormChange('skills', newSkills);
                      e.target.value = '';
                    }
                  }} />
                  <div className={`text-[10px] self-center ${mutedCls}`}>{(form.skills || []).length}/5</div>
                </div>
              )}
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button className={btnPrimary} onClick={() => saveProfile({ skills: form.skills })} disabled={saving}>Save Skills</button>
          </div>
        </SectionCard>

        {/* Experience Section */}
        <SectionCard className={cardBg}>
          <SectionTitle icon={<Briefcase size={16} />} title="Experience" subtitle="Brief summary of your professional journey" headingCls={headingCls} mutedCls={mutedCls} />
          <div className="space-y-1">
            <FieldRow label="Career Summary" isDarkMode={isDarkMode}>
              <textarea rows={4} className={`${inputCls} resize-none`} value={form.experience || ''} onChange={e => handleFormChange('experience', e.target.value)} placeholder="Describe your previous roles, projects, or achievements…" />
            </FieldRow>
          </div>
          <div className="mt-6 flex justify-end">
            <button className={btnPrimary} onClick={() => saveProfile({ experience: form.experience })} disabled={saving}>
              {saving ? <RefreshCw size={12} className="animate-spin mr-1 inline" /> : null}
              Update Experience
            </button>
          </div>
        </SectionCard>

        {/* Visibility */}
        <SectionCard className={cardBg}>
          <SectionTitle icon={<Eye size={16} />} title="Profile Visibility" subtitle="Control who can see your profile" headingCls={headingCls} mutedCls={mutedCls} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            {[
              { id: 'public',     label: 'Public',           icon: <Globe size={16} />,    desc: 'Anyone can view' },
              { id: 'private',    label: 'Private',          icon: <Lock size={16} />,     desc: 'Only you' },
              { id: 'recruiters', label: 'Recruiters Only',  icon: <Briefcase size={16} />, desc: 'Hiring teams' },
            ].map(v => (
              <button key={v.id} onClick={() => handleFormChange('profile_visibility', v.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  form.profile_visibility === v.id
                    ? (isDarkMode ? 'border-indigo-500/50 bg-indigo-600/10' : 'border-[#27187E]/40 bg-[#27187E]/5')
                    : (isDarkMode ? 'border-white/5 bg-white/2 hover:border-white/10' : 'border-slate-200 bg-slate-50 hover:border-[#27187E]/20')
                }`}>
                <div className={`mb-2 ${form.profile_visibility === v.id ? (isDarkMode ? 'text-indigo-400' : 'text-[#27187E]') : mutedCls}`}>{v.icon}</div>
                <div className={`text-xs font-black ${form.profile_visibility === v.id ? headingCls : mutedCls}`}>{v.label}</div>
                <div className={`text-[10px] mt-0.5 ${mutedCls}`}>{v.desc}</div>
              </button>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <button className={btnPrimary} onClick={() => saveProfile({ profile_visibility: form.profile_visibility })} disabled={saving}>Save Visibility</button>
          </div>
        </SectionCard>

        {/* Theme */}
        <SectionCard className={cardBg}>
          <SectionTitle icon={<Sun size={16} />} title="App Theme" subtitle="Pick how Flownotic looks" headingCls={headingCls} mutedCls={mutedCls} />
          <FieldRow label="Choose Default Theme" isDarkMode={isDarkMode}>
            <div className="relative group">
              <select value={form.theme || 'system'} onChange={e => handleFormChange('theme', e.target.value)} className={`${inputCls} w-full pl-10 appearance-none cursor-pointer`}>
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
                <option value="system">Follow System</option>
              </select>
              <div className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${mutedCls}`}>
                {form.theme === 'light' ? <Sun size={14} /> : form.theme === 'dark' ? <Moon size={14} /> : <Monitor size={14} />}
              </div>
            </div>
          </FieldRow>
          <div className="mt-4 flex justify-end">
            <button className={btnPrimary} onClick={() => saveProfile({ theme: form.theme })} disabled={saving}>Save Theme</button>
          </div>
        </SectionCard>

        {/* Avatar Modal */}
        {showAvatarPicker && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
            <div className={`max-w-2xl w-full max-h-[85vh] overflow-hidden rounded-[32px] shadow-2xl flex flex-col ${isDarkMode ? 'bg-slate-900 border border-white/5' : 'bg-white'}`}>
              <div className="p-8 border-b border-slate-100 dark:border-white/5 flex items-center justify-between shrink-0">
                <h3 className={`text-2xl font-black ${headingCls}`}>Choose Avatar</h3>
                <button onClick={() => setShowAvatarPicker(false)} className={`p-3 rounded-2xl transition-all ${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'}`}>
                  <XCircle size={24} className={mutedCls} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4 pb-4">
                  {AVATARS.map((url, idx) => (
                    <button key={idx} onClick={() => { handleFormChange('avatar_url', url); setShowAvatarPicker(false); }}
                      className={`relative aspect-square p-1 rounded-2xl border-2 transition-all hover:scale-110 active:scale-95 ${form.avatar_url === url ? (isDarkMode ? 'border-indigo-500 bg-indigo-500/10' : 'border-[#27187E] bg-[#27187E]/5') : (isDarkMode ? 'border-white/5 bg-white/5' : 'border-slate-100 bg-slate-50')}`}>
                      <img src={url} alt={`Avatar ${idx}`} className="w-full h-full rounded-[12px] object-contain" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderWorkspace = () => {
    const explainerText = ROLE_DESCRIPTIONS[form.active_role] || 'Select a role to see its unique features and tools.';

    return (
      <div className="space-y-6">
        {/* Role selector */}
        <SectionCard className={cardBg}>
          <SectionTitle icon={<Briefcase size={16} />} title="Choose your Role" subtitle="Tailors your skill tree, job feed, and AI advisor" headingCls={headingCls} mutedCls={mutedCls} />
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
            {roles.map(r => {
              const colorMap = {
                emerald: isDarkMode ? 'border-emerald-500 bg-emerald-600/10 text-emerald-400' : 'border-emerald-500/60 bg-emerald-50 text-emerald-600',
                indigo:  isDarkMode ? 'border-indigo-500  bg-indigo-600/10  text-indigo-400'  : 'border-indigo-500/60  bg-indigo-50  text-indigo-600',
                amber:   isDarkMode ? 'border-amber-500   bg-amber-600/10   text-amber-400'   : 'border-amber-500/60   bg-amber-50   text-amber-600',
                blue:    isDarkMode ? 'border-blue-500    bg-blue-600/10    text-blue-400'    : 'border-blue-500/60    bg-blue-50    text-blue-600',
              };
              const inactive = isDarkMode ? 'border-white/5 hover:border-white/10 opacity-60' : 'border-slate-200 hover:border-[#27187E]/20 opacity-60';
              const isActive = form.active_role === r.id;
              
              return (
                <button key={r.id} onClick={() => handleFormChange('active_role', r.id)}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${isActive ? colorMap[r.color] + ' border-2 scale-105' : inactive}`}>
                  <div className={isActive ? '' : mutedCls}>{r.icon}</div>
                  <span className={`text-[10px] font-black uppercase tracking-widest text-center ${isActive ? '' : mutedCls}`}>{r.label}</span>
                </button>
              );
            })}
          </div>

          <div className={`p-4 rounded-xl border border-dashed flex items-start gap-3 bg-slate-500/5 ${isDarkMode ? 'border-white/10' : 'border-[#27187E]/10'}`}>
            <div className={`mt-0.5 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>
              <Zap size={14} className="animate-pulse" />
            </div>
            <p className={`text-xs font-medium leading-relaxed italic ${mutedCls}`}>
              {explainerText}
            </p>
          </div>

          <div className="mt-6 flex justify-end">
            <button className={btnPrimary} onClick={() => saveProfile({ active_role: form.active_role })} disabled={saving}>
              Confirm Role Change
            </button>
          </div>
        </SectionCard>

        {/* Focus / Pomodoro */}
        <SectionCard className={cardBg}>
          <SectionTitle icon={<Timer size={16} />} title="Focus Hub (Pomodoro)" subtitle="Customize your focus and break intervals" headingCls={headingCls} mutedCls={mutedCls} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-white/3 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
              <div className="flex items-center justify-between mb-4">
                <label className={`text-[10px] font-black uppercase tracking-widest ${mutedCls}`}>Work Interval</label>
                <span className={`text-sm font-black ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>{activeWorkspace?.pomodoro_work_time || 25}m</span>
              </div>
              <input 
                type="range" min={5} max={90} step={5} 
                className="w-full h-1.5 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                value={activeWorkspace?.pomodoro_work_time || 25} 
                onChange={e => updateActiveWorkspaceSettings({ pomodoro_work_time: Number(e.target.value) })} 
              />
            </div>

            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-white/3 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
              <div className="flex items-center justify-between mb-4">
                <label className={`text-[10px] font-black uppercase tracking-widest ${mutedCls}`}>Break Interval</label>
                <span className={`text-sm font-black ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>{activeWorkspace?.pomodoro_break_time || 5}m</span>
              </div>
              <input 
                type="range" min={1} max={30} step={1} 
                className="w-full h-1.5 bg-emerald-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                value={activeWorkspace?.pomodoro_break_time || 5} 
                onChange={e => updateActiveWorkspaceSettings({ pomodoro_break_time: Number(e.target.value) })} 
              />
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <button 
              className={btnPrimary} 
              onClick={() => saveProfile({ 
                pomodoro_work: activeWorkspace?.pomodoro_work_time, 
                pomodoro_break: activeWorkspace?.pomodoro_break_time 
              })} 
              disabled={saving}
            >
              Update Focus Settings
            </button>
          </div>
        </SectionCard>
      </div>
    );
  };

  const renderSecurity = () => (
    <div className="space-y-6">
      {/* Connected Accounts */}
      <SectionCard className={cardBg}>
        <SectionTitle icon={<Shield size={16} />} title="Connected Accounts" subtitle="Manage your OAuth provider links" headingCls={headingCls} mutedCls={mutedCls} />
        {[
          { 
            id: 'google',   
            label: 'Google',   
            icon: (
              <svg viewBox="0 0 24 24" className="w-5 h-5 flex-shrink-0">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            ),
            connected: profile?.provider === 'google' || profile?.provider === 'local' 
          },
          { 
            id: 'github',   
            label: 'GitHub',   
            icon: <Github size={20} className={isDarkMode ? 'text-white' : 'text-[#181717]'} />, 
            connected: profile?.provider === 'github' 
          },
          { 
            id: 'linkedin', 
            label: 'LinkedIn', 
            icon: (
              <svg viewBox="0 0 448 512" className="w-5 h-5 flex-shrink-0">
                <path fill="#0A66C2" d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z"/>
              </svg>
            ),
            connected: profile?.provider === 'linkedin' 
          },
        ].map(p => (
          <div key={p.id} className="flex items-center justify-between py-3.5 border-b last:border-0"
               style={{ borderColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(39,24,126,0.07)' }}>
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                {p.icon}
              </div>
              <div>
                <div className={`text-sm font-black ${headingCls}`}>{p.label}</div>
                <div className={`text-[10px] flex items-center gap-1.5 ${p.connected ? 'text-emerald-500' : mutedCls}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${p.connected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-400'}`} />
                  {p.connected ? 'Connected' : 'Not connected'}
                </div>
              </div>
            </div>
            <button className={p.connected ? btnGhost : btnPrimary} style={{ fontSize: '10px' }}>
              {p.connected ? 'Disconnect' : 'Connect'}
            </button>
          </div>
        ))}
      </SectionCard>

      {/* Password */}
      {profile?.provider === 'local' && (
        <SectionCard className={cardBg}>
          <SectionTitle icon={<Key size={16} />} title="Change Password" subtitle="Use a strong, unique password" headingCls={headingCls} mutedCls={mutedCls} />
          {[
            { key: 'current_password',  label: 'Current Password',  field: 'current' },
            { key: 'new_password',      label: 'New Password',       field: 'new' },
            { key: 'confirm_password',  label: 'Confirm Password',   field: 'confirm' },
          ].map(f => (
            <FieldRow key={f.key} label={f.label} isDarkMode={isDarkMode}>
              <div className="relative">
                <input
                  type={showPw[f.field] ? 'text' : 'password'}
                  className={inputCls}
                  value={pwForm[f.key]}
                  onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))}
                  placeholder="••••••••"
                />
                <button className={`absolute right-3 top-1/2 -translate-y-1/2 ${mutedCls} hover:opacity-80`}
                  onClick={() => setShowPw(p => ({ ...p, [f.field]: !p[f.field] }))}>
                  {showPw[f.field] ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </FieldRow>
          ))}
          {pwForm.new_password && pwForm.confirm_password && pwForm.new_password !== pwForm.confirm_password && (
            <p className="text-xs text-rose-500 font-bold mt-2">Passwords do not match</p>
          )}
          <div className="mt-4 flex justify-end">
            <button className={btnPrimary} onClick={changePassword} disabled={saving || !pwForm.current_password || !pwForm.new_password}>
              Update Password
            </button>
          </div>
        </SectionCard>
      )}

      {/* Active Sessions */}
      <SectionCard className={cardBg}>
        <SectionTitle icon={<Smartphone size={16} />} title="Active Sessions" subtitle="Devices where you're logged in" headingCls={headingCls} mutedCls={mutedCls} />
        <div className="flex items-center justify-between py-3.5">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
              <Smartphone size={16} className={isDarkMode ? 'text-indigo-400' : 'text-indigo-600'} />
            </div>
            <div>
              <div className={`text-sm font-bold ${headingCls}`}>This device</div>
              <div className={`text-[10px] text-emerald-500 font-bold`}>● Active now</div>
            </div>
          </div>
          <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${isDarkMode ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600'}`}>Current</span>
        </div>
        <div className="mt-4">
          <button className={btnDanger} onClick={onLogout}>Logout All Devices</button>
        </div>
      </SectionCard>
    </div>
  );

  const renderNotifications = () => (
    <div className="space-y-6">
      <SectionCard className={cardBg}>
        <SectionTitle icon={<Mail size={16} />} title="Email Notifications" subtitle="Choose what updates you receive" headingCls={headingCls} mutedCls={mutedCls} />
        {[
          { key: 'notifications_email_progress', label: 'Progress Reports',  desc: 'Weekly skill tree updates' },
          { key: 'notifications_email_jobs',     label: 'Job Alerts',        desc: 'New matched opportunities' },
          { key: 'notifications_email_billing',  label: 'Billing Updates',   desc: 'Invoices and renewals' },
        ].map(o => (
          <div key={o.key} className="flex items-center justify-between py-4 border-b last:border-0"
               style={{ borderColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(39,24,126,0.07)' }}>
            <div>
              <div className={`text-sm font-bold ${headingCls}`}>{o.label}</div>
              <div className={`text-[10px] mt-0.5 ${mutedCls}`}>{o.desc}</div>
            </div>
            <Toggle checked={!!form[o.key]} onChange={v => handleFormChange(o.key, v)} isDarkMode={isDarkMode} />
          </div>
        ))}
        <div className="mt-4 flex justify-end">
          <button className={btnPrimary} onClick={() => saveProfile({
            notifications_email_progress: form.notifications_email_progress,
            notifications_email_jobs: form.notifications_email_jobs,
            notifications_email_billing: form.notifications_email_billing,
          })} disabled={saving}>Save Email Prefs</button>
        </div>
      </SectionCard>

      <SectionCard className={cardBg}>
        <SectionTitle icon={<Bell size={16} />} title="Browser Push Notifications" subtitle="In-app real-time alerts" headingCls={headingCls} mutedCls={mutedCls} />
        <div className="flex items-center justify-between py-3">
          <div>
            <div className={`text-sm font-bold ${headingCls}`}>Enable Push Notifications</div>
            <div className={`text-[10px] mt-0.5 ${mutedCls}`}>Get instant alerts for system updates and task responses</div>
          </div>
          <Toggle checked={!!form.notifications_push} onChange={v => handlePushToggle(v)} isDarkMode={isDarkMode} />
        </div>
        <div className="mt-4 flex justify-end">
          <button className={btnPrimary} onClick={() => saveProfile({ notifications_push: form.notifications_push })} disabled={saving}>Save Preferences</button>
        </div>
      </SectionCard>
    </div>
  );

  const renderBilling = () => (
      <SubscriptionTab />
  );

  const renderData = () => (
    <div className="space-y-6">
      <SectionCard className={cardBg}>
        <SectionTitle icon={<Download size={16} />} title="Export My Data" subtitle="Download a complete copy of your account data as JSON" headingCls={headingCls} mutedCls={mutedCls} />
        <p className={`text-sm font-medium mb-4 ${mutedCls}`}>
          Your export will include your profile info, skill tree progress, AI chat history, stats, and settings.
        </p>
        <button className={btnPrimary} onClick={exportData}>
          <Download size={14} className="inline mr-2" />
          Download My Data
        </button>
      </SectionCard>

      <SectionCard className={`${isDarkMode ? 'bg-rose-950/30 border-rose-900/40' : 'bg-rose-50 border-rose-200/60'}`}>
        <SectionTitle
          icon={<Trash2 size={16} className="text-rose-500" />}
          title="Delete Account"
          subtitle="This is permanent. All your data will be wiped from our servers."
          headingCls={`font-black tracking-tight text-rose-500`}
          mutedCls={mutedCls}
        />
        <div className={`flex items-start gap-3 p-4 rounded-xl mb-4 ${isDarkMode ? 'bg-rose-500/10 border border-rose-900/40' : 'bg-rose-100/60 border border-rose-200'}`}>
          <AlertTriangle size={16} className="text-rose-500 shrink-0 mt-0.5" />
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
            Deleting your account will permanently remove all your data, skill trees, chat history, and connected accounts. <strong>This action cannot be undone.</strong>
          </p>
        </div>
        <button className={btnDanger} onClick={() => setShowDeleteModal(true)}>
          <Trash2 size={14} className="inline mr-2" />
          Delete My Account
        </button>
      </SectionCard>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className={`max-w-sm w-full mx-4 p-6 rounded-2xl shadow-2xl ${isDarkMode ? 'bg-slate-900 border border-white/10' : 'bg-white border border-rose-200'}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center">
                <Trash2 size={18} className="text-rose-500" />
              </div>
              <div>
                <div className={`font-black text-rose-500`}>Confirm Deletion</div>
                <div className={`text-[10px] ${mutedCls}`}>This cannot be undone</div>
              </div>
            </div>
            <p className={`text-sm font-medium mb-4 ${mutedCls}`}>
              Type <strong className="text-rose-500">DELETE</strong> to permanently delete your account.
            </p>
            <input
              className={`${inputCls} mb-4`}
              placeholder="Type DELETE here"
              value={deleteConfirm}
              onChange={e => setDeleteConfirm(e.target.value)}
            />
            <div className="flex gap-3">
              <button className={btnGhost} onClick={() => { setShowDeleteModal(false); setDeleteConfirm(''); }}>Cancel</button>
              <button className={btnDanger}
                onClick={deleteAccount}
                disabled={deleteConfirm !== 'DELETE'}>
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const sectionRender = {
    identity:      renderIdentity,
    workspace:     renderWorkspace,
    security:      renderSecurity,
    notifications: renderNotifications,
    billing:       renderBilling,
    data:          renderData,
  };

  // ── Full layout ─────────────────────────────────────────────────────────────
  return (
    <div className={`flex h-screen w-full overflow-hidden transition-colors duration-500 ${isDarkMode ? 'bg-[#020617] text-slate-200' : 'bg-[#F0F4F8] text-slate-900'}`}>
      <style>{`
        @keyframes slide-up { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .animate-slide-up { animation: slide-up 0.3s ease forwards; }
      `}</style>

      {/* ── Sidebar ── */}
      <nav className={`w-16 md:w-64 border-r flex flex-col py-6 shrink-0 z-30 ${isDarkMode ? 'bg-[#0a0f1e] border-white/5' : 'bg-white border-[#27187E]/10 shadow-xl'}`}>
        {/* Logo / Back */}
        <button className="px-4 mb-8 flex items-center gap-3 cursor-pointer group w-full" onClick={onGoBack}>
          <div className={`p-2.5 rounded-xl shrink-0 flex items-center justify-center group-hover:-translate-x-1 transition-all shadow-lg shadow-indigo-600/30 bg-gradient-to-tr ${isDarkMode ? 'from-indigo-500 to-purple-600' : 'from-[#27187E] to-[#2872A1]'}`}>
            <ArrowLeft className="text-white w-5 h-5" strokeWidth={2.5} />
          </div>
          <span className={`hidden md:block text-sm font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>
            Back to Workspace
          </span>
        </button>

        {/* Nav */}
        <div className="px-2 mb-2">
          <p className={`hidden md:block text-[9px] font-black uppercase tracking-[0.25em] px-3 mb-2 ${isDarkMode ? 'text-slate-700' : 'text-slate-300'}`}>Settings</p>
        </div>
        <div className="flex flex-col gap-1 px-2 flex-1">
          {navItems.map(item => {
            const isActive = activeSection === item.id;
            return (
              <button key={item.id} onClick={() => setActiveSection(item.id)}
                className={`flex items-center gap-3 w-full px-3 py-3 rounded-xl transition-all text-left ${
                  isActive
                    ? (isDarkMode ? 'bg-indigo-600/15 text-indigo-400' : 'bg-[#27187E]/10 text-[#27187E]')
                    : (isDarkMode ? 'text-slate-500 hover:bg-white/5 hover:text-slate-200' : 'text-slate-500 hover:bg-slate-50 hover:text-[#27187E]')
                }`}>
                <div className="shrink-0">{item.icon}</div>
                <span className="hidden md:block font-black text-[10px] uppercase tracking-[0.18em]">{item.label}</span>
                {isActive && <ChevronRight size={12} className="ml-auto hidden md:block opacity-60" />}
              </button>
            );
          })}
        </div>

        {/* User mini-card */}
        <div className={`mx-3 p-3 rounded-xl mt-4 hidden md:block ${isDarkMode ? 'bg-white/3 border border-white/5' : 'bg-slate-50 border border-slate-100'}`}>
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-black bg-gradient-to-br ${isDarkMode ? 'from-indigo-600 to-purple-700' : 'from-[#27187E] to-[#2872A1]'}`}>
              {(profile?.full_name || profile?.username || '?')[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className={`text-xs font-black truncate ${headingCls}`}>{profile?.full_name || profile?.username}</div>
              <div className={`text-[10px] truncate ${mutedCls}`}>{profile?.email}</div>
            </div>
          </div>
        </div>

        {/* Logout */}
        <div className={`px-2 mt-3 pt-3 border-t ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
          <button onClick={onLogout}
            className={`flex items-center gap-3 w-full px-3 py-3 rounded-xl transition-all group ${isDarkMode ? 'text-slate-500 hover:text-rose-400 hover:bg-rose-500/10' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'}`}>
            <LogOut size={16} className="group-hover:-translate-x-1 transition-transform shrink-0" />
            <span className="hidden md:block font-bold text-[10px] uppercase tracking-widest">Logout</span>
          </button>
        </div>
      </nav>

      {/* ── Main ── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className={`h-14 border-b flex items-center justify-between px-6 shrink-0 backdrop-blur-xl ${isDarkMode ? 'bg-[#020617]/90 border-white/5' : 'bg-white/90 border-[#27187E]/10 shadow-sm'}`}>
          <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            <BrainCircuit size={14} />
            <span>Profile & Settings</span>
            <ChevronRight size={11} />
            <span className={isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}>
              {navItems.find(n => n.id === activeSection)?.label}
            </span>
          </div>
          <button onClick={toggleDarkMode}
            className={`p-2 rounded-lg transition-all ${isDarkMode ? 'text-amber-400 hover:bg-white/5' : 'text-slate-400 hover:bg-slate-100'}`}>
            {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </header>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 max-w-3xl w-full mx-auto"
             style={{ scrollbarWidth: 'thin', scrollbarColor: isDarkMode ? '#1e293b transparent' : '#CBDDE9 transparent' }}>
          <div className="mb-8">
            <h1 className={`text-3xl font-black tracking-tighter mb-1 ${headingCls}`}>
              {navItems.find(n => n.id === activeSection)?.label}
            </h1>
            <p className={`text-sm ${mutedCls}`}>Manage your Flownotic profile and account settings.</p>
          </div>

          {sectionRender[activeSection]?.()}
        </div>
      </main>

      <Toast toast={toast} />
    </div>
  );
}
