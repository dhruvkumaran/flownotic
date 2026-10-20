import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Save, Sparkles, Play, ChevronLeft, Sun, Moon,
  Undo2, Redo2, MousePointer2, Hand, Download,
  Check, RefreshCcw, Globe, Lock, ChevronDown,
  Layers, LayoutTemplate, GitBranch, Copy, Scissors,
  LayoutDashboard, Maximize, Code2, MoreHorizontal, X
} from 'lucide-react';
import useSkillTreeStore from '../../store/useSkillTreeStore';
import { getAutoLayout } from './DagreLayout';
import { toPng } from 'html-to-image';
import api from '../../api/axios';

const TopNavBar = ({ onSave, onFork, onGoBack, isSaving, lastSaved: manualLastSaved, currentUser, isDarkMode, toggleDarkMode, mode, currentMap, onMigrate }) => {
  const navigate = useNavigate();
  const {
    nodes, edges, setNodes, setEdges, treeInfo, setTreeInfo,
    undo, redo, past, future, dragMode, setDragMode,
    autoSaveStatus, lastEdited, takeSnapshot
  } = useSkillTreeStore();

  const isOwner = !treeInfo?.userId || treeInfo?.userId === currentUser?.id;
  // A map that is already in Zen mode cannot be downgraded (one-way street)
  const isZenLocked = currentMap?.editor_mode === 'zen';
  const [showModeDropdown, setShowModeDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const dropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const [relativeTime, setRelativeTime] = useState('');

  const handleAutoLayout = () => {
    takeSnapshot();
    const direction = (treeInfo?.engineMode === 'project-flow' || treeInfo?.engineMode === 'timeline') ? 'LR' : 'TB';
    const { nodes: layoutedNodes, edges: layoutedEdges } = getAutoLayout(nodes, edges, direction);
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
  };

  useEffect(() => {
    if (!lastEdited) return;
    const updateTime = () => {
      const diff = Math.floor((new Date() - new Date(lastEdited)) / 1000);
      if (diff < 60) setRelativeTime('just now');
      else if (diff < 3600) setRelativeTime(`${Math.floor(diff / 60)}m ago`);
      else setRelativeTime(`${Math.floor(diff / 3600)}h ago`);
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, [lastEdited]);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setShowModeDropdown(false);
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) setShowMobileMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleExport = () => {
    const wrapper = document.querySelector('.react-flow');
    if (!wrapper) return;
    toPng(wrapper, {
      backgroundColor: isDarkMode ? '#020617' : '#FAFBFF',
      filter: (node) => {
        if (
          node?.classList?.contains('react-flow__controls') ||
          node?.classList?.contains('react-flow__minimap') ||
          node?.classList?.contains('react-flow__panel')
        ) return false;
        return true;
      }
    }).then((dataUrl) => {
      const img = new Image();
      img.src = dataUrl;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        ctx.font = 'bold 24px Inter, sans-serif';
        ctx.fillStyle = isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(39,24,126,0.1)';
        ctx.textAlign = 'right';
        ctx.fillText('DESIGNED WITH FLOWNOTIC', canvas.width - 40, canvas.height - 40);
        const link = document.createElement('a');
        link.download = `flownotic-${(treeInfo?.title || 'blueprint').replace(/\s+/g, '-').toLowerCase()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      };
    });
  };

  const engineModes = [
    { value: 'skill-tree', label: 'Skill Tree Builder', icon: LayoutTemplate },
    { value: 'roadmap', label: 'Roadmap Builder', icon: GitBranch },
    { value: 'project-flow', label: 'Project Flow Builder', icon: Layers },
    { value: 'timeline', label: 'Timeline Builder', icon: ChevronLeft },
  ];
  const currentEngineMode = engineModes.find(m => m.value === (treeInfo?.engineMode || 'skill-tree')) || engineModes[0];

  const editorModes = [
    { id: 'basic', label: 'Basic', Icon: LayoutDashboard },
    { id: 'zen',   label: 'Zen',   Icon: Maximize },
    { id: 'dev',   label: 'Dev',   Icon: Code2 },
  ];

  const mobileTools = [
    // Auto-Layout is a Basic-mode feature; disabled in Zen (which manages its own layout).
    { label: 'Auto-Layout', Icon: Sparkles, action: () => { if (mode !== 'zen') { handleAutoLayout(); } setShowMobileMenu(false); }, disabled: mode === 'zen' },
    { label: 'Export PNG',  Icon: Download, action: () => { handleExport(); setShowMobileMenu(false); } },
    { label: 'Undo',        Icon: Undo2,   action: () => { undo(); setShowMobileMenu(false); }, disabled: past.length === 0 },
    { label: 'Redo',        Icon: Redo2,   action: () => { redo(); setShowMobileMenu(false); }, disabled: future.length === 0 },
  ];

  const dragModeTools = [
    { id: 'select', label: 'Select Mode', Icon: MousePointer2 },
    // Pan is a Basic-mode canvas-drag tool. In Zen mode the canvas pans natively.
    { id: 'pan',    label: 'Pan Mode',    Icon: Hand, basicOnly: true },
    { id: 'cut',    label: 'Cut Mode',    Icon: Scissors, danger: true },
  ];

  const handleModeChange = async (targetMode) => {
    if (targetMode === 'basic') {
      // One-way street: cannot downgrade a Zen map to Basic
      if (isZenLocked) return;
      navigate(`/skill-tree/${currentMap?.id || 'new'}`);
      return;
    }

    if (targetMode === 'zen') {
      // Condition A: no existing map → go to the Zen gate (modal)
      if (!currentMap) {
        navigate('/editor/zen');
        return;
      }
      // Already Zen → nothing to do (we are already on the right URL)
      if (currentMap.editor_mode === 'zen') return;

      // Condition B: Basic map → confirm and migrate
      if (currentMap.editor_mode === 'basic' || !currentMap.editor_mode) {
        // Guard: map must have a persisted ID before we can migrate it.
        // currentMap.id is null if the map was never saved (new unsaved canvas).
        if (!currentMap.id) {
          alert('Please save your map at least once before migrating to Zen Mode.');
          return;
        }

        const confirmed = window.confirm(
          'Migrate this map to Zen Mode? This cannot be undone.'
        );
        if (!confirmed) return;

        try {
          // Strictly await the full Axios response. Axios throws on non-2xx,
          // so the navigate below is guaranteed to run only after the DB
          // commit is confirmed — the server response carries the updated
          // editor_mode as proof that the write actually persisted.
          const response = await api.patch(`/api/maps/${currentMap.id}/migrate-to-zen`);

          // Double-check the server's own returned editor_mode as the
          // authoritative signal that the commit finished successfully.
          // This eliminates the race between DB commit and client navigation.
          if (response.data?.editor_mode !== 'zen') {
            throw new Error(
              `Unexpected editor_mode in response: ${response.data?.editor_mode}`
            );
          }

          // Raise the migration flag in the parent *before* navigate().
          // This ensures the auto-save effect's guard sees isMigrating=true
          // before the URL change causes any React re-render that could
          // schedule a new 3-second PUT timer.
          onMigrate?.();

          // DB commit confirmed — safe to navigate.
          navigate(`/editor/zen/${currentMap.id}`);
        } catch (error) {
          console.error('Migration failed:', error);
          alert('Migration failed. Please try again.');
        }
      }
      return;
    }

    if (targetMode === 'dev') {
      navigate(`/editor/dev/${currentMap?.id || 'new'}`);
    }
  };

  const surface = isDarkMode
    ? 'bg-[#020617]/90 border-slate-800/80 shadow-2xl'
    : 'bg-[#FAFBFF]/95 border-slate-200/80 shadow-sm';

  return (
    <header className={`h-14 px-3 md:px-6 backdrop-blur-xl border-b flex items-center justify-between relative z-50 transition-all duration-500 ${surface}`}>

      {/* ── LEFT: Back · Title · Engine Badge ── */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {/* Back */}
        <button
          onClick={onGoBack}
          className={`flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-xl border transition-all group ${
            isDarkMode
              ? 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-white hover:bg-indigo-500/20'
              : 'bg-white border-slate-200 text-slate-400 hover:text-indigo-600 shadow-sm'
          }`}
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        </button>

        {/* Title + engine badge column */}
        <div className="flex flex-col min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            {/* Editable title */}
            <input
              type="text"
              value={treeInfo?.title || ''}
              disabled={!isOwner}
              onChange={(e) => setTreeInfo({ title: e.target.value })}
              className={`bg-transparent border-none text-sm font-black focus:outline-none focus:ring-0 min-w-0 w-20 sm:w-36 truncate ${
                isDarkMode ? 'text-slate-100' : 'text-[#27187E]'
              } ${!isOwner ? 'cursor-default' : ''}`}
            />

            {/* Engine mode badge */}
            <div className="relative flex-shrink-0" ref={dropdownRef}>
              <button
                onClick={() => isOwner && setShowModeDropdown(v => !v)}
                disabled={!isOwner}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[9px] font-black uppercase tracking-widest transition-all ${
                  isDarkMode
                    ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/20'
                    : 'bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-100 shadow-sm'
                }`}
              >
                <span className="hidden sm:inline max-w-[80px] truncate">{currentEngineMode.label}</span>
                <span className="sm:hidden">{currentEngineMode.label.split(' ')[0]}</span>
                <ChevronDown size={10} className={`flex-shrink-0 transition-transform ${showModeDropdown ? 'rotate-180' : ''}`} />
              </button>

              {showModeDropdown && (
                <div className={`absolute top-full left-0 mt-2 w-52 rounded-xl border p-1 shadow-2xl z-[300] animate-in fade-in zoom-in-95 duration-150 ${
                  isDarkMode ? 'bg-[#0F172A] border-slate-700 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
                }`}>
                  {engineModes.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => { setTreeInfo({ engineMode: opt.value }); setShowModeDropdown(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-colors ${
                        treeInfo?.engineMode === opt.value
                          ? (isDarkMode ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600')
                          : (isDarkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-50')
                      }`}
                    >
                      <opt.icon size={14} className={treeInfo?.engineMode === opt.value ? 'text-indigo-500' : 'text-slate-400'} />
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sync status (sm+) */}
          <div className="hidden sm:flex items-center gap-1.5 mt-0.5">
            <div className={`flex items-center gap-1 transition-all ${autoSaveStatus === 'saving' || isSaving ? 'text-indigo-400 animate-pulse' : 'text-emerald-500/80'}`}>
              {autoSaveStatus === 'saving' || isSaving
                ? <RefreshCcw size={9} className="animate-spin" />
                : <Check size={9} className="stroke-[3px]" />
              }
              <span className="text-[8px] font-black uppercase tracking-[0.15em]">
                {autoSaveStatus === 'saving' || isSaving ? 'Syncing...' : 'Cloud Synced'}
              </span>
            </div>
            {lastEdited && relativeTime && (
              <>
                <div className={`w-1 h-1 rounded-full ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`} />
                <span className={`text-[8px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>{relativeTime}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── CENTER: Full tool strip (xl+) ── */}
      <div className="hidden xl:flex absolute left-1/2 -translate-x-1/2 items-center gap-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3">
          {/* Editor mode tabs */}
          {isOwner && (
            <div className={`flex items-center p-1 rounded-2xl border ${isDarkMode ? 'bg-slate-900/60 border-slate-800/80' : 'bg-white/80 border-slate-200/60 shadow-sm'}`}>
              {editorModes.map(({ id, label, Icon }) => {
                // One-way street: hide the Basic tab entirely when the map is Zen-locked
                const isBasicTabLocked = id === 'basic' && isZenLocked;
                if (isBasicTabLocked) return null;
                return (
                  <button
                    key={id}
                    onClick={() => handleModeChange(id)}
                    className={`flex items-center gap-1.5 px-3 h-8 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      mode === id
                        ? (isDarkMode ? 'bg-indigo-600 text-white shadow-md' : 'bg-[#27187E] text-white shadow-md')
                        : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100/50'
                    }`}
                  >
                    <Icon size={14} /> {label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Canvas tools */}
          <div className={`flex items-center p-1 rounded-2xl border ${isDarkMode ? 'bg-slate-900/60 border-slate-800/80' : 'bg-white/80 border-slate-200/60 shadow-sm'}`}>
            <button onClick={undo} disabled={past.length === 0} title="Undo"
              className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all ${past.length > 0 ? (isDarkMode ? 'text-slate-100 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-50') : 'text-slate-500 opacity-20 cursor-not-allowed'}`}>
              <Undo2 size={16} />
            </button>
            <button onClick={redo} disabled={future.length === 0} title="Redo"
              className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all ${future.length > 0 ? (isDarkMode ? 'text-slate-100 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-50') : 'text-slate-500 opacity-20 cursor-not-allowed'}`}>
              <Redo2 size={16} />
            </button>
            <div className={`w-px h-6 mx-1 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />
            {[
              { id: 'select', Icon: MousePointer2, label: 'Select' },
              // Pan is disabled in Zen mode — Zen canvas pans natively via touchpad/drag.
              { id: 'pan',    Icon: Hand,          label: 'Pan',  basicOnly: true },
              { id: 'cut',    Icon: Scissors,      label: 'Cut',  danger: true },
            ].map(({ id, Icon, label, danger, basicOnly }) => {
              const isDisabled = basicOnly && mode === 'zen';
              return (
                <button
                  key={id}
                  onClick={() => !isDisabled && setDragMode(id)}
                  disabled={isDisabled}
                  title={isDisabled ? 'Not available in Zen mode' : label}
                  className={`flex items-center gap-1.5 h-8 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    isDisabled
                      ? 'text-slate-600 opacity-30 cursor-not-allowed'
                      : dragMode === id
                        ? danger ? 'bg-rose-600 text-white' : (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-[#27187E] text-white')
                        : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100/50'
                  }`}
                >
                  <Icon size={14} /> {label}
                </button>
              );
            })}
            <div className={`w-px h-6 mx-1 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />
            {/* Auto-Layout: disabled in Zen mode */}
            <button
              onClick={mode !== 'zen' ? handleAutoLayout : undefined}
              disabled={mode === 'zen'}
              title={mode === 'zen' ? 'Not available in Zen mode' : 'Auto-Layout'}
              className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all ${
                mode === 'zen'
                  ? 'text-slate-600 opacity-30 cursor-not-allowed'
                  : (isDarkMode ? 'text-indigo-400 hover:bg-indigo-500/10' : 'text-indigo-600 hover:bg-indigo-50')
              }`}
            >
              <Sparkles size={16} />
            </button>
            <button onClick={handleExport} title="Export PNG"
              className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all ${isDarkMode ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-emerald-600 hover:bg-emerald-50'}`}>
              <Download size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ── RIGHT: Actions ── */}
      <div className="flex items-center gap-1.5 flex-shrink-0">

        {/* Theme toggle */}
        <button
          onClick={toggleDarkMode}
          className={`w-9 h-9 flex items-center justify-center rounded-xl border transition-all ${
            isDarkMode
              ? 'bg-slate-800/40 border-slate-700 text-amber-400 hover:bg-slate-800'
              : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500 shadow-sm'
          }`}
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Save / Fork */}
        <button
          disabled={isSaving || autoSaveStatus === 'saving'}
          onClick={isOwner ? onSave : onFork}
          className={`flex items-center gap-2 h-9 px-3 md:px-4 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50 hover:-translate-y-px ${
            isOwner
              ? 'bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500'
              : 'bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-500'
          }`}
        >
          {isSaving || autoSaveStatus === 'saving'
            ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : isOwner ? <Save className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />
          }
          <span className="hidden sm:inline">{isOwner ? 'Save' : 'Fork'}</span>
        </button>

        {/* Preview */}
        <button
          onClick={() => {
            if (!treeInfo?.id) return alert('Save your Blueprint first!');
            window.open(`/preview/skill-tree/${treeInfo.id}`, '_blank');
          }}
          className={`flex items-center gap-2 h-9 px-3 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all hover:-translate-y-px ${
            isDarkMode
              ? 'bg-slate-100/10 border-slate-700 text-white hover:bg-white hover:text-slate-900'
              : 'bg-[#27187E]/5 border-[#27187E]/20 text-[#27187E] hover:bg-[#27187E] hover:text-white shadow-sm'
          }`}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span className="hidden sm:inline">Preview</span>
        </button>

        {/* ⋯ Mobile overflow menu (hidden xl+) */}
        <div className="relative xl:hidden" ref={mobileMenuRef}>
          <button
            onClick={() => setShowMobileMenu(v => !v)}
            className={`w-9 h-9 flex items-center justify-center rounded-xl border transition-all ${
              isDarkMode
                ? 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-white'
                : 'bg-white border-slate-200 text-slate-500 shadow-sm'
            }`}
          >
            {showMobileMenu ? <X size={16} /> : <MoreHorizontal size={16} />}
          </button>

          {showMobileMenu && (
            <div
              className={`absolute top-full right-0 mt-2 w-64 rounded-2xl border p-2 shadow-2xl z-[300] animate-in fade-in slide-in-from-top-2 duration-150 ${
                isDarkMode ? 'bg-[#0a0f1e] border-slate-700' : 'bg-white border-slate-200'
              }`}
            >
              {/* Editor mode picker */}
              <p className={`text-[9px] font-black uppercase tracking-widest px-2 pt-1 pb-2 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                Editor Mode
              </p>
              <div className="flex gap-1 mb-3 px-1">
                {editorModes.map(({ id, label, Icon }) => {
                  // One-way street: hide Basic tab if map is already in Zen mode
                  if (id === 'basic' && isZenLocked) return null;
                  const isLocked = id !== 'basic'; // Zen & Dev locked on mobile
                  const isActive = mode === id;
                  return (
                    <div key={id} className="flex-1 relative">
                      <button
                        onClick={() => { if (!isLocked) { handleModeChange(id); setShowMobileMenu(false); } }}
                        disabled={isLocked}
                        className={`w-full flex flex-col items-center gap-1 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                          isLocked
                            ? (isDarkMode ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed' : 'bg-slate-100 text-slate-300 cursor-not-allowed')
                            : isActive
                              ? (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-[#27187E] text-white')
                              : (isDarkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-50 text-slate-500')
                        }`}
                      >
                        <Icon size={18} />
                        {label}
                      </button>
                      {/* Lock badge */}
                      {isLocked && (
                        <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-slate-700 rounded-full flex items-center justify-center">
                          <Lock size={8} className="text-slate-400" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {/* Desktop-only hint */}
              <p className={`text-[9px] text-center mb-3 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                🖥️ Zen &amp; Dev modes require a larger screen
              </p>

              <div className={`h-px mb-2 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />
              <p className={`text-[9px] font-black uppercase tracking-widest px-2 pt-1 pb-2 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                Canvas Mode
              </p>
              <div className="flex gap-1 mb-3 px-1">
                {dragModeTools.map(({ id, label, Icon, danger }) => (
                  <button
                    key={id}
                    onClick={() => { setDragMode(id); setShowMobileMenu(false); }}
                    className={`flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                      dragMode === id
                        ? danger
                          ? 'bg-rose-600 text-white'
                          : (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-[#27187E] text-white')
                        : (isDarkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-50 text-slate-500')
                    }`}
                  >
                    <Icon size={18} />
                    {id === 'select' ? 'Select' : id === 'pan' ? 'Pan' : 'Cut'}
                  </button>
                ))}
              </div>

              <div className={`h-px mb-2 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />
              <p className={`text-[9px] font-black uppercase tracking-widest px-2 pt-1 pb-2 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                Tools
              </p>

              {mobileTools.map(({ label, Icon, action, disabled }) => (
                <button
                  key={label}
                  onClick={action}
                  disabled={disabled}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    disabled
                      ? 'opacity-25 cursor-not-allowed'
                      : (isDarkMode ? 'text-slate-300 hover:bg-slate-800/60' : 'text-slate-700 hover:bg-slate-50')
                  }`}
                >
                  <Icon size={16} className={isDarkMode ? 'text-slate-500' : 'text-slate-400'} />
                  {label}
                </button>
              ))}

              <div className={`h-px my-2 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />

              {/* Visibility */}
              <button
                onClick={() => { isOwner && setTreeInfo({ isPublic: !treeInfo?.isPublic }); setShowMobileMenu(false); }}
                disabled={!isOwner}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isDarkMode ? 'text-slate-300 hover:bg-slate-800/60' : 'text-slate-700 hover:bg-slate-50'
                } ${!isOwner ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                {treeInfo?.isPublic
                  ? <><Globe size={16} className="text-emerald-400" /> Set to Private</>
                  : <><Lock size={16} className="text-slate-400" /> Set to Public</>
                }
              </button>
            </div>
          )}
        </div>

        {/* Public/Private (desktop xl+ only) */}
        <div className="hidden xl:flex items-center gap-2 ml-1">
          <div className={`w-px h-6 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />
          <button
            onClick={() => isOwner && setTreeInfo({ isPublic: !treeInfo?.isPublic })}
            disabled={!isOwner}
            className={`flex items-center gap-2 h-9 px-4 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${
              treeInfo?.isPublic
                ? (isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 text-emerald-600 border-emerald-200 shadow-sm')
                : (isDarkMode ? 'bg-slate-800/40 border-slate-700 text-slate-500 hover:text-white' : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 shadow-sm')
            } ${!isOwner ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {treeInfo?.isPublic ? <Globe size={14} /> : <Lock size={14} />}
            {treeInfo?.isPublic ? 'Public' : 'Private'}
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopNavBar;
