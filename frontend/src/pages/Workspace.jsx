import React, { useState } from 'react';
import {
  BrainCircuit, GitBranch, Briefcase, MessageSquare, Send,
  ChevronRight, LogOut, Sun, Moon, LayoutDashboard, Crown, User, Plus, Share2, Copy,
  CheckCircle2, Circle, Clock, Notebook, AlertCircle, Bookmark, Star,
  ChevronDown, Map, FolderKanban, Radar, StickyNote, Archive, Users, Globe, Bell, Settings,
  Database, Timer, FileText, Brain, Building2, Network
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import SkillTree from '../components/SkillTree';
import AdBanner from '../components/ads/AdBanner';

import api from '../api/axios';

export default function Workspace({ onLogout, isDarkMode, toggleDarkMode, onGoHome, onGoProfile }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab]       = useState('dashboard');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [chatInput, setChatInput]       = useState('');
  const [chatHistory, setChatHistory]   = useState([
    { role: 'assistant', content: "Hi! I'm your Flownotic AI Advisor. I can see your Skill Tree, suggest what to learn next, and match you with the best roles available right now. What would you like to know?" }
  ]);
  const [isAiLoading, setIsAiLoading]   = useState(false);
  const [jobs, setJobs]                 = useState([]);
  const [jobFilter, setJobFilter]       = useState('');
  const [selectedDomain, setSelectedDomain] = useState(0);
  const [dashboardTrackerMode, setDashboardTrackerMode] = useState('skill-tree');
  const [user, setUser]                 = useState(null);
  const [myTrees, setMyTrees]           = useState([]);
  const [trackingNode, setTrackingNode] = useState(null);
  const [isUpdatingNode, setIsUpdatingNode] = useState(false);
  const chatEndRef = React.useRef(null);
  
  // Studio States
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [focusTime, setFocusTime] = useState(25 * 60);
  const [isFocusActive, setIsFocusActive] = useState(false);
  const [focusInterval, setFocusInterval] = useState(null);
  const [focusHistory, setFocusHistory] = useState([]);
  
  // Network States
  const [guilds, setGuilds] = useState([]);
  const [activeGuild, setActiveGuild] = useState(null);
  const [guildMessages, setGuildMessages] = useState([]);
  const [chatInputMessage, setChatInputMessage] = useState('');

  // Logic Maps States
  const [myLogicMaps, setMyLogicMaps] = useState([]);
  const [logicMapFilter, setLogicMapFilter] = useState('all'); // 'all' | 'mindmap' | 'businessflow' | 'orgchart'


  // ── API helpers ────────────────────────────────────────────────────────────
  const fetchUser = async () => {
    try {
      const res = await api.get('/api/auth/me');
      setUser(res.data);
    } catch { /* ignore */ }
  };

  const fetchJobs = async () => {
    try {
      const res  = await api.get('/api/jobs/');
      setJobs(res.data);
    } catch { /* server offline */ }
  };
  const fetchTrees = async () => {
    try {
      // Cache-Control: no-cache forces the browser to revalidate with the
      // server on every call, preventing stale editor_mode values from being
      // served from the browser's HTTP disk cache after a Zen migration.
      const res = await api.get('/api/skill-trees/', {
        headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
      });
      setMyTrees(res.data);
    } catch { /* ignore */ }
  };

  const fetchStudio = async () => {
    try {
      const [notesRes, focusRes] = await Promise.all([
        api.get('/api/studio/notes'),
        api.get('/api/studio/focus')
      ]);
      setNotes(notesRes.data);
      setFocusHistory(focusRes.data);
    } catch { /* ignore */ }
  };

  const handleCreateNote = async () => {
    try {
      const res = await api.post('/api/studio/notes', { title: 'New Note', content: '' });
      setNotes(prev => [res.data, ...prev]);
      setActiveNote(res.data);
    } catch { alert("Failed to create note"); }
  };

  const handleUpdateNote = async (id, title, content) => {
    try {
      await api.put(`/api/studio/notes/${id}`, { title, content });
      setNotes(prev => prev.map(n => n.id === id ? { ...n, title, content } : n));
    } catch { /* silent fail */ }
  };

  const handleDeleteNote = async (id) => {
    try {
      await api.delete(`/api/studio/notes/${id}`);
      setNotes(prev => prev.filter(n => n.id !== id));
      if (activeNote?.id === id) setActiveNote(null);
    } catch { /* ignore */ }
  };

  const logFocusSession = async (durationMinutes) => {
    try {
      const res = await api.post('/api/studio/focus', { duration_minutes: durationMinutes, task_label: 'Custom Session' });
      setFocusHistory(prev => [res.data, ...prev]);
    } catch { /* ignore */ }
  };

  const fetchNetwork = async () => {
    try {
      const res = await api.get('/api/network/guilds');
      setGuilds(res.data);
      if (res.data.length > 0) {
        const joined = res.data.find(g => g.is_member);
        if (joined && !activeGuild) setActiveGuild(joined);
      }
    } catch { /* ignore */ }
  };

  const fetchLogicMaps = async () => {
    try {
      const res = await api.get('/api/logic-maps/');
      setMyLogicMaps(res.data);
    } catch { /* ignore – backend may not be migrated yet */ }
  };

  const handleDeleteLogicMap = async (mapId) => {
    if (!window.confirm('Delete this logic map?')) return;
    try {
      await api.delete(`/api/logic-maps/${mapId}`);
      fetchLogicMaps();
    } catch { alert('Failed to delete'); }
  };

  const handleForkLogicMap = async (mapId) => {
    try {
      await api.post(`/api/logic-maps/${mapId}/fork`);
      fetchLogicMaps();
      alert('Logic Map forked to your library!');
    } catch { alert('Failed to fork'); }
  };

  const fetchMessages = async (guildId) => {
    try {
      const res = await api.get(`/api/network/chats/${guildId}/messages`);
      setGuildMessages(res.data);
    } catch { /* ignore */ }
  };

  const handleJoinGuild = async (guildId) => {
    try {
      await api.post(`/api/network/guilds/${guildId}/join`);
      fetchNetwork();
    } catch { alert("Failed to join guild"); }
  };

  const handleSendGuildMessage = async (e) => {
    e.preventDefault();
    if (!chatInputMessage.trim() || !activeGuild) return;
    try {
      const res = await api.post(`/api/network/chats/${activeGuild.id}/messages`, { content: chatInputMessage });
      setGuildMessages(prev => [...prev, res.data]);
      setChatInputMessage('');
    } catch { alert("Failed to send message"); }
  };

  const handleActivateTree = async (treeId) => {
    try {
      await api.post(`/api/skill-trees/${treeId}/activate`);
      fetchUser();
    } catch { alert("Failed to activate tree"); }
  };

  const handleUpdateNodeStatus = async (treeId, nodeId, status, notes) => {
    setIsUpdatingNode(true);
    try {
      await api.patch(`/api/skill-trees/${treeId}/nodes/${nodeId}/status`, { status, notes });
      fetchTrees();
      setTrackingNode(null);
    } catch { alert("Failed to update node"); }
    finally { setIsUpdatingNode(false); }
  };

  const handleForkTree = async (treeId) => {
    try {
      await api.post(`/api/skill-trees/${treeId}/fork`);
      fetchTrees();
      alert("Blueprint forked successfully! You can now find it in 'My Library'.");
    } catch { alert("Failed to fork tree"); }
  };

  const handleChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = { role: 'user', content: chatInput };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput('');
    setIsAiLoading(true);
    try {
      const res = await api.post('/api/chat/', { query: chatInput });
      setChatHistory(prev => [...prev, { role: 'assistant', content: res.data.response }]);
    } catch {
      setChatHistory(prev => [...prev, { role: 'assistant', content: "I can't reach the AI module right now. Please ensure the FastAPI server is running." }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  React.useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  React.useEffect(() => {
    fetchUser();
    fetchTrees();
    fetchStudio();
    fetchNetwork();
    fetchLogicMaps();
  }, []);

  // Re-fetch trees whenever the user tabs back into this window.
  // This covers the migration flow: user migrates in the editor tab,
  // switches back to the Workspace tab — we need fresh editor_mode values.
  React.useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchTrees();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  React.useEffect(() => {
    if (activeGuild) {
      fetchMessages(activeGuild.id);
      const intv = setInterval(() => fetchMessages(activeGuild.id), 5000); // Poll every 5s
      return () => clearInterval(intv);
    }
  }, [activeGuild]);

  // Timer Effect
  React.useEffect(() => {
    let interval = null;
    if (isFocusActive && focusTime > 0) {
      interval = setInterval(() => {
        setFocusTime(prev => prev - 1);
      }, 1000);
    } else if (focusTime === 0 && isFocusActive) {
      setIsFocusActive(false);
      logFocusSession(25); // Log default 25 min session
      alert("Break time! Focus session complete.");
    }
    return () => clearInterval(interval);
  }, [isFocusActive, focusTime]);

  // ── Derived state ──────────────────────────────────────────────────────────
  const getActiveTreeForMode = () => {
    if (!user) return null;
    let targetId = user.active_skill_tree_id;
    if (dashboardTrackerMode === 'roadmap') targetId = user.active_roadmap_id;
    if (dashboardTrackerMode === 'project-flow') targetId = user.active_project_id;
    if (dashboardTrackerMode === 'timeline') targetId = user.active_timeline_id;
    
    // Exact match defined in user preferences
    const exact = myTrees.find(t => t.id === targetId);
    if (exact) return exact;
    
    return null;
  };

  const activeTree = getActiveTreeForMode();
  const filteredJobs  = jobs.filter(j =>
    j.title?.toLowerCase().includes(jobFilter.toLowerCase()) ||
    j.company?.toLowerCase().includes(jobFilter.toLowerCase())
  );

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };


  // ── Style helpers ──────────────────────────────────────────────────────────
  const card       = `p-6 rounded-2xl border transition-all ${isDarkMode ? 'bg-slate-900/60 border-white/5' : 'bg-white border-[#27187E]/10 shadow-sm'}`;
  const headingCls = `font-black tracking-tighter ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`;
  const mutedCls   = `text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`;

  const sidebarSections = [
    {
      title: 'WORKSPACE',
      items: [
        { id: 'dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
        { id: 'roadmap',   icon: <GitBranch size={18} />,        label: 'Skill Trees' },
        { id: 'roadmaps',  icon: <Map size={18} />,              label: 'Roadmaps' },
        { id: 'projects',  icon: <FolderKanban size={18} />,     label: 'Projects' },
        { id: 'timelines', icon: <Clock size={18} />,            label: 'Timeline Flows' },
        { id: 'radar',     icon: <Radar size={18} />,            label: 'Deadline Radar' },
        { id: 'logic-maps', icon: <Network size={18} />,         label: 'Logic Maps' },
      ]
    },
    {
      title: 'TOOLS & STUDIO',
      items: [
        { id: 'notes',     icon: <FileText size={18} />,         label: 'Quick Note / Docs' },
        { id: 'focus',     icon: <Timer size={18} />,            label: 'Focus Hub' },
        { id: 'vault',     icon: <Database size={18} />,         label: 'Resource Vault' },
      ]
    },
    {
      title: 'NETWORK',
      items: [
        { id: 'guilds',    icon: <Globe size={18} />,            label: 'Guilds / Community' },
        ...(user?.active_role !== 'high_school' ? [
          { id: 'jobs',      icon: <Briefcase size={18} />,        label: 'Job Feed', action: fetchJobs },
        ] : []),
      ]
    },
    {
      title: 'UTILITY',
      items: [
        { id: 'ai',        icon: <BrainCircuit size={18} />,     label: 'AI Advisor' },
        { id: 'chats',     icon: <MessageSquare size={18} />,    label: 'Chats' },
      ]
    }
  ];

  const bottomPinned = [
    { id: 'alerts',   icon: <Bell size={18} />,     label: 'Alerts' },
    { id: 'settings', icon: <Settings size={18} />, label: 'Workspace Settings' },
  ];

  const suggestedPrompts = [
    "What should I learn next based on my roadmap?",
    "Which jobs match my current skill level?",
    "How do I prepare for a System Design interview?",
    "Give me a 30-day study plan for Data Structures.",
  ];

  const renderTreeCard = (tree, type = 'personal') => {
    const isOwner = tree.user_id === user?.id;
    
    let isActiveForType = false;
    const mode = tree.engine_mode || 'skill-tree';
    if (mode === 'roadmap' && tree.id === user?.active_roadmap_id) isActiveForType = true;
    else if (mode === 'project-flow' && tree.id === user?.active_project_id) isActiveForType = true;
    else if (mode === 'timeline' && tree.id === user?.active_timeline_id) isActiveForType = true;
    else if (mode === 'skill-tree' && tree.id === user?.active_skill_tree_id) isActiveForType = true;
    
    return (
        <div key={tree.id} className={`${card} group hover:border-indigo-500/30 transition-all ${!isOwner ? 'hover:bg-indigo-950/20' : ''}`}>
            <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
                    {mode === 'roadmap' ? <Map size={16} className="text-indigo-500" /> :
                     mode === 'project-flow' ? <FolderKanban size={16} className="text-emerald-500" /> :
                     <GitBranch size={16} className="text-indigo-500" />}
                </div>
                <div className="flex gap-2 items-center">
                     {isOwner && (
                        <button 
                            onClick={() => handleActivateTree(tree.id)}
                            className={`px-2 py-0.5 rounded flex items-center gap-1.5 border transition-all ${
                                isActiveForType 
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' 
                                : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:text-white'
                            }`}
                            title={isActiveForType ? 'Active' : 'Set as Active'}
                        >
                            <Star size={10} fill={isActiveForType ? 'currentColor' : 'none'} />
                            <span className="text-[9px] font-black uppercase tracking-widest">{isActiveForType ? 'Active' : 'Set Active'}</span>
                        </button>
                     )}
                     <span className={`text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-full ${tree.is_public ? 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20' : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'}`}>
                        {tree.is_public ? 'Public' : 'Private'}
                     </span>
                </div>
            </div>
            <h4 className={`font-black text-sm mb-1 ${headingCls}`}>{tree.title}</h4>
            <div className="flex items-center gap-2 mb-2">
                <div className="w-4 h-4 rounded-full bg-slate-800 flex items-center justify-center">
                    <User size={8} className="text-slate-500" />
                </div>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">
                    {isOwner ? 'Created by You' : 'Community Blueprint'}
                </span>
            </div>
            <p className={`text-[11px] font-medium ${mutedCls} mb-4 line-clamp-2`}>
                {tree.description || 'No description provided.'}
            </p>
            <div className="flex items-center justify-between pt-4 border-t border-slate-800/20">
                <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-500">{tree.nodes?.length || 0} nodes</span>
                </div>
                <div className="flex gap-2">
                    {!isOwner && (
                        <button 
                            onClick={() => handleForkTree(tree.id)}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-600 hover:text-white' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white'}`}
                        >
                            Fork →
                        </button>
                    )}
                    <button 
                        onClick={() => {
                          const editorMode = tree.editor_mode || 'basic';
                          console.log('[Workspace] Routing map:', tree.id, '| editor_mode from state:', tree.editor_mode, '| resolved to:', editorMode);
                          navigate(`/editor/${editorMode}/${tree.id}`);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${isDarkMode ? 'bg-white/5 text-white hover:bg-indigo-600' : 'bg-[#27187E]/5 text-[#27187E] hover:bg-[#27187E] hover:text-white'}`}
                    >
                        {isOwner ? 'Edit Engine →' : 'View Blueprint →'}
                    </button>
                </div>
            </div>
        </div>
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className={`flex h-screen w-full overflow-hidden transition-colors duration-500 ${isDarkMode ? 'bg-[#020617] text-slate-200' : 'bg-[#F0F4F8] text-slate-900'}`}>

      {/* ══ Sidebar ══════════════════════════════════════════════════════════ */}
      <nav className={`w-16 md:w-64 border-r flex flex-col py-6 shrink-0 z-30 transition-all ${isDarkMode ? 'bg-[#0a0f1e] border-white/5' : 'bg-white border-[#27187E]/10 shadow-xl'}`}>
        {/* Brand Logo */}
        <div className="px-6 mb-12">
          <Link to="/" className="flex items-center gap-3 group cursor-pointer transition-all">
            <div className={`p-2.5 flex items-center justify-center rounded-xl group-hover:-rotate-12 transition-all shadow-xl shadow-indigo-600/20 bg-gradient-to-tr ${isDarkMode ? 'from-indigo-500 to-indigo-700' : 'from-[#27187E] to-[#2872A1]'}`}>
              <BrainCircuit className="text-white w-5 h-5" strokeWidth={2.5} />
            </div>
            <div className="hidden md:block relative">
              <span className={`text-2xl font-bold tracking-tight pb-1 pr-1 ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`} style={{ fontFamily: "'Mercusuar', 'Dancing Script', cursive" }}>
                Flownotic
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Sections */}
        <div className="flex flex-col gap-6 px-3 flex-1 overflow-y-auto custom-scrollbar">
          {sidebarSections.map((section, sIdx) => (
            <div key={sIdx} className="flex flex-col gap-1">
              <div className={`hidden md:block px-3 mb-2 text-[10px] font-black uppercase tracking-[0.25em] ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                {section.title}
              </div>
              {section.items.map(item => {
                const isActive = activeTab === item.id;
                return (
                  <button key={item.id}
                    onClick={() => { setActiveTab(item.id); item.action?.(); }}
                    className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl transition-all group text-left ${
                      isActive
                        ? (isDarkMode ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 shadow-lg shadow-indigo-500/10' : 'bg-[#27187E]/10 text-[#27187E] border border-[#27187E]/10')
                        : (isDarkMode ? 'text-slate-500 hover:bg-white/5 hover:text-slate-200 border border-transparent' : 'text-slate-500 hover:bg-slate-50 hover:text-[#27187E] border border-transparent')
                    }`}>
                    <div className={`shrink-0 transition-transform ${isActive ? '' : 'group-hover:scale-110'}`}>{item.icon}</div>
                    <span className="hidden md:block font-bold text-[11px] uppercase tracking-wide">{item.label}</span>
                    {isActive && <div className={`ml-auto hidden md:block w-1 h-3 rounded-full ${isDarkMode ? 'bg-indigo-400' : 'bg-[#27187E]'}`} />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Bottom Pinned */}
        <div className={`px-3 flex flex-col gap-1 mt-6 pt-6 border-t ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
          <div className={`hidden md:block px-3 mb-2 text-[10px] font-black uppercase tracking-[0.25em] ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
            Account
          </div>
          {bottomPinned.map(item => (
            <button key={item.id} onClick={item.action}
              className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl transition-all ${isDarkMode ? 'text-slate-500 hover:bg-white/5 hover:text-slate-200' : 'text-slate-400 hover:bg-slate-50 hover:text-[#27187E]'}`}>
              <div className="shrink-0">{item.icon}</div>
              <span className="hidden md:block font-bold text-[11px] uppercase tracking-wide">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Dynamic Ad Placement - only renders for Free users */}
        <AdBanner />
      </nav>

      {/* ══ Main area ════════════════════════════════════════════════════════ */}
      <main className="flex-1 flex flex-col overflow-hidden">

        {/* Topbar */}
        <header className={`h-14 border-b flex items-center justify-between px-6 shrink-0 backdrop-blur-xl ${isDarkMode ? 'bg-[#020617]/90 border-white/5' : 'bg-white/90 border-[#27187E]/10 shadow-sm'}`}>
          <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            <span>Workspace</span>
            <ChevronRight size={11} />
            <span className={isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}>
              {[...sidebarSections, { items: bottomPinned }].flatMap(s => s.items).find(s => s.id === activeTab)?.label || activeTab}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className={`w-8 h-8 rounded-full overflow-hidden flex items-center justify-center shadow-lg transition-all hover:scale-110 active:scale-95 border-2 ${isDarkMode ? 'border-white/10 group-hover:border-indigo-500/50' : 'border-[#27187E]/10 group-hover:border-[#27187E]/50'} bg-gradient-to-tr from-[#27187E] to-[#2872A1]`}
                title="Account Menu"
              >
                {user?.avatar_url ? (
                  <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={14} className="text-white" />
                )}
              </button>

              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                  <div className={`absolute right-0 mt-3 w-52 rounded-2xl shadow-2xl border backdrop-blur-xl z-50 overflow-hidden animate-in fade-in zoom-in duration-200 ${isDarkMode ? 'bg-[#0a0f1e]/95 border-white/10' : 'bg-white/95 border-slate-200'}`}>
                    <div className={`p-4 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                       <div className={`text-xs font-black uppercase tracking-widest leading-none mb-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Logged in as</div>
                       <div className={`text-sm font-black truncate ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>{user?.full_name || user?.username || 'User'}</div>
                    </div>
                    <div className="p-2 flex flex-col gap-1">
                      <button onClick={() => { onGoHome?.(); setIsProfileOpen(false); }} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all ${isDarkMode ? 'text-slate-300 hover:bg-white/5 hover:text-indigo-400' : 'text-slate-600 hover:bg-slate-50 hover:text-[#27187E]'}`}>
                        <LayoutDashboard size={14} /> Home Dashboard
                      </button>
                      <button onClick={() => { onGoProfile?.(); setIsProfileOpen(false); }} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all ${isDarkMode ? 'text-slate-300 hover:bg-white/5 hover:text-indigo-400' : 'text-slate-600 hover:bg-slate-50 hover:text-[#27187E]'}`}>
                        <User size={14} /> My Profile Settings
                      </button>
                    </div>
                    <div className={`p-2 border-t ${isDarkMode ? 'border-white/5 bg-white/5' : 'border-slate-100 bg-slate-50/50'}`}>
                      <button onClick={() => { onLogout?.(); setIsProfileOpen(false); }} className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isDarkMode ? 'text-rose-400 hover:bg-rose-500/10' : 'text-rose-600 hover:bg-rose-50'}`}>
                        <LogOut size={14} /> Logout Session
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">

          {/* ── Dashboard ─────────────────────────────────────────────────── */}
          {activeTab === 'dashboard' && (
            <div className="p-6 md:p-8 max-w-6xl mx-auto">
              <div className="mb-8">
                <h1 className={`text-3xl font-black tracking-tighter mb-1 ${headingCls}`}>
                  {getGreeting()}{user ? `, ${user.full_name || user.username}` : ''}! 👋
                </h1>
                <p className={mutedCls}>Here's your Flownotic overview for today.</p>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                  { label: 'Active Trees',     value: String(myTrees.length),                      color: 'text-emerald-500', bg: isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-50',  icon: <GitBranch size={18} /> },
                  { label: 'Nodes Completed', value: String(user?.stats?.nodes_completed || 0),   color: 'text-indigo-500',  bg: isDarkMode ? 'bg-indigo-500/10'  : 'bg-indigo-50',   icon: <Crown size={18} /> },
                  { label: 'Jobs Matched',     value: String(user?.stats?.jobs_matched || 0),      color: 'text-amber-500',   bg: isDarkMode ? 'bg-amber-500/10'   : 'bg-amber-50',    icon: <Briefcase size={18} /> },
                  { label: 'AI Chats',         value: String(user?.stats?.ai_chats || 0),          color: 'text-blue-500',    bg: isDarkMode ? 'bg-blue-500/10'    : 'bg-blue-50',     icon: <MessageSquare size={18} /> },
                ].map((s, i) => (
                  <div key={i} className={`${card} flex items-center gap-4`}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${s.bg}`}>
                      <span className={s.color}>{s.icon}</span>
                    </div>
                    <div>
                      <div className={`text-2xl font-black tracking-tighter ${headingCls}`}>{s.value}</div>
                      <div className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tree preview + actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`${card} md:col-span-2 relative overflow-hidden group`}>
                   {activeTree ? (
                     <>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className={`text-lg font-black tracking-tight ${headingCls} flex flex-col md:flex-row md:items-center gap-2`}>
                            Active Tracker
                            <select 
                                value={dashboardTrackerMode} 
                                onChange={(e) => setDashboardTrackerMode(e.target.value)}
                                className={`ml-0 md:ml-2 text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border outline-none cursor-pointer transition-all ${isDarkMode ? 'bg-slate-900 border-white/10 text-indigo-400 focus:border-indigo-500/50' : 'bg-[#27187E]/5 border-[#27187E]/10 text-[#27187E] focus:border-[#27187E]/40'}`}
                            >
                                <option value="skill-tree">Skill Tree</option>
                                <option value="roadmap">Roadmap</option>
                                <option value="project-flow">Project Flow</option>
                                <option value="timeline">Timeline</option>
                            </select>
                          </h3>
                          <div className="flex items-center gap-2">
                             <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest hidden md:inline">Tracking Mode</span>
                          </div>
                        </div>
                        <div className={`h-56 flex flex-col rounded-xl overflow-hidden border ${isDarkMode ? 'border-white/5 bg-slate-950/40' : 'border-slate-100 bg-slate-50'}`}>
                          <SkillTree 
                            nodes={activeTree.nodes}
                            edges={activeTree.edges.map(e => ({ id: e.id, source: e.source, target: e.target }))} 
                            isDarkMode={isDarkMode} 
                          />
                        </div>
                        <button onClick={() => {
                          const editorMode = activeTree.editor_mode || 'basic';
                          console.log('[Workspace] Dashboard routing tree:', activeTree.id, '| editor_mode from state:', activeTree.editor_mode, '| resolved to:', editorMode);
                          navigate(`/editor/${editorMode}/${activeTree.id}`);
                        }}
                          className={`mt-4 w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isDarkMode ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-[#27187E] text-white hover:bg-[#2872A1]'}`}>
                          Open Builder Engine →
                        </button>
                     </>
                   ) : (
                     <div className="h-full flex flex-col items-center justify-center py-10 text-center animate-in fade-in duration-500">
                        <div className="flex w-full mb-6 justify-center">
                            <select 
                                value={dashboardTrackerMode} 
                                onChange={(e) => setDashboardTrackerMode(e.target.value)}
                                className={`text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border outline-none cursor-pointer transition-all ${isDarkMode ? 'bg-slate-900 border-white/10 text-slate-400 focus:border-indigo-500/50' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}
                            >
                                <option value="skill-tree">View Skill Trees</option>
                                <option value="roadmap">View Roadmaps</option>
                                <option value="project-flow">View Project Flows</option>
                                <option value="timeline">View Timelines</option>
                            </select>
                        </div>
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${isDarkMode ? 'bg-white/5 border border-white/10' : 'bg-slate-50 border border-slate-100'}`}>
                           <GitBranch size={32} className="text-slate-400" />
                        </div>
                        <h3 className={`text-xl font-black mb-2 tracking-tight ${headingCls}`}>0 Active {dashboardTrackerMode.replace('-', ' ')}s</h3>
                        <p className={`text-xs max-w-xs mx-auto mb-6 leading-relaxed ${mutedCls}`}>
                           You haven't set an active blueprint for this category. Create one or activate existing ones.
                        </p>
                        <button onClick={() => navigate('/skill-tree/new')}
                          className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all text-white shadow-xl shadow-indigo-600/20 bg-indigo-600 hover:bg-indigo-500 hover:scale-105 active:scale-95`}>
                          Create a Blueprint
                        </button>
                     </div>
                   )}
                </div>

                <div className="flex flex-col gap-4">
                  <div className={card}>
                    <h3 className={`text-sm font-black mb-3 tracking-tight ${headingCls}`}>Quick Actions</h3>
                    <div className="flex flex-col gap-2">
                      {[
                        { label: 'Switch Domain',  icon: <GitBranch size={14} />,    tab: 'roadmap' },
                        { label: 'Browse Jobs',    icon: <Briefcase size={14} />,     tab: 'jobs',   action: fetchJobs },
                        { label: 'Ask AI Advisor', icon: <MessageSquare size={14} />, tab: 'ai' },
                      ].map((a, i) => (
                        <button key={i} onClick={() => { setActiveTab(a.tab); a.action?.(); }}
                          className={`flex items-center gap-2 w-full px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all text-left ${isDarkMode ? 'bg-white/5 text-slate-300 hover:bg-white/10' : 'bg-slate-50 text-slate-700 hover:bg-[#27187E]/5 hover:text-[#27187E]'}`}>
                          {a.icon} {a.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className={`${card} flex-1`}>
                    <h3 className={`text-sm font-black mb-3 tracking-tight ${headingCls}`}>Advisor Hint</h3>
                    <p className={`text-xs font-medium leading-relaxed ${mutedCls}`}>
                      You're 2 nodes away from unlocking <strong>System Design</strong>.
                      Complete <em>Data Structures</em> first to unlock the next chapter.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Skill Tree ────────────────────────────────────────────────── */}
          {activeTab === 'roadmap' && (
            <div className="flex flex-col p-6 md:p-8 gap-6">
              <div className="shrink-0 flex flex-col gap-1">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <h2 className={`text-2xl font-black tracking-tighter ${headingCls}`}>Active Skill Pathway</h2>
                    <p className={mutedCls}>Track nodes, log progress, and unlock new achievements.</p>
                  </div>
                </div>

                {/* Pathway Stats */}
                {activeTree && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-3">
                        {[
                            { label: 'Completed',   value: activeTree.nodes?.filter(n => n.status === 'completed').length || 0, icon: <CheckCircle2 size={12} />, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                            { label: 'Learning',    value: activeTree.nodes?.filter(n => n.status === 'in-progress').length || 0, icon: <Clock size={12} />,         color: 'text-indigo-500',  bg: 'bg-indigo-500/10' },
                            { label: 'Total Nodes', value: activeTree.nodes?.length || 0, icon: <GitBranch size={12} />,     color: 'text-slate-400',   bg: 'bg-slate-500/10' },
                            { label: 'Progress',    value: `${Math.round((activeTree.nodes?.filter(n => n.status === 'completed').length / (activeTree.nodes?.length || 1)) * 100)}%`, icon: <Crown size={12} />, color: 'text-amber-500',   bg: 'bg-amber-500/10' },
                        ].map((s, i) => (
                            <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-white border-slate-100'}`}>
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${s.bg} ${s.color}`}>
                                    {s.icon}
                                </div>
                                <div>
                                    <div className={`text-sm font-black ${headingCls}`}>{s.value}</div>
                                    <div className="text-[9px] font-black uppercase tracking-widest text-slate-500">{s.label}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
              </div>

              {/* Tree canvas preview area */}
              <div className={`flex flex-col h-[600px] rounded-2xl border overflow-hidden relative group/tree ${isDarkMode ? 'bg-slate-950/40 border-white/5' : 'bg-[#F8FAFC] border-slate-200 shadow-inner'}`}>
                {activeTree ? (
                    <>
                    <SkillTree 
                            nodes={activeTree.nodes}
                        edges={activeTree.edges.map(e => ({ 
                            id: e.id, 
                            source: e.source, 
                            target: e.target,
                            status: activeTree.nodes.find(n => n.id === e.source)?.status 
                        }))} 
                        isDarkMode={isDarkMode} 
                        onNodeClick={(node) => {
                            const fullNode = activeTree.nodes.find(n => n.id === node.id);
                            setTrackingNode({ ...fullNode, treeId: activeTree.id });
                        }}
                    />
                    <div className="absolute top-4 right-4 flex flex-col gap-2">
                        <div className="px-3 py-1.5 rounded-full bg-indigo-600/10 border border-indigo-500/20 backdrop-blur-md flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Active Tracker</span>
                        </div>
                    </div>
                    </>
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center opacity-40 select-none pointer-events-none">
                        <GitBranch size={64} className="mb-4 text-slate-600" />
                        <p className="font-black uppercase tracking-[0.4em] text-xs">No pathway selected</p>
                    </div>
                )}

                {/* Node Tracking Overlay */}
                {trackingNode && (
                    <div className="absolute inset-y-0 right-0 w-80 bg-[#020617]/95 border-l border-slate-800 backdrop-blur-2xl p-6 shadow-2xl animate-in slide-in-from-right duration-500 z-50 overflow-y-auto">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-2">
                                <Bookmark size={16} className="text-indigo-500" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Node Status</span>
                            </div>
                            <button onClick={() => setTrackingNode(null)} className="text-slate-500 hover:text-white transition-colors">
                                <Plus size={20} className="rotate-45" />
                            </button>
                        </div>

                        <h3 className="text-xl font-black text-white mb-2 leading-tight">{trackingNode.label}</h3>
                        <p className="text-xs text-slate-400 font-medium mb-8 leading-relaxed">
                            {trackingNode.description || 'No description provided in builder.'}
                        </p>

                        <div className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 block mb-3">Progress Status</label>
                                <div className="grid grid-cols-1 gap-2">
                                    {[
                                        { id: 'locked',      label: 'Locked',       icon: <AlertCircle size={14} />, color: 'slate' },
                                        { id: 'in-progress', label: 'In Progress',  icon: <Clock size={14} />,       color: 'indigo' },
                                        { id: 'completed',   label: 'Completed',    icon: <CheckCircle2 size={14} />, color: 'emerald' }
                                    ].map(s => (
                                        <button 
                                            key={s.id}
                                            onClick={() => setTrackingNode({...trackingNode, status: s.id})}
                                            className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
                                                trackingNode.status === s.id 
                                                ? `bg-indigo-500/10 border-indigo-500/40 text-white` 
                                                : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider">
                                                {s.icon} {s.label}
                                            </div>
                                            {trackingNode.status === s.id && <div className={`w-1.5 h-1.5 rounded-full bg-indigo-500`} />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 block mb-3">Logs & Notes</label>
                                <textarea 
                                    value={trackingNode.progress_notes || ''}
                                    onChange={(e) => setTrackingNode({...trackingNode, progress_notes: e.target.value})}
                                    placeholder="Add your learning logs here..."
                                    className="w-full h-32 bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-indigo-500/50 transition-all font-medium leading-relaxed"
                                />
                            </div>

                            <button 
                                onClick={() => handleUpdateNodeStatus(trackingNode.treeId, trackingNode.id, trackingNode.status, trackingNode.progress_notes)}
                                disabled={isUpdatingNode}
                                className="w-full py-4 rounded-xl bg-indigo-600 text-white text-xs font-black uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 active:scale-95 disabled:opacity-50"
                            >
                                {isUpdatingNode ? 'Syncing...' : 'Update Progress'}
                            </button>
                        </div>
                    </div>
                )}
              </div>

              {/* Skill Tree Engine Section */}
              <div className="mt-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className={`text-xl font-black tracking-tighter ${headingCls}`}>Skill Tree Engine</h3>
                    <p className={mutedCls}>Build custom learning pathways or fork community trees.</p>
                  </div>
                  <button 
                    onClick={() => navigate('/skill-tree/new')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 border border-indigo-500 text-xs font-black text-white hover:bg-indigo-500 transition-all shadow-lg hover:shadow-indigo-500/20 active:scale-95 group"
                  >
                    <Plus size={16} className="group-hover:rotate-90 transition-transform" />
                    Create New Tree
                  </button>
                </div>

                {/* My Constructions */}
                <h3 className={`text-xs font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                    <LayoutDashboard size={14} /> My Constructions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
                  {myTrees.filter(t => (t.engine_mode === 'skill-tree' || !t.engine_mode) && t.user_id === user?.id).length === 0 ? (
                    <div className={`${card} col-span-full py-12 flex flex-col items-center justify-center opacity-40 border-dashed`}>
                        <GitBranch size={48} className="mb-4" />
                        <p className="font-bold text-xs uppercase tracking-widest">No custom trees yet</p>
                    </div>
                  ) : (
                    myTrees.filter(t => (t.engine_mode === 'skill-tree' || !t.engine_mode) && t.user_id === user?.id).map((tree) => renderTreeCard(tree))
                  )}
                </div>

                {/* Community Marketplace */}
                <div className="flex items-center justify-between mb-4">
                     <h3 className={`text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                        <Globe size={14} /> Community Marketplace
                    </h3>
                    <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 text-[8px] font-black uppercase tracking-widest animate-pulse border border-indigo-500/20">Public Blueprints</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-10">
                  {myTrees.filter(t => (t.engine_mode === 'skill-tree' || !t.engine_mode) && t.user_id !== user?.id).length === 0 ? (
                    <div className={`${card} col-span-full py-16 flex flex-col items-center justify-center opacity-30 border-dashed grayscale`}>
                        <Globe size={48} className="mb-4" />
                        <p className="font-bold text-[10px] uppercase tracking-widest">No public blueprints at the moment</p>
                    </div>
                  ) : (
                    myTrees.filter(t => (t.engine_mode === 'skill-tree' || !t.engine_mode) && t.user_id !== user?.id).map((tree) => renderTreeCard(tree, 'community'))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── Job Feed ──────────────────────────────────────────────────── */}
          {activeTab === 'jobs' && (
            user?.active_role === 'high_school' ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-in fade-in zoom-in duration-500">
                <div className={`w-24 h-24 rounded-[32px] flex items-center justify-center mb-8 rotate-12 shadow-2xl ${isDarkMode ? 'bg-amber-500/10' : 'bg-amber-50'}`}>
                   <Briefcase size={40} className="text-amber-500" strokeWidth={2.5} />
                </div>
                <h2 className={`text-2xl font-black mb-4 tracking-tighter ${headingCls}`}>Professional Feed Locked</h2>
                <p className={`text-sm max-w-sm mx-auto leading-relaxed mb-10 ${mutedCls}`}>
                  The Job Feed and career matching modules are currently unavailable for <strong>High School</strong> accounts. 
                  Focus on mastering your skill nodes first!
                </p>
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className="px-8 py-3.5 rounded-2xl bg-indigo-600 text-white text-[11px] font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 transition-all active:scale-95"
                >
                  Return to Headquarters
                </button>
              </div>
            ) : (
              <div className="p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:items-end gap-4 mb-8">
                  <div className="flex-1">
                    <h2 className={`text-2xl font-black tracking-tighter mb-1 ${headingCls}`}>Live Job Feed</h2>
                    <p className={mutedCls}>Latest career opportunities matched to your skill profile.</p>
                  </div>
                  <div className="flex gap-3">
                    <input value={jobFilter} onChange={e => setJobFilter(e.target.value)}
                      placeholder="Search roles..."
                      className={`px-4 py-2.5 rounded-xl text-sm font-medium border outline-none transition-all ${isDarkMode ? 'bg-slate-900 border-white/10 text-white placeholder:text-slate-600 focus:border-indigo-500/40' : 'bg-white border-[#27187E]/15 text-slate-900 placeholder:text-slate-400 focus:border-[#27187E]/40'}`}
                    />
                    <button onClick={() => api.post('/api/jobs/scrape')}
                      className={`px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all text-white shadow-lg active:scale-95 ${isDarkMode ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-[#27187E] hover:bg-[#2872A1]'}`}>
                      Sync Now
                    </button>
                  </div>
                </div>

                {filteredJobs.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 pb-10">
                    {filteredJobs.map((job, idx) => (
                      <div key={idx} className={`group flex flex-col p-6 rounded-2xl border transition-all hover:-translate-y-1 ${isDarkMode ? 'bg-slate-900/60 border-white/5 hover:border-indigo-500/30' : 'bg-white border-[#27187E]/10 hover:border-[#27187E]/30 shadow-sm hover:shadow-lg'}`}>
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 shrink-0 transition-all ${isDarkMode ? 'bg-indigo-500/10 group-hover:bg-indigo-600' : 'bg-[#27187E]/5 group-hover:bg-[#27187E]'}`}>
                          <Briefcase size={20} className={`transition-colors ${isDarkMode ? 'text-indigo-400 group-hover:text-white' : 'text-[#27187E] group-hover:text-white'}`} />
                        </div>
                        <h3 className={`font-black text-base mb-1 leading-tight ${headingCls}`}>{job.title}</h3>
                        <p className={`text-sm font-bold mb-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{job.company}</p>
                        {job.location && <p className={`text-xs font-medium mb-4 ${mutedCls}`}>📍 {job.location}</p>}
                        <button className={`mt-auto w-full py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isDarkMode ? 'bg-white/5 text-white hover:bg-indigo-600' : 'bg-[#27187E]/5 text-[#27187E] hover:bg-[#27187E] hover:text-white'}`}>
                          View Details →
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-32 gap-4 opacity-30">
                    <Briefcase size={64} />
                    <p className="font-black uppercase tracking-[0.4em] text-xs">No listings yet — click Sync Now</p>
                  </div>
                )}
              </div>
            )
          )}

          {/* ── Roadmaps View ────────────────────────────────────────────── */}
          {activeTab === 'roadmaps' && (
            <div className="p-6 md:p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className={`text-2xl font-black tracking-tighter mb-1 ${headingCls}`}>Strategic Roadmaps</h2>
                  <p className={mutedCls}>Manage your long-term learning and career roadmaps.</p>
                </div>
                <button 
                  onClick={() => navigate('/skill-tree/new')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 border border-indigo-500 text-xs font-black text-white hover:bg-indigo-500 transition-all shadow-lg active:scale-95 group"
                >
                  <Plus size={16} /> New Roadmap
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {myTrees.filter(t => t.engine_mode === 'roadmap').length === 0 ? (
                  <div className={`${card} col-span-full py-20 flex flex-col items-center justify-center opacity-40 border-dashed`}>
                    <Map size={48} className="mb-4" />
                    <p className="font-bold text-xs uppercase tracking-widest text-center">No roadmaps here. Switch engine mode in builder to create one.</p>
                  </div>
                ) : (
                  myTrees.filter(t => t.engine_mode === 'roadmap').map(tree => renderTreeCard(tree))
                )}
              </div>
            </div>
          )}

          {/* ── Projects View ───────────────────────────────────────────── */}
          {activeTab === 'projects' && (
            <div className="p-6 md:p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className={`text-2xl font-black tracking-tighter mb-1 ${headingCls}`}>Project Architecture Flows</h2>
                  <p className={mutedCls}>Design and track complex project implementations.</p>
                </div>
                <button 
                  onClick={() => navigate('/skill-tree/new')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 border border-indigo-500 text-xs font-black text-white hover:bg-indigo-500 transition-all shadow-lg active:scale-95 group"
                >
                  <Plus size={16} /> New Flow
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {myTrees.filter(t => t.engine_mode === 'project-flow').length === 0 ? (
                  <div className={`${card} col-span-full py-20 flex flex-col items-center justify-center opacity-40 border-dashed`}>
                    <FolderKanban size={48} className="mb-4" />
                    <p className="font-bold text-xs uppercase tracking-widest text-center">No project flows yet. Start a new canvas to begin.</p>
                  </div>
                ) : (
                  myTrees.filter(t => t.engine_mode === 'project-flow').map(tree => renderTreeCard(tree))
                )}
              </div>
            </div>
          )}

          {/* ── Timelines View ────────────────────────────────────────────── */}
          {activeTab === 'timelines' && (
            <div className="p-6 md:p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className={`text-2xl font-black tracking-tighter mb-1 ${headingCls}`}>Temporal Timelines</h2>
                  <p className={mutedCls}>Coordinate your schedule and long-term project events.</p>
                </div>
                <button 
                  onClick={() => navigate('/skill-tree/new')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 border border-indigo-500 text-xs font-black text-white hover:bg-indigo-500 transition-all shadow-lg active:scale-95 group"
                >
                  <Plus size={16} /> New Timeline
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {myTrees.filter(t => t.engine_mode === 'timeline').length === 0 ? (
                  <div className={`${card} col-span-full py-20 flex flex-col items-center justify-center opacity-40 border-dashed`}>
                    <Clock size={48} className="mb-4" />
                    <p className="font-bold text-xs uppercase tracking-widest text-center">No timeline flows yet. Switch engine mode to begin.</p>
                  </div>
                ) : (
                  myTrees.filter(t => t.engine_mode === 'timeline').map(tree => renderTreeCard(tree))
                )}
              </div>
            </div>
          )}

          {/* ── Deadline Radar View ─────────────────────────────────────────── */}
          {activeTab === 'radar' && (
            <div className="p-6 md:p-8 max-w-5xl mx-auto">
              <div className="mb-10">
                <h2 className={`text-2xl font-black tracking-tighter mb-1 ${headingCls}`}>Deadline Radar</h2>
                <p className={mutedCls}>Upcoming milestones and exams from all your active engines.</p>
              </div>

              <div className="space-y-4">
                {myTrees.flatMap(t => t.nodes.filter(n => (n.type === 'Deadline' || n.type === 'Exam Date' || n.type === 'Milestone' || n.due_date || n.is_deadline || n.is_critical)).map(n => ({...n, treeTitle: t.title}))).length === 0 ? (
                  <div className={`${card} py-20 flex flex-col items-center justify-center opacity-40 border-dashed`}>
                    <Radar size={48} className="mb-4 animate-pulse" />
                    <p className="font-bold text-xs uppercase tracking-widest">Your radar is clear. No active deadlines detected.</p>
                  </div>
                ) : (
                  myTrees.flatMap(t => t.nodes
                    .filter(n => (n.type === 'Deadline' || n.type === 'Exam Date' || n.type === 'Milestone' || n.due_date || n.is_deadline || n.is_critical))
                    .map(n => ({...n, treeTitle: t.title}))
                  )
                  .sort((a,b) => (a.due_date || '9999').localeCompare(b.due_date || '9999'))
                  .map((node, idx) => (
                    <div key={idx} className={`${card} flex items-center gap-6 group hover:translate-x-1 duration-300 ${node.is_critical ? 'border-rose-500/50 bg-rose-500/5' : ''}`}>
                      <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 ${
                        node.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' :
                        (node.is_critical || (node.due_date && new Date(node.due_date) < new Date())) ? 'bg-rose-500/10 text-rose-500 animate-pulse' :
                        'bg-indigo-500/10 text-indigo-500'
                      }`}>
                         <div className="text-[10px] font-black uppercase leading-none mb-1 opacity-70">
                            {node.due_date ? new Date(node.due_date).toLocaleString('default', { month: 'short' }) : (node.is_critical ? 'CRIT' : '---')}
                         </div>
                         <div className="text-xl font-black leading-none tracking-tighter">
                            {node.due_date ? new Date(node.due_date).getDate() : (node.is_critical ? '!' : '?')}
                         </div>
                      </div>
                      <div className="flex-1">
                         <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[9px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded-full ${
                                node.is_critical ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30' : node.is_deadline || node.type === 'Deadline' || node.type === 'Exam Date' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'
                            }`}>
                                {node.is_critical ? 'Critical Alert' : node.is_deadline ? 'Deadline' : node.type}
                            </span>
                            <span className={`text-[9px] font-bold ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                in {node.treeTitle}
                            </span>
                         </div>
                         <h4 className={`font-black text-sm uppercase tracking-tight ${headingCls}`}>{node.label}</h4>
                       </div>
                      <div className="text-right">
                         <div className={`text-xs font-black uppercase tracking-tighter mb-1 ${
                            node.status === 'completed' ? 'text-emerald-500' : node.is_critical ? 'text-rose-500 animate-pulse' : 'text-slate-500'
                         }`}>
                            {node.status === 'completed' ? 'Mission Success' : node.is_critical ? 'Immediate Attention Req.' : 'Awaiting Completion'}
                         </div>
                         <div className="text-[10px] font-bold text-slate-500">
                            {node.due_date ? `Due ${new Date(node.due_date).toLocaleDateString()}` : (node.is_critical ? 'Urgent Priority' : 'No date set')}
                         </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ── Logic Maps View ──────────────────────────────────────────────── */}
          {activeTab === 'logic-maps' && (() => {
            const ENGINE_DEFS = [
              {
                key: 'mindmap',
                label: 'Mind Map',
                icon: Brain,
                desc: 'Radial idea exploration from a central topic',
                gradFrom: 'from-violet-600',
                gradTo: 'to-purple-700',
                accent: 'text-violet-400',
                accentBg: 'bg-violet-500/10',
                accentBorder: 'border-violet-500/30',
                badge: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
              },
              {
                key: 'businessflow',
                label: 'Business Flow',
                icon: GitBranch,
                desc: 'BPMN process flow with decision gateways',
                gradFrom: 'from-emerald-600',
                gradTo: 'to-teal-700',
                accent: 'text-emerald-400',
                accentBg: 'bg-emerald-500/10',
                accentBorder: 'border-emerald-500/30',
                badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
              },
              {
                key: 'orgchart',
                label: 'Org Chart',
                icon: Building2,
                desc: 'Corporate hierarchy — roles, teams, departments',
                gradFrom: 'from-amber-500',
                gradTo: 'to-orange-600',
                accent: 'text-amber-400',
                accentBg: 'bg-amber-500/10',
                accentBorder: 'border-amber-500/30',
                badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
              },
            ];

            const filtered = logicMapFilter === 'all'
              ? myLogicMaps
              : myLogicMaps.filter(m => m.map_type === logicMapFilter);

            return (
              <div className="p-6 md:p-8 max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex items-start justify-between">
                  <div>
                    <h2 className={`text-2xl font-black tracking-tighter mb-1 ${headingCls}`}>Logic Maps</h2>
                    <p className={mutedCls}>Mind Maps · Business Flows · Org Charts — each with its own Dagre auto-layout engine.</p>
                  </div>
                </div>

                {/* Engine launcher cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
                  {ENGINE_DEFS.map(eng => (
                    <div key={eng.key} className={`group relative overflow-hidden p-6 rounded-2xl border transition-all hover:-translate-y-1 cursor-pointer ${isDarkMode ? 'bg-slate-900/60 border-white/5 hover:border-white/10' : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-lg'}`}>
                      <div className={`absolute inset-0 bg-gradient-to-br ${eng.gradFrom} ${eng.gradTo} opacity-0 group-hover:opacity-5 transition-opacity`} />
                      <div className="flex items-center justify-between mb-4">
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${eng.gradFrom} ${eng.gradTo} shadow-lg`}>
                          <eng.icon size={20} className="text-white" />
                        </div>
                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${eng.badge}`}>
                          {myLogicMaps.filter(m => m.map_type === eng.key && m.user_id === user?.id).length} maps
                        </span>
                      </div>
                      <h3 className={`font-black text-base mb-1 tracking-tight ${headingCls}`}>{eng.label}</h3>
                      <p className={`text-xs font-medium mb-5 leading-relaxed ${mutedCls}`}>{eng.desc}</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/logic-map/${eng.key}/new`)}
                          className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-white bg-gradient-to-r ${eng.gradFrom} ${eng.gradTo} hover:opacity-90 shadow-lg active:scale-95`}
                        >
                          + New {eng.label}
                        </button>
                        <button
                          onClick={() => setLogicMapFilter(logicMapFilter === eng.key ? 'all' : eng.key)}
                          className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${logicMapFilter === eng.key ? `${eng.accentBg} ${eng.accent} ${eng.accentBorder}` : isDarkMode ? 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10' : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'}`}
                        >
                          Filter
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Filter tabs */}
                <div className="flex items-center gap-2 mb-6 flex-wrap">
                  {['all', 'mindmap', 'businessflow', 'orgchart'].map(f => (
                    <button
                      key={f}
                      onClick={() => setLogicMapFilter(f)}
                      className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${logicMapFilter === f ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500/30' : isDarkMode ? 'bg-white/5 text-slate-500 border-transparent hover:text-slate-300' : 'bg-slate-50 text-slate-400 border-transparent hover:text-slate-700'}`}
                    >
                      {f === 'all' ? 'All Maps' : f === 'mindmap' ? 'Mind Maps' : f === 'businessflow' ? 'Business Flows' : 'Org Charts'}
                    </button>
                  ))}
                  <span className={`ml-auto text-[10px] font-bold ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                    {filtered.length} map{filtered.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {/* Maps grid */}
                {filtered.length === 0 ? (
                  <div className={`${card} py-20 flex flex-col items-center justify-center opacity-40 border-dashed`}>
                    <Network size={52} className="mb-4" />
                    <p className="font-black text-xs uppercase tracking-widest text-center">
                      {logicMapFilter === 'all' ? 'No logic maps yet — create your first one above.' : `No ${logicMapFilter} maps yet.`}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pb-12">
                    {filtered.map(lm => {
                      const eng = ENGINE_DEFS.find(e => e.key === lm.map_type) || ENGINE_DEFS[0];
                      const isOwner = lm.user_id === user?.id;
                      return (
                        <div key={lm.id} className={`${card} group hover:border-indigo-500/30 transition-all flex flex-col`}>
                          <div className="flex items-start justify-between mb-3">
                            <div className={`p-2 rounded-xl bg-gradient-to-br ${eng.gradFrom} ${eng.gradTo} shadow-lg`}>
                              <eng.icon size={16} className="text-white" />
                            </div>
                            <div className="flex gap-1.5 items-center">
                              <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${eng.badge}`}>
                                {eng.label}
                              </span>
                              <span className={`text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-full ${lm.is_public ? 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20' : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'}`}>
                                {lm.is_public ? 'Public' : 'Private'}
                              </span>
                            </div>
                          </div>
                          <h4 className={`font-black text-sm mb-1 ${headingCls}`}>{lm.title}</h4>
                          <p className={`text-[11px] font-medium mb-3 line-clamp-2 ${mutedCls}`}>{lm.description || 'No description.'}</p>
                          <div className={`text-[9px] font-bold mb-4 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                            {lm.nodes?.length || 0} nodes · {lm.edges?.length || 0} connections
                          </div>
                          <div className="mt-auto flex items-center gap-2 pt-3 border-t border-slate-800/20">
                            {!isOwner && (
                              <button
                                onClick={() => handleForkLogicMap(lm.id)}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${isDarkMode ? 'bg-white/5 text-slate-300 hover:bg-indigo-600 hover:text-white' : 'bg-slate-50 text-slate-600 hover:bg-indigo-600 hover:text-white'}`}
                              >
                                Fork →
                              </button>
                            )}
                            <button
                              onClick={() => navigate(`/logic-map/${lm.map_type}/${lm.id}`)}
                              className={`flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${isDarkMode ? 'bg-white/5 text-white hover:bg-indigo-600' : 'bg-[#27187E]/5 text-[#27187E] hover:bg-[#27187E] hover:text-white'}`}
                            >
                              {isOwner ? 'Open Engine →' : 'View →'}
                            </button>
                            {isOwner && (
                              <button
                                onClick={() => handleDeleteLogicMap(lm.id)}
                                className="p-1.5 rounded-lg text-rose-500/60 hover:bg-rose-500/10 hover:text-rose-400 transition-all"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* ── Quick Note View ───────────────────────────────────────────── */}
          {activeTab === 'notes' && (

            <div className="flex h-full overflow-hidden">
               {/* Sidebar: Notes List */}
               <div className={`w-80 border-r flex flex-col ${isDarkMode ? 'border-white/5 bg-slate-900/20' : 'border-slate-100 bg-slate-50/30'}`}>
                  <div className="p-6 border-b border-inherit flex items-center justify-between">
                     <h2 className={`text-lg font-black tracking-tight ${headingCls}`}>My Studio Docs</h2>
                     <button onClick={handleCreateNote} className="p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-all shadow-lg active:scale-95">
                        <Plus size={16} />
                     </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2 custom-scrollbar">
                     {notes.map(n => (
                        <button key={n.id} onClick={() => setActiveNote(n)}
                           className={`p-4 rounded-xl text-left border transition-all ${
                              activeNote?.id === n.id 
                                 ? 'bg-indigo-600/10 border-indigo-500/30 shadow-lg' 
                                 : (isDarkMode ? 'border-transparent hover:bg-white/5' : 'border-transparent hover:bg-white shadow-sm')
                           }`}>
                           <div className={`text-[13px] font-black truncate mb-1 ${activeNote?.id === n.id ? (isDarkMode ? 'text-white' : 'text-[#27187E]') : (isDarkMode ? 'text-slate-300' : 'text-slate-700')}`}>
                              {n.title || 'Untitled Note'}
                           </div>
                           <div className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5">
                              <Clock size={10} /> {new Date(n.updated_at).toLocaleDateString()}
                           </div>
                        </button>
                     ))}
                  </div>
               </div>
               
               {/* Main: Note Editor */}
               <div className="flex-1 flex flex-col p-8 overflow-y-auto custom-scrollbar">
                  {activeNote ? (
                     <div className="max-w-3xl mx-auto w-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex items-center justify-between gap-4">
                           <input 
                              value={activeNote.title} 
                              onChange={(e) => setActiveNote({...activeNote, title: e.target.value})}
                              onBlur={() => handleUpdateNote(activeNote.id, activeNote.title, activeNote.content)}
                              className={`bg-transparent border-none text-3xl font-black tracking-tighter w-full focus:outline-none ${headingCls}`}
                              placeholder="Note Title..."
                           />
                           <button onClick={() => handleDeleteNote(activeNote.id)} className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all">
                              <Archive size={18} />
                           </button>
                        </div>
                        <textarea 
                           value={activeNote.content}
                           onChange={(e) => setActiveNote({...activeNote, content: e.target.value})}
                           onBlur={() => handleUpdateNote(activeNote.id, activeNote.title, activeNote.content)}
                           className={`flex-1 min-h-[500px] bg-transparent border-none outline-none resize-none text-base font-medium leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}
                           placeholder="Start typing your ideas here..."
                        />
                     </div>
                  ) : (
                     <div className="flex-1 flex flex-col items-center justify-center opacity-30 select-none pointer-events-none">
                        <StickyNote size={80} className="mb-6" />
                        <h2 className="text-xl font-black uppercase tracking-[0.4em]">Select a note or create one</h2>
                     </div>
                  )}
               </div>
            </div>
          )}

          {/* ── Focus Hub View ───────────────────────────────────────────── */}
          {activeTab === 'focus' && (
            <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8 max-w-6xl mx-auto h-full overflow-y-auto custom-scrollbar">
               <div className="flex-1 flex flex-col items-center justify-center gap-12">
                  <div className="relative group">
                     {/* Circular Progress Ring (Pseudo) */}
                     <div className={`w-80 h-80 rounded-full border-8 flex flex-col items-center justify-center shadow-[0_0_100px_rgba(79,70,229,0.1)] transition-all duration-700 ${
                        isFocusActive ? 'border-indigo-600 scale-105 shadow-indigo-600/20' : 'border-slate-800'
                     }`}>
                        <div className={`text-6xl font-black tabular-nums tracking-tighter ${headingCls}`}>
                           {Math.floor(focusTime / 60)}:{String(focusTime % 60).padStart(2, '0')}
                        </div>
                        <div className="text-xs font-black uppercase tracking-[0.4em] text-slate-500 mt-2">
                           Deep Focus
                        </div>
                     </div>
                  </div>

                  <div className="flex items-center gap-4">
                     <button 
                        onClick={() => setIsFocusActive(!isFocusActive)}
                        className={`w-40 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl active:scale-95 ${
                           isFocusActive ? 'bg-amber-500 text-white' : 'bg-indigo-600 text-white'
                        }`}>
                        {isFocusActive ? 'Pause Session' : 'Start Focus'}
                     </button>
                     <button 
                         onClick={() => { setIsFocusActive(false); setFocusTime(25*60); }}
                         className={`p-4 rounded-2xl border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-white border-slate-100 text-slate-400 hover:text-indigo-600'}`}>
                        <Timer size={20} />
                     </button>
                  </div>
               </div>

               <div className={`w-full md:w-96 rounded-3xl p-8 border flex flex-col scroll-py-4 ${isDarkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
                  <h3 className={`text-xl font-black mb-6 tracking-tight ${headingCls}`}>Focus History</h3>
                  <div className="flex-1 space-y-4">
                     {focusHistory.length === 0 ? (
                        <div className="py-12 flex flex-col items-center justify-center opacity-30 text-center gap-4">
                           <Timer size={40} />
                           <p className="text-xs font-bold uppercase tracking-widest">No focus logs yet.</p>
                        </div>
                     ) : (
                        focusHistory.map((s, idx) => (
                           <div key={idx} className="flex items-center gap-4 p-4 rounded-2xl bg-indigo-600/5 border border-indigo-500/10">
                              <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
                                 <Clock size={14} />
                              </div>
                              <div className="flex-1">
                                 <div className={`text-sm font-bold ${headingCls}`}>{s.task_label || 'Focus Session'}</div>
                                 <div className="text-[10px] font-bold text-slate-500">{new Date(s.completed_at).toLocaleString()}</div>
                              </div>
                              <div className="text-xs font-black text-indigo-500">{s.duration_minutes}m</div>
                           </div>
                        ))
                     )}
                  </div>
               </div>
            </div>
          )}

          {/* ── Resource Vault View ────────────────────────────────────────── */}
          {activeTab === 'vault' && (
            <div className="p-6 md:p-8 max-w-6xl mx-auto">
               <div className="mb-10">
                  <h2 className={`text-3xl font-black tracking-tighter mb-1 ${headingCls}`}>Resource Vault</h2>
                  <p className={mutedCls}>Master collection of every documentation, video, and resource found in your pathways.</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myTrees.flatMap(t => t.nodes.flatMap(n => (n.resource_links || []).map(r => ({...r, tree: t.title, node: n.label})))).length === 0 ? (
                     <div className={`${card} col-span-full py-20 flex flex-col items-center justify-center opacity-30 border-dashed`}>
                        <Database size={64} className="mb-4" />
                        <p className="font-black uppercase tracking-[0.4em] text-xs">Your vault is empty. Add links to nodes in the builder.</p>
                     </div>
                  ) : (
                     myTrees.flatMap(t => t.nodes.flatMap(n => (n.resource_links || []).map(r => ({...r, tree: t.title, node: n.label})))).map((r, idx) => (
                        <a key={idx} href={r.url} target="_blank" rel="noopener noreferrer" 
                           className={`${card} group hover:border-indigo-500/40 hover:-translate-y-1 duration-300 flex flex-col h-full`}>
                           <div className="flex items-start justify-between mb-4">
                              <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                                 <Globe size={20} />
                              </div>
                              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-2 py-1 rounded bg-slate-100/10 border border-slate-100/10">
                                 Link Saved
                              </div>
                           </div>
                           <h3 className={`font-black text-sm mb-2 leading-tight group-hover:text-indigo-500 transition-colors ${headingCls}`}>{r.title}</h3>
                           <p className="text-[10px] font-bold text-slate-500 line-clamp-1 mb-4 opacity-70">{r.url}</p>
                           <div className="mt-auto pt-4 border-t border-inherit flex items-center justify-between">
                              <div className="text-[9px] font-black uppercase tracking-widest text-[#27187E]/60">
                                 From {r.tree}
                              </div>
                              <div className="text-[9px] font-bold text-slate-400 truncate max-w-[100px]">
                                 {r.node}
                              </div>
                           </div>
                        </a>
                     ))
                  )}
               </div>
            </div>
          )}
          {/* ── Guilds / Community ────────────────────────────────────────── */}
          {activeTab === 'guilds' && (
            <div className="p-6 md:p-8 max-w-6xl mx-auto">
               <div className="mb-10 text-center max-w-2xl mx-auto">
                  <h2 className={`text-4xl font-black tracking-tighter mb-2 ${headingCls}`}>Join Your Guild</h2>
                  <p className={mutedCls}>The elite circles of Flownotic. Join a community that matches your current specialty to unlock group nodes and community resources.</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {guilds.map(g => (
                     <div key={g.id} className={`${card} flex flex-col gap-6 p-8 relative overflow-hidden group`}>
                        <div className="flex items-start justify-between relative z-10">
                           <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-indigo-600/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                              <Users size={28} />
                           </div>
                           <div className="text-right">
                              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Total Members</div>
                              <div className={`text-xl font-black ${headingCls}`}>{g.member_count}</div>
                           </div>
                        </div>
                        
                        <div className="relative z-10">
                           <h3 className={`text-xl font-black mb-2 tracking-tight ${headingCls}`}>{g.name}</h3>
                           <p className={`text-xs font-medium leading-relaxed mb-6 ${mutedCls}`}>{g.description}</p>
                           
                           <div className="flex items-center gap-3">
                              {g.is_member ? (
                                 <div className="flex-1 py-3 bg-emerald-500/10 text-emerald-500 text-center rounded-xl text-xs font-black uppercase tracking-widest border border-emerald-500/20">
                                    Member of Guild
                                 </div>
                              ) : (
                                 <button 
                                    onClick={() => handleJoinGuild(g.id)}
                                    className="flex-1 py-3 bg-indigo-600 text-white hover:bg-indigo-500 text-center rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg active:scale-95"
                                 >
                                    Join Elite Circle
                                 </button>
                              )}
                              <button onClick={() => { setActiveGuild(g); setActiveTab('chats'); }} 
                                 className={`p-3 rounded-xl border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-white border-slate-100 text-[#27187E]'}`}>
                                 <MessageSquare size={18} />
                              </button>
                           </div>
                        </div>

                        {/* Aesthetic BG Pattern */}
                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-125 transition-transform duration-700">
                           <Globe size={180} />
                        </div>
                     </div>
                  ))}
               </div>
            </div>
          )}

          {/* ── Chat System ──────────────────────────────────────────────── */}
          {activeTab === 'chats' && (
            <div className="flex h-full overflow-hidden bg-transparent">
               {/* Left Sidebar: Active Chats */}
               <div className={`w-80 border-r flex flex-col ${isDarkMode ? 'border-white/5 bg-slate-900/20' : 'border-slate-100 bg-slate-50/20'}`}>
                  <div className="p-6 border-b border-inherit">
                     <h2 className={`text-lg font-black tracking-tight ${headingCls}`}>Channels</h2>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 custom-scrollbar">
                     <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2 px-2">Your Guilds</div>
                     {guilds.filter(g => g.is_member).length === 0 ? (
                        <p className="text-[10px] p-4 text-center opacity-40 font-bold">Join a guild to start chatting!</p>
                     ) : (
                        guilds.filter(g => g.is_member).map(g => (
                           <button key={g.id} onClick={() => setActiveGuild(g)}
                              className={`p-4 rounded-2xl border text-left transition-all ${
                                 activeGuild?.id === g.id 
                                    ? 'bg-indigo-600/10 border-indigo-500/30 shadow-lg' 
                                    : (isDarkMode ? 'border-transparent hover:bg-white/5' : 'border-transparent hover:bg-white')
                              }`}>
                              <div className={`text-xs font-black truncate ${activeGuild?.id === g.id ? (isDarkMode ? 'text-white' : 'text-indigo-600') : (isDarkMode ? 'text-slate-300' : 'text-slate-700')}`}>
                                 # {g.name}
                              </div>
                           </button>
                        ))
                     )}
                  </div>
               </div>

               {/* Right: Message Window */}
               <div className="flex-1 flex flex-col overflow-hidden">
                  {activeGuild ? (
                     <>
                        <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-white/5' : 'border-slate-100 bg-white shadow-sm'}`}>
                           <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-black">
                                 {activeGuild.name.charAt(0)}
                              </div>
                              <div className={`text-sm font-black tracking-tight ${headingCls}`}>#{activeGuild.name}</div>
                           </div>
                           <div className="text-[10px] font-black uppercase tracking-widest text-[#27187E] bg-indigo-50 px-2 py-1 rounded-full">
                              Member Verified
                           </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 space-y-6 flex flex-col custom-scrollbar">
                           {guildMessages.length === 0 ? (
                              <div className="flex-1 flex flex-col items-center justify-center opacity-20 transform -translate-y-4">
                                 <MessageSquare size={60} className="mb-4" />
                                 <p className="font-black uppercase tracking-[0.3em] text-xs">The channel is quiet... for now.</p>
                              </div>
                           ) : (
                              guildMessages.map((m, idx) => (
                                 <div key={idx} className={`flex flex-col ${m.sender_id === user?.id ? 'items-end' : 'items-start'}`}>
                                    <div className="flex items-center gap-2 mb-1 px-1">
                                       <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{m.sender_name}</span>
                                       <span className="text-[8px] font-bold text-slate-400 opacity-60">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                    </div>
                                    <div className={`px-5 py-3 rounded-2xl text-[13px] font-medium leading-relaxed max-w-[70%] border ${
                                       m.sender_id === user?.id 
                                          ? 'bg-indigo-600 text-white border-transparent' 
                                          : (isDarkMode ? 'bg-slate-900 border-white/5 text-slate-300' : 'bg-white border-slate-100 text-slate-700 shadow-sm')
                                    }`}>
                                       {m.content}
                                    </div>
                                 </div>
                              ))
                           )}
                        </div>

                        <form onSubmit={handleSendGuildMessage} className="p-6">
                           <div className={`flex items-center gap-2 p-2 rounded-2xl border shadow-2xl ${isDarkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-200'}`}>
                              <input 
                                 value={chatInputMessage}
                                 onChange={e => setChatInputMessage(e.target.value)}
                                 className="flex-1 bg-transparent border-none px-4 py-2 text-sm focus:outline-none placeholder:text-slate-500 font-medium"
                                 placeholder={`Message #${activeGuild.name}...`}
                              />
                              <button type="submit" disabled={!chatInputMessage.trim()}
                                 className="p-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40 transition-all active:scale-95 shadow-lg">
                                 <Send size={18} />
                              </button>
                           </div>
                        </form>
                     </>
                  ) : (
                     <div className="flex-1 flex flex-col items-center justify-center opacity-30 select-none">
                        <Users size={80} className="mb-6" />
                        <h2 className="text-xl font-black uppercase tracking-[0.4em]">Choose your community</h2>
                     </div>
                  )}
               </div>
            </div>
          )}
          
          {/* ── AI Advisor ────────────────────────────────────────────────── */}
          {activeTab === 'ai' && (
            <div className="flex flex-col max-w-3xl mx-auto p-6" style={{ height: '100%' }}>
              <div className={`flex items-center gap-3 mb-6 pb-4 border-b ${isDarkMode ? 'border-white/5' : 'border-[#27187E]/10'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDarkMode ? 'bg-indigo-600' : 'bg-[#27187E]'}`}>
                  <MessageSquare size={18} className="text-white" />
                </div>
                <div>
                  <div className={`text-sm font-black ${headingCls}`}>Flownotic AI Advisor</div>
                  <div className="text-xs font-bold text-emerald-500 flex items-center gap-1">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                    </span>
                    Online &amp; Analyzing your roadmap
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1 custom-scrollbar">
                {chatHistory.map((m, i) => (
                  <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {m.role === 'assistant' && (
                      <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${isDarkMode ? 'bg-indigo-600' : 'bg-[#27187E]'}`}>
                        <BrainCircuit size={14} className="text-white" />
                      </div>
                    )}
                    <div className={`px-5 py-3.5 rounded-2xl max-w-[80%] text-sm leading-relaxed font-medium border ${
                      m.role === 'user'
                        ? 'bg-[#27187E] text-white border-transparent rounded-tr-sm'
                        : (isDarkMode ? 'bg-slate-900 border-white/5 text-slate-200 rounded-tl-sm' : 'bg-white border-[#27187E]/10 text-slate-700 rounded-tl-sm shadow-sm')
                    }`}>{m.content}</div>
                  </div>
                ))}
                {isAiLoading && <div className="animate-pulse text-indigo-500 text-xs">Advisor is thinking...</div>}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleChat} className={`flex gap-3 p-2 rounded-2xl border shadow-xl ${isDarkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-[#27187E]/20'}`}>
                <input
                  value={chatInput} onChange={e => setChatInput(e.target.value)}
                  className={`flex-1 bg-transparent border-none rounded-xl px-4 py-3 text-sm focus:outline-none placeholder:text-slate-500 font-medium ${isDarkMode ? 'text-white' : 'text-slate-900'}`}
                  placeholder="Ask advisor..."
                />
                <button type="submit" disabled={!chatInput.trim() || isAiLoading}
                  className={`p-3 rounded-xl transition-all active:scale-95 disabled:opacity-40 text-white shadow-lg ${isDarkMode ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-[#27187E] hover:bg-[#2872A1]'}`}>
                  <Send size={18} />
                </button>
              </form>
            </div>
          )}
        </div>{/* end scrollable content */}
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: ${isDarkMode ? '#1e293b' : '#CBDDE9'}; border-radius: 10px; }
      `}</style>
    </div>
  );
}
