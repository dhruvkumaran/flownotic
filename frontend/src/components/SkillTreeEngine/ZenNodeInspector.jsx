import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Trash2, 
  Type, 
  GitBranch,
  ChevronDown,
  ChevronRight,
  Plus,
  Calendar,
  Code
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';

const allIconNames = Object.keys(LucideIcons).filter(k => /^[A-Z]/.test(k));

const TRIAGE_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'critical', label: 'Critical' }
];

const BASIC_STATUS_OPTIONS = [
    { value: 'not-started', label: 'Not Started', color: 'text-slate-500', bg: 'bg-slate-500/10 border-slate-500/20' },
    { value: 'in-progress', label: 'In Progress', color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/20' },
    { value: 'completed', label: 'Completed', color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { value: 'blocked', label: 'Blocked', color: 'text-rose-500', bg: 'bg-rose-500/10 border-rose-500/20' }
];

const STICKY_COLORS = [
  { value: '#fef9c3', label: 'Pastel Yellow' },
  { value: '#dbeafe', label: 'Pastel Blue' },
  { value: '#dcfce7', label: 'Pastel Green' },
  { value: '#fce7f3', label: 'Pastel Pink' },
  { value: '#f3e8ff', label: 'Pastel Purple' },
  { value: '#fee2e2', label: 'Pastel Red' },
  { value: '#ffedd5', label: 'Pastel Orange' },
  { value: '#1e293b', label: 'Slate' },
  { value: '#0f172a', label: 'Midnight' },
  { value: '#6366f1', label: 'Indigo' }
];

const EDGE_COLORS = [
  // Neutrals / Monochromes
  { value: '#64748b', label: 'Slate' },
  { value: '#6b7280', label: 'Gray' },
  { value: '#71717a', label: 'Zinc' },
  { value: '#737373', label: 'Neutral' },
  { value: '#1e293b', label: 'Dark Slate' },
  { value: '#ffffff', label: 'White' },
  // Warms
  { value: '#f43f5e', label: 'Rose' },
  { value: '#ef4444', label: 'Red' },
  { value: '#f97316', label: 'Orange' },
  { value: '#f59e0b', label: 'Amber' },
  { value: '#eab308', label: 'Yellow' },
  { value: '#84cc16', label: 'Lime' },
  // Cools (Greens/Cyans/Blues)
  { value: '#22c55e', label: 'Green' },
  { value: '#10b981', label: 'Emerald' },
  { value: '#14b8a6', label: 'Teal' },
  { value: '#06b6d4', label: 'Cyan' },
  { value: '#0ea5e9', label: 'Sky' },
  { value: '#3b82f6', label: 'Blue' },
  // Deep / Purples / Pinks
  { value: '#6366f1', label: 'Indigo' },
  { value: '#8b5cf6', label: 'Violet' },
  { value: '#a855f7', label: 'Purple' },
  { value: '#d946ef', label: 'Fuchsia' },
  { value: '#ec4899', label: 'Pink' },
  { value: '#4338ca', label: 'Deep Indigo' },
];

const ZenNodeInspector = ({ 
  isOwner, 
  isDarkMode,
  selectedNode,
  selectedEdge,
  updateNodeData,
  updateEdgeStyle,
  deleteNode,
  deleteEdge,
  addNode,
  addEdge,
  nodes = [],
  edges = []
}) => {
  const [formData, setFormData] = useState({
    heading: '',
    subHeading: '',
    icon: '',
    status: 'not-started',
    triage: 'draft',
    customLog: '',
    color: '',
    maxConnections: 1,
    isDeadline: false,
    dueDate: '',
    isCritical: false,
    metadata: {}
  });

  const [expanded, setExpanded] = useState({
    status: true,
    documentation: true,
    advanced: true
  });

  const [newMetaKey, setNewMetaKey] = useState('');
  const [newMetaValue, setNewMetaValue] = useState('');

  const [isIconDropdownOpen, setIsIconDropdownOpen] = useState(false);
  const [iconSearch, setIconSearch] = useState('');
  const iconDropdownRef = useRef(null);

  useEffect(() => {
    if (selectedNode) {
      const nodeData = selectedNode.data || {};
      const isCrit = Boolean(nodeData.isCritical || nodeData.is_critical || false);
      const stat = nodeData.status || 'not-started';
      const triageVal = nodeData.triage || (isCrit ? 'critical' : 'draft');
      const rawDueDate = nodeData.dueDate || nodeData.due_date || (typeof nodeData.deadline === 'string' ? nodeData.deadline : '');
      const safeDueDate = typeof rawDueDate === 'string' && rawDueDate.includes('T') ? rawDueDate.split('T')[0] : (typeof rawDueDate === 'string' ? rawDueDate : '');

      setFormData({
        heading: nodeData.heading || nodeData.label || '',
        subHeading: nodeData.subHeading || nodeData.description || '',
        icon: nodeData.icon || '',
        status: stat,
        triage: triageVal,
        customLog: nodeData.customLog || nodeData.progress_notes || nodeData.currentGoals || '',
        color: nodeData.color || '',
        maxConnections: nodeData.maxConnections || 1,
        isDeadline: Boolean(nodeData.isDeadline || nodeData.is_deadline || nodeData.type === 'Deadline' || nodeData.deadline),
        dueDate: safeDueDate,
        isCritical: triageVal === 'critical' || isCrit,
        metadata: nodeData.metadata || {}
      });
    }
  }, [selectedNode?.id]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (iconDropdownRef.current && !iconDropdownRef.current.contains(event.target)) {
        setIsIconDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!selectedNode && !selectedEdge) return (
    <div className={`h-full flex items-center justify-center text-center transition-all duration-500`}>
      <div className="flex flex-col items-center gap-4 animate-pulse">
        <div className={`p-4 rounded-full border ${isDarkMode ? 'bg-slate-800/20 border-slate-700/30' : 'bg-slate-50 border-slate-100'}`}>
          <Type className="w-6 h-6 text-slate-500" />
        </div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
          Select an item to inspect
        </p>
      </div>
    </div>
  );

  const handleUpdate = (field, value) => {
    let newData = { ...formData, [field]: value };
    if (field === 'triage') {
      newData.isCritical = (value === 'critical');
      newData.is_critical = (value === 'critical');
    }
    setFormData(newData);
    updateNodeData(selectedNode.id, newData);
  };

  const handleAddMetadata = () => {
    if (!newMetaKey.trim()) return;
    const updatedMeta = { ...formData.metadata, [newMetaKey]: newMetaValue };
    handleUpdate('metadata', updatedMeta);
    setNewMetaKey('');
    setNewMetaValue('');
  };

  const handleRemoveMetadata = (key) => {
    const updatedMeta = { ...formData.metadata };
    delete updatedMeta[key];
    handleUpdate('metadata', updatedMeta);
  };

  const filteredIcons = allIconNames
    .filter(name => name.toLowerCase().includes(iconSearch.toLowerCase()))
    .slice(0, 50);

  const CurrentIcon = formData.icon && LucideIcons[formData.icon] ? LucideIcons[formData.icon] : LucideIcons.Box;
  const toggleSec = (sec) => setExpanded(p => ({ ...p, [sec]: !p[sec] }));

  const SectionHeader = ({ title, secId }) => (
    <button 
      onClick={() => toggleSec(secId)}
      className={`flex items-center justify-between w-full py-2 group ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}
    >
      <span className="text-[10px] font-black uppercase tracking-[0.15em]">{title}</span>
      {expanded[secId] ? <ChevronDown className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100" /> : <ChevronRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100" />}
    </button>
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // EDGE INSPECTOR
  // ─────────────────────────────────────────────────────────────────────────────
  if (selectedEdge) {
    const edgeStyle = selectedEdge.style || {};
    const isAnimated = selectedEdge.animated || false;
    const strokeDash = edgeStyle.strokeDasharray || 'none';
    const edgeColor = edgeStyle.stroke || '#6366f1';

    return (
      <div className={`h-full flex flex-col flex-shrink-0 relative z-20 transition-all duration-500 overflow-hidden`}>
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <span className={`text-[10px] font-black uppercase tracking-[0.15em] ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>Edge Properties</span>
            
            <div className="flex flex-col gap-2 mt-2">
              <label className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Line Style & Type</label>
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => updateEdgeStyle(selectedEdge.id, { type: 'smoothstep' })}
                  disabled={!isOwner}
                  className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${selectedEdge.type === 'smoothstep' && selectedEdge.markerEnd?.type === 'arrowclosed' ? 'bg-sky-500 text-white border-sky-500' : (isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50')}`}
                >Default</button>
                <button
                  onClick={() => updateEdgeStyle(selectedEdge.id, { strokeDasharray: 'none', strokeLinecap: 'butt' })}
                  disabled={!isOwner}
                  className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${strokeDash === 'none' ? 'bg-sky-500 text-white border-sky-500' : (isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50')}`}
                >Solid</button>
                <button
                  onClick={() => updateEdgeStyle(selectedEdge.id, { strokeDasharray: '8 8', strokeLinecap: 'butt' })}
                  disabled={!isOwner}
                  className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${strokeDash === '8 8' ? 'bg-sky-500 text-white border-sky-500' : (isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50')}`}
                >Dashed</button>
                <button
                  onClick={() => updateEdgeStyle(selectedEdge.id, { strokeDasharray: '2 4', strokeLinecap: 'round' })}
                  disabled={!isOwner}
                  className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${strokeDash === '2 4' ? 'bg-sky-500 text-white border-sky-500' : (isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50')}`}
                >Dotted</button>
                <button
                  onClick={() => updateEdgeStyle(selectedEdge.id, { markerEnd: { type: 'arrowclosed', width: 20, height: 20, color: edgeColor } })}
                  disabled={!isOwner}
                  className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${selectedEdge.markerEnd?.type === 'arrowclosed' ? 'bg-sky-500 text-white border-sky-500' : (isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50')}`}
                >Arrow</button>
                <button
                  onClick={() => updateEdgeStyle(selectedEdge.id, { type: 'default' })}
                  disabled={!isOwner}
                  className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${selectedEdge.type === 'default' ? 'bg-sky-500 text-white border-sky-500' : (isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50')}`}
                >Curve</button>
                <button
                  onClick={() => updateEdgeStyle(selectedEdge.id, { markerEnd: undefined })}
                  disabled={!isOwner}
                  className={`col-span-2 py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${selectedEdge.markerEnd === undefined ? 'bg-sky-500 text-white border-sky-500' : (isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50')}`}
                >Open Loop</button>
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-2">
              <label className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Color</label>
              <div className="grid grid-cols-6 gap-2">
                {EDGE_COLORS.map(c => (
                  <button
                    key={c.value}
                    onClick={() => updateEdgeStyle(selectedEdge.id, { stroke: c.value, markerEnd: { ...selectedEdge.markerEnd, color: c.value } })}
                    disabled={!isOwner}
                    className={`h-8 rounded-full border-2 transition-all ${edgeColor === c.value ? 'scale-110 shadow-lg ring-2 ring-sky-500' : 'hover:scale-105'}`}
                    style={{ backgroundColor: c.value, borderColor: isDarkMode ? '#1e293b' : '#fff' }}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <label className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                <Activity className="w-3.5 h-3.5" /> Animated Flow
              </label>
              <input 
                type="checkbox"
                checked={isAnimated}
                disabled={!isOwner}
                onChange={(e) => updateEdgeStyle(selectedEdge.id, { animated: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-sky-500 focus:ring-sky-500 bg-transparent"
              />
            </div>
          </div>
        </div>

        {isOwner && (
          <div className="mt-6">
            <button 
              onClick={() => deleteEdge(selectedEdge.id)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-all duration-300 font-black uppercase tracking-wider text-[10px] group"
            >
              <Trash2 className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
              Delete Edge
            </button>
          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // NODE / ELEMENT INSPECTOR
  // ─────────────────────────────────────────────────────────────────────────────
  const shape = selectedNode?.data?.shape;
  const category = selectedNode?.data?.category || 'node';

  if (shape === 'StickyNote') {
    return (
      <div className={`h-full flex flex-col flex-shrink-0 relative z-20 transition-all duration-500 overflow-hidden`}>
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <span className={`text-[10px] font-black uppercase tracking-[0.15em] ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>Canvas Note Properties</span>
            
            <div className="flex flex-col gap-1.5">
              <label className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Note Title</label>
              <input
                type="text"
                value={formData.heading}
                disabled={!isOwner}
                onChange={(e) => handleUpdate('heading', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                  isDarkMode ? 'bg-[#0f1524]/50 border-slate-800 text-slate-100 focus:border-sky-500/50 outline-none' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-sky-400 outline-none'
                }`}
                placeholder="Note Title"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Content</label>
              <textarea
                value={formData.customLog}
                disabled={!isOwner}
                onChange={(e) => handleUpdate('customLog', e.target.value)}
                rows={6}
                className={`w-full border rounded-lg px-3 py-2 text-xs transition-all resize-none leading-relaxed shadow-inner ${
                  isDarkMode ? 'bg-[#0f1524]/50 border-slate-800 text-slate-300 focus:border-sky-500/50 outline-none' : 'bg-slate-50 border-slate-200 text-slate-700 focus:border-sky-400 outline-none'
                }`}
                placeholder="Write your note here..."
              />
            </div>

            <div className="flex flex-col gap-2 mt-2">
              <label className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Color</label>
              <div className="grid grid-cols-5 gap-2">
                {STICKY_COLORS.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => handleUpdate('color', c.value)}
                    disabled={!isOwner}
                    className={`h-8 rounded-lg border-2 transition-all flex items-center justify-center ${formData.color === c.value ? 'scale-110 ring-2 ring-sky-500 shadow-lg' : 'hover:scale-105'}`}
                    style={{ backgroundColor: c.value, borderColor: isDarkMode ? '#334155' : '#cbd5e1' }}
                    title={c.label}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {isOwner && (
          <div className="mt-6">
            <button 
              onClick={() => deleteNode(selectedNode.id)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-all duration-300 font-black uppercase tracking-wider text-[10px] group"
            >
              <Trash2 className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
              Delete Note
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col flex-shrink-0 relative z-20 transition-all duration-500 overflow-hidden`}>
      <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-5">
        
        {/* Status & Triage / Color Picker for Elements */}
        <div className="flex flex-col">
          <SectionHeader title={category === 'element' ? 'Visuals & Status' : 'Status & Triage'} secId="status" />
          {expanded.status && (
            <div className="flex flex-col gap-4 mt-2 animate-in fade-in slide-in-from-top-2 duration-200">
              
              {/* Triage Priority Segmented Control */}
              <div className="flex flex-col gap-1.5">
                <label className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                  Triage Priority
                </label>
                <div className={`flex p-1 rounded-lg ${isDarkMode ? 'bg-[#0f1524] border border-slate-800' : 'bg-slate-100 border border-slate-200'}`}>
                  {TRIAGE_OPTIONS.map((t) => {
                    const isActive = formData.triage === t.value;
                    return (
                      <button
                        key={t.value}
                        onClick={() => handleUpdate('triage', t.value)}
                        disabled={!isOwner}
                        className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${
                          isActive 
                          ? (isDarkMode 
                              ? (t.value === 'critical' ? 'bg-rose-500/20 text-rose-400 shadow-sm' : 'bg-sky-500/20 text-sky-400 shadow-sm') 
                              : (t.value === 'critical' ? 'bg-white text-rose-600 shadow-sm' : 'bg-white text-sky-600 shadow-sm'))
                          : (isDarkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700')
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Basic Editor Status Grid Picker */}
              <div className="flex flex-col gap-1.5">
                <label className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                  Progress Status {formData.triage === 'critical' ? '(Disabled in Critical Triage)' : ''}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {BASIC_STATUS_OPTIONS.map((status) => {
                    const isDisabled = !isOwner || formData.triage === 'critical';
                    return (
                      <button
                        key={status.value}
                        onClick={() => handleUpdate('status', status.value)}
                        disabled={isDisabled}
                        className={`flex items-center justify-center gap-2 p-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border ${
                          formData.status === status.value 
                          ? `${status.bg} ${status.color} shadow-sm`
                          : (isDarkMode ? 'bg-slate-900/40 border-slate-700/50 text-slate-500 hover:bg-slate-800' : 'bg-white border-slate-200/60 text-slate-400 hover:bg-slate-50')
                        } ${isDisabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                      >
                        {status.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Deadline Toggle & Date Picker - HIDE FOR ELEMENTS */}
              {category !== 'element' && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      <Calendar className="w-3.5 h-3.5" /> Deadline
                    </label>
                    <input 
                      type="checkbox"
                      checked={formData.isDeadline}
                      disabled={!isOwner}
                      onChange={(e) => handleUpdate('isDeadline', e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-sky-500 focus:ring-sky-500 bg-transparent"
                    />
                  </div>
                  {formData.isDeadline && (
                    <input
                      type="date"
                      value={formData.dueDate}
                      disabled={!isOwner}
                      onChange={(e) => handleUpdate('dueDate', e.target.value)}
                      className={`w-full border rounded-lg px-3 py-2 text-xs font-bold tracking-tight transition-all shadow-inner ${
                          isDarkMode 
                          ? 'bg-[#0f1524]/50 border-slate-800 text-slate-300 focus:border-sky-500/50' 
                          : 'bg-slate-50 border-slate-200 text-slate-700 focus:border-sky-400'
                      }`}
                    />
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className={`h-px w-full ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />

        {/* Documentation / Content */}
        <div className="flex flex-col">
          <SectionHeader title="Content & Details" secId="documentation" />
          {expanded.documentation && (
            <div className="flex flex-col gap-4 mt-2 animate-in fade-in slide-in-from-top-2 duration-200">
              
              <div className="flex flex-col gap-1.5">
                <input
                  type="text"
                  value={formData.heading}
                  disabled={!isOwner}
                  onChange={(e) => handleUpdate('heading', e.target.value)}
                  className={`w-full border-b bg-transparent px-1 py-1.5 text-sm transition-all font-black tracking-tight ${
                      isDarkMode 
                      ? 'border-slate-800 text-slate-100 focus:border-sky-500/50 outline-none' 
                      : 'border-slate-200 text-slate-800 focus:border-sky-400 outline-none'
                  }`}
                  placeholder="Label / Heading"
                />
              </div>

              {/* Goals / Markdown - HIDE FOR ELEMENTS */}
              {category !== 'element' && (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                      Current Goals
                    </label>
                    <span className={`text-[8px] uppercase tracking-wider ${isDarkMode ? 'text-sky-500/50' : 'text-sky-500/70'}`}>
                      Markdown Supported
                    </span>
                  </div>
                  <textarea
                    value={formData.customLog}
                    disabled={!isOwner}
                    onChange={(e) => handleUpdate('customLog', e.target.value)}
                    rows={4}
                    className={`w-full border rounded-lg px-3 py-2 text-xs transition-all resize-none leading-relaxed shadow-inner ${
                        isDarkMode 
                        ? 'bg-[#0f1524]/50 border-slate-800 text-slate-300 focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/50 outline-none' 
                        : 'bg-slate-50 border-slate-200 text-slate-700 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 outline-none'
                    }`}
                    placeholder="Describe the node..."
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <div className={`h-px w-full ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />

        {/* Advanced Data (Key-Value, Connections) */}
        <div className="flex flex-col">
          <SectionHeader title="Advanced Data" secId="advanced" />
          {expanded.advanced && (
            <div className="flex flex-col gap-5 mt-2 animate-in fade-in slide-in-from-top-2 duration-200">
              
              {/* Connectivity Logic */}
              <div className="flex flex-col gap-2">
                <label className={`text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                  <GitBranch className="w-3 h-3" /> Connection Points
                </label>
                <div className="flex gap-2">
                  {[2, 3, 4].map((num) => (
                    <button
                      key={num}
                      onClick={() => handleUpdate('maxConnections', num)}
                      disabled={!isOwner}
                      className={`flex-1 flex items-center justify-center py-2 rounded-xl text-xs font-bold transition-all border ${
                        (formData.maxConnections || 2) === num
                          ? 'bg-indigo-500 border-indigo-500 text-white shadow-lg'
                          : (isDarkMode ? 'bg-slate-900/40 border-slate-700/50 text-slate-500 hover:bg-slate-800' : 'bg-white border-slate-200/60 text-slate-400 hover:bg-slate-50')
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              {/* Icon Picker - HIDE FOR ELEMENTS AND STICKIES */}
              {category !== 'element' && shape !== 'StickyNote' && (
                <div className="flex flex-col gap-1.5 relative" ref={iconDropdownRef}>
                  <label className={`text-[9px] font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                    Node Icon
                  </label>
                  <button
                    onClick={() => isOwner && setIsIconDropdownOpen(!isIconDropdownOpen)}
                    disabled={!isOwner}
                    className={`w-full flex items-center justify-between border rounded-lg px-3 py-2 text-xs transition-all ${
                        isDarkMode 
                        ? 'bg-[#0f1524]/50 border-slate-800 text-slate-300 hover:bg-[#0f1524]' 
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                        <CurrentIcon className="w-3.5 h-3.5" />
                        <span className="font-bold">{formData.icon || 'Default'}</span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 opacity-50" />
                  </button>
                  
                  {isIconDropdownOpen && (
                      <div className={`absolute top-full left-0 right-0 mt-1 p-2 border rounded-lg shadow-xl z-50 flex flex-col gap-2 ${isDarkMode ? 'bg-[#0f1524] border-slate-700' : 'bg-white border-slate-200'}`}>
                          <input 
                            type="text" 
                            autoFocus
                            placeholder="Search icons..." 
                            value={iconSearch}
                            onChange={(e) => setIconSearch(e.target.value)}
                            className={`w-full px-2 py-1.5 text-xs rounded border ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'} outline-none`}
                          />
                          <div className="grid grid-cols-5 gap-1 max-h-40 overflow-y-auto p-1 custom-scrollbar">
                              {filteredIcons.map(iconName => {
                                  const IconComp = LucideIcons[iconName];
                                  return (
                                      <button
                                        key={iconName}
                                        onClick={() => {
                                            handleUpdate('icon', iconName);
                                            setIsIconDropdownOpen(false);
                                        }}
                                        className={`p-1.5 flex items-center justify-center rounded hover:bg-sky-500/10 hover:text-sky-400 transition-colors ${formData.icon === iconName ? 'bg-sky-500/20 text-sky-400' : (isDarkMode ? 'text-slate-400' : 'text-slate-500')}`}
                                      >
                                          <IconComp className="w-4 h-4" />
                                      </button>
                                  );
                              })}
                          </div>
                      </div>
                  )}
                </div>
              )}

              {/* Key-Value Pair Builder */}
              <div className="flex flex-col gap-2">
                <label className={`text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                  <Code className="w-3 h-3" /> Metadata Properties
                </label>
                
                {Object.entries(formData.metadata || {}).map(([k, v]) => (
                  <div key={k} className={`flex items-center gap-2 p-1.5 rounded-lg border ${isDarkMode ? 'bg-[#0f1524] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <span className={`flex-1 text-[10px] font-mono truncate px-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{k}</span>
                    <span className={`flex-1 text-[10px] font-mono truncate px-1 border-l ${isDarkMode ? 'border-slate-800 text-sky-400' : 'border-slate-200 text-sky-600'}`}>{v}</span>
                    {isOwner && (
                      <button onClick={() => handleRemoveMetadata(k)} className="p-1 hover:text-rose-500 text-slate-500 transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}

                {isOwner && (
                  <div className={`flex flex-col gap-1.5 p-2 rounded-lg border ${isDarkMode ? 'bg-[#0f1524]/50 border-slate-800' : 'bg-slate-50/50 border-slate-200'}`}>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Key" 
                        value={newMetaKey}
                        onChange={e => setNewMetaKey(e.target.value)}
                        className={`flex-1 w-full text-[10px] font-mono px-2 py-1.5 rounded border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300 focus:border-sky-500/50' : 'bg-white border-slate-200 focus:border-sky-400'}`} 
                      />
                      <input 
                        type="text" 
                        placeholder="Value" 
                        value={newMetaValue}
                        onChange={e => setNewMetaValue(e.target.value)}
                        className={`flex-1 w-full text-[10px] font-mono px-2 py-1.5 rounded border outline-none ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300 focus:border-sky-500/50' : 'bg-white border-slate-200 focus:border-sky-400'}`} 
                      />
                    </div>
                    <button 
                      onClick={handleAddMetadata}
                      disabled={!newMetaKey.trim()}
                      className={`w-full py-1.5 mt-1 rounded text-[9px] font-black uppercase tracking-wider transition-all ${
                        newMetaKey.trim() 
                        ? (isDarkMode ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-200 hover:bg-slate-300 text-slate-700') 
                        : (isDarkMode ? 'bg-slate-900 text-slate-600 cursor-not-allowed' : 'bg-slate-100 text-slate-400 cursor-not-allowed')
                      }`}
                    >
                      + Add Property
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Footer Delete */}
      {isOwner && (
        <div className={`mt-6`}>
          <button 
            onClick={() => deleteNode(selectedNode.id)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white transition-all duration-300 font-black uppercase tracking-wider text-[10px] group"
          >
            <Trash2 className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
            Delete Node
          </button>
        </div>
      )}
    </div>
  );
};

export default ZenNodeInspector;
