import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Trash2, 
  Type, 
  AlignLeft, 
  GitBranch,
  Search,
  ChevronDown,
  MessageSquareText,
  Activity
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import useSkillTreeStore from '../../store/useSkillTreeStore';

const allIconNames = Object.keys(LucideIcons).filter(k => /^[A-Z]/.test(k));

const STATUS_OPTIONS = [
    { value: 'not-started', label: 'Not Started', color: 'text-slate-500', bg: 'bg-slate-500/10 border-slate-500/20' },
    { value: 'in-progress', label: 'In Progress', color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/20' },
    { value: 'completed', label: 'Completed', color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { value: 'blocked', label: 'Blocked', color: 'text-rose-500', bg: 'bg-rose-500/10 border-rose-500/20' }
];

const STICKY_COLORS = [
  // Pastel/Light
  { value: '#fef9c3', label: 'Pastel Yellow' },
  { value: '#dbeafe', label: 'Pastel Blue' },
  { value: '#dcfce7', label: 'Pastel Green' },
  { value: '#fce7f3', label: 'Pastel Pink' },
  { value: '#f3e8ff', label: 'Pastel Purple' },
  { value: '#fee2e2', label: 'Pastel Red' },
  { value: '#ffedd5', label: 'Pastel Orange' },
  
  // Vibrant/Bright
  { value: '#eab308', label: 'Bright Yellow' },
  { value: '#3b82f6', label: 'Bright Blue' },
  { value: '#22c55e', label: 'Bright Green' },
  { value: '#ec4899', label: 'Bright Pink' },
  { value: '#a855f7', label: 'Bright Purple' },
  { value: '#ef4444', label: 'Bright Red' },
  { value: '#f97316', label: 'Bright Orange' },
  { value: '#06b6d4', label: 'Cyan' },
  { value: '#14b8a6', label: 'Teal' },
  
  // Dark/Deep
  { value: '#713f12', label: 'Deep Brown' },
  { value: '#1e3a8a', label: 'Deep Blue' },
  { value: '#14532d', label: 'Deep Green' },
  { value: '#701a75', label: 'Deep Plum' },
  { value: '#7f1d1d', label: 'Deep Red' },
  { value: '#431407', label: 'Burnt Orange' },
  { value: '#1e293b', label: 'Slate' },
  { value: '#0f172a', label: 'Midnight' },
  { value: '#6366f1', label: 'Indigo' },
  { value: '#8b5cf6', label: 'Violet' },
  { value: '#d946ef', label: 'Fuchsia' },
  { value: '#f43f5e', label: 'Rose' }
];

const NodeInspector = ({ isOwner, isDarkMode }) => {
  const { nodes, edges, selectedNode, updateNode, deleteNode, deleteEdge, setSelectedNode } = useSkillTreeStore();
  const shape = selectedNode?.data?.shape;
  
  const [formData, setFormData] = useState({
    heading: '',
    subHeading: '',
    icon: '',
    status: 'not-started',
    customLog: '',
    color: '',
    maxConnections: 1,
    isDeadline: false,
    dueDate: '',
    isCritical: false
  });

  const [isIconDropdownOpen, setIsIconDropdownOpen] = useState(false);
  const [iconSearch, setIconSearch] = useState('');
  const iconDropdownRef = useRef(null);

  useEffect(() => {
    if (selectedNode) {
      setFormData({
        heading: selectedNode.data.heading || selectedNode.data.label || '',
        subHeading: selectedNode.data.subHeading || selectedNode.data.description || '',
        icon: selectedNode.data.icon || '',
        status: selectedNode.data.status || 'not-started',
        customLog: selectedNode.data.customLog || selectedNode.data.progress_notes || '',
        color: selectedNode.data.color || '',
        maxConnections: selectedNode.data.maxConnections || 1,
        isDeadline: selectedNode.data.isDeadline || selectedNode.data.is_deadline || selectedNode.data.type === 'Deadline' || false,
        dueDate: selectedNode.data.dueDate || selectedNode.data.due_date ? (selectedNode.data.dueDate || selectedNode.data.due_date).split('T')[0] : '',
        isCritical: selectedNode.data.isCritical || selectedNode.data.is_critical || false
      });
    }
  }, [selectedNode]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (iconDropdownRef.current && !iconDropdownRef.current.contains(event.target)) {
        setIsIconDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!selectedNode) return (
    <div className={`w-80 backdrop-blur-xl border-l p-10 flex items-center justify-center text-center transition-all duration-500 ${isDarkMode ? 'bg-[#020617]/40 border-slate-800/60' : 'bg-white border-slate-200 shadow-xl'}`}>
      <div className="flex flex-col items-center gap-4 animate-pulse">
        <div className={`p-4 rounded-full border ${isDarkMode ? 'bg-slate-800/20 border-slate-700/30' : 'bg-slate-50 border-slate-100'}`}>
          <Type className="w-6 h-6 text-slate-500" />
        </div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
          Select a node to inspect
        </p>
      </div>
    </div>
  );

  const handleUpdate = (field, value) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    // Real-time update to the global store
    updateNode(selectedNode.id, newData);
  };

  const filteredIcons = allIconNames
    .filter(name => name.toLowerCase().includes(iconSearch.toLowerCase()))
    .slice(0, 50); // Limit to 50 to prevent performance issues

  const CurrentIcon = formData.icon && LucideIcons[formData.icon] ? LucideIcons[formData.icon] : LucideIcons.Box;

  return (
    <aside className={`w-80 h-full backdrop-blur-2xl border-l p-6 overflow-y-auto flex flex-col gap-8 flex-shrink-0 relative z-20 transition-all duration-500 ${isDarkMode ? 'bg-[#020617]/60 border-slate-800/60 shadow-2xl animate-in slide-in-from-right' : 'bg-[#FAFBFF]/95 border-slate-200/60 shadow-sm'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'bg-indigo-500/10 border border-indigo-500/20' : 'bg-indigo-600 text-white shadow-sm'}`}>
            <Type className="w-4 h-4" />
          </div>
          <h2 className={`text-[11px] font-black tracking-[0.2em] uppercase ${isDarkMode ? 'text-slate-100/90' : 'text-slate-400'}`}>
            Node Properties
          </h2>
        </div>
        <button 
          onClick={() => setSelectedNode(null)}
          className={`p-2 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800/60 text-slate-500' : 'hover:bg-slate-100 text-slate-400'}`}
        >
          <X className="w-4 h-4 hover:text-rose-500" />
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {/* Status Picker (Toggle Group) - HIDE FOR STICKY NOTES */}
        {selectedNode.data.shape !== 'StickyNote' && (
          <div className="flex flex-col gap-2">
            <label className={`text-[10px] font-black uppercase tracking-[0.2em] pl-1 flex items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              <Activity className="w-3 h-3" /> Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              {STATUS_OPTIONS.map((status) => (
                  <button
                      key={status.value}
                      onClick={() => handleUpdate('status', status.value)}
                      disabled={!isOwner}
                      className={`flex items-center justify-center gap-2 p-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border ${
                          formData.status === status.value 
                          ? `${status.bg} ${status.color} shadow-sm`
                          : (isDarkMode ? 'bg-slate-900/40 border-slate-700/50 text-slate-500 hover:bg-slate-800' : 'bg-white border-slate-200/60 text-slate-400 hover:bg-slate-50')
                      } ${!isOwner ? 'opacity-70 cursor-not-allowed' : ''}`}
                  >
                      {status.label}
                  </button>
              ))}
            </div>
          </div>
        )}

        {/* Sticky Note Color Picker */}
        {selectedNode.data.shape === 'StickyNote' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label className={`text-[10px] font-black uppercase tracking-[0.2em] pl-1 flex items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                <LucideIcons.Palette className="w-3 h-3" /> Note Color
              </label>
              <div className="grid grid-cols-7 gap-2">
                {STICKY_COLORS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => handleUpdate('color', color.value)}
                    disabled={!isOwner}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      formData.color === color.value 
                        ? 'border-indigo-500 scale-110 shadow-lg' 
                        : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.label}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Connectivity Logic */}
        {shape !== 'Text' && shape !== 'DashedBox' && shape !== 'Swimlane' && (
            <div className="flex flex-col gap-2 mt-4">
              <label className={`text-[10px] font-black uppercase tracking-[0.2em] pl-1 flex items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                <GitBranch className="w-3 h-3" /> {shape === 'StickyNote' ? 'Max Connections' : 'Connection Points'}
              </label>
              <div className="flex gap-2">
                {(shape === 'StickyNote' ? [1, 2, 3, 4] : [2, 3, 4]).map((num) => (
                  <button
                    key={num}
                    onClick={() => handleUpdate('maxConnections', num)}
                    disabled={!isOwner}
                    className={`flex-1 flex items-center justify-center py-2 rounded-xl text-xs font-bold transition-all border ${
                      (formData.maxConnections || (shape === 'StickyNote' ? 1 : 2)) === num
                        ? 'bg-indigo-500 border-indigo-500 text-white shadow-lg'
                        : (isDarkMode ? 'bg-slate-900/40 border-slate-700/50 text-slate-500 hover:bg-slate-800' : 'bg-white border-slate-200/60 text-slate-400 hover:bg-slate-50')
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
        )}

        {/* Heading */}
        <div className="flex flex-col gap-2">
          <label className={`text-[10px] font-black uppercase tracking-[0.2em] pl-1 flex items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            <Type className="w-3 h-3" /> Heading
          </label>
          <input
            type="text"
            value={formData.heading}
            disabled={!isOwner}
            onChange={(e) => handleUpdate('heading', e.target.value)}
            className={`w-full border rounded-xl px-4 py-3 text-sm transition-all font-black uppercase tracking-tight ${
                isDarkMode 
                ? 'bg-slate-900/60 border-slate-700/50 text-slate-100 focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10' 
                : 'bg-white border-slate-200/60 text-[#27187E] focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/5'
            } ${!isOwner ? 'cursor-default opacity-80' : ''}`}
            placeholder="e.g. Master React"
          />
        </div>

        {/* Sub Heading */}
        <div className="flex flex-col gap-2">
          <label className={`text-[10px] font-black uppercase tracking-[0.2em] pl-1 flex items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            <AlignLeft className="w-3 h-3" /> Sub Heading
          </label>
          <input
            type="text"
            value={formData.subHeading}
            disabled={!isOwner}
            onChange={(e) => handleUpdate('subHeading', e.target.value)}
            className={`w-full border rounded-xl px-4 py-3 text-sm transition-all font-bold tracking-tight ${
                isDarkMode 
                ? 'bg-slate-900/60 border-slate-700/50 text-slate-300 focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10' 
                : 'bg-white border-slate-200/60 text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/5'
            } ${!isOwner ? 'cursor-default opacity-80' : ''}`}
            placeholder="A short description..."
          />
        </div>

        {/* Icon Picker - HIDE FOR STICKY NOTES */}
        {selectedNode.data.shape !== 'StickyNote' && (
          <div className="flex flex-col gap-2 relative" ref={iconDropdownRef}>
            <label className={`text-[10px] font-black uppercase tracking-[0.2em] pl-1 flex items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              <CurrentIcon className="w-3 h-3" /> Icon
            </label>
            <button
              onClick={() => isOwner && setIsIconDropdownOpen(!isIconDropdownOpen)}
              disabled={!isOwner}
              className={`w-full flex items-center justify-between border rounded-xl px-4 py-3 text-sm transition-all ${
                  isDarkMode 
                  ? 'bg-slate-900/60 border-slate-700/50 text-slate-300 hover:bg-slate-800' 
                  : 'bg-white border-slate-200/60 text-slate-600 hover:bg-slate-50'
              } ${!isOwner ? 'cursor-default opacity-80' : ''}`}
            >
              <div className="flex items-center gap-3">
                  <CurrentIcon className="w-4 h-4" />
                  <span className="font-bold">{formData.icon || 'Default Icon'}</span>
              </div>
              <ChevronDown className="w-4 h-4 opacity-50" />
            </button>
            
            {isIconDropdownOpen && (
                <div className={`absolute top-full left-0 right-0 mt-2 p-2 border rounded-xl shadow-2xl z-50 flex flex-col gap-2 ${isDarkMode ? 'bg-[#0f172a] border-slate-700' : 'bg-white border-slate-200'}`}>
                    <div className={`flex items-center gap-2 px-3 py-2 border rounded-lg ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                        <Search className="w-4 h-4 opacity-50" />
                        <input 
                          type="text" 
                          autoFocus
                          placeholder="Search icons..." 
                          value={iconSearch}
                          onChange={(e) => setIconSearch(e.target.value)}
                          className="bg-transparent text-xs w-full focus:outline-none"
                        />
                    </div>
                    <div className="grid grid-cols-5 gap-1 max-h-48 overflow-y-auto p-1 custom-scrollbar">
                        {filteredIcons.map(iconName => {
                            const IconComp = LucideIcons[iconName];
                            return (
                                <button
                                  key={iconName}
                                  onClick={() => {
                                      handleUpdate('icon', iconName);
                                      setIsIconDropdownOpen(false);
                                  }}
                                  className={`p-2 flex items-center justify-center rounded-lg hover:bg-indigo-500/10 hover:text-indigo-400 transition-colors ${formData.icon === iconName ? 'bg-indigo-500/20 text-indigo-400' : (isDarkMode ? 'text-slate-400' : 'text-slate-500')}`}
                                  title={iconName}
                                >
                                    <IconComp className="w-5 h-5" />
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
          </div>
        )}

        {/* Custom Log */}
        <div className="flex flex-col gap-2">
          <label className={`text-[10px] font-black uppercase tracking-[0.2em] pl-1 flex items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            <MessageSquareText className="w-3 h-3" /> Custom Log
          </label>
          <textarea
            value={formData.customLog}
            disabled={!isOwner}
            onChange={(e) => handleUpdate('customLog', e.target.value)}
            rows={4}
            className={`w-full border rounded-xl px-4 py-3 text-sm transition-all resize-none leading-relaxed font-bold tracking-tight ${
                isDarkMode 
                ? 'bg-slate-900/60 border-slate-700/50 text-slate-100 focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10' 
                : 'bg-white border-slate-200/60 text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/5'
            } ${!isOwner ? 'cursor-default opacity-80' : ''}`}
            placeholder="Add some notes, thoughts, or custom log updates here..."
          />
        </div>

        {/* External Link Input */}
        <div className="flex flex-col gap-2">
          <label className={`text-[10px] font-black uppercase tracking-[0.2em] pl-1 flex items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            <LucideIcons.Link className="w-3 h-3" /> External Link
          </label>
          <input
            type="url"
            value={selectedNode.data?.resource_links?.[0]?.url || ''}
            disabled={!isOwner}
            onChange={(e) => {
                const newUrl = e.target.value;
                const links = newUrl ? [{ title: "Resource", url: newUrl }] : [];
                handleUpdate('resource_links', links);
            }}
            className={`w-full border rounded-xl px-4 py-3 text-sm transition-all font-bold tracking-tight ${
                isDarkMode 
                ? 'bg-slate-900/60 border-slate-700/50 text-sky-400 focus:border-sky-500/50 focus:ring-4 focus:ring-sky-500/10' 
                : 'bg-white border-slate-200/60 text-sky-600 focus:border-sky-400 focus:ring-4 focus:ring-sky-500/5'
            } ${!isOwner ? 'cursor-default opacity-80' : ''}`}
            placeholder="https://..."
          />
        </div>

        {/* Deadline & Critical Toggles */}
        <div className="flex flex-col gap-4 border-t pt-6 border-slate-200/60 dark:border-slate-800/60">
          <div className="flex items-center justify-between">
            <label className={`text-xs font-black uppercase tracking-wider flex items-center gap-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              <LucideIcons.Calendar className="w-4 h-4 text-rose-500" /> Mark as Deadline
            </label>
            <input 
              type="checkbox"
              checked={formData.isDeadline}
              disabled={!isOwner}
              onChange={(e) => handleUpdate('isDeadline', e.target.checked)}
              className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </div>

          {formData.isDeadline && (
            <div className="flex flex-col gap-2 animate-in fade-in-50 duration-300 pl-6 border-l-2 border-rose-500/30">
              <label className={`text-[10px] font-black uppercase tracking-[0.2em] pl-1 flex items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                Due Date
              </label>
              <input
                type="date"
                value={formData.dueDate}
                disabled={!isOwner}
                onChange={(e) => handleUpdate('dueDate', e.target.value)}
                className={`w-full border rounded-xl px-4 py-3 text-sm transition-all font-bold tracking-tight ${
                    isDarkMode 
                    ? 'bg-slate-900/60 border-slate-700/50 text-rose-400 focus:border-rose-500/50 focus:ring-4 focus:ring-rose-500/10' 
                    : 'bg-white border-slate-200/60 text-rose-600 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5'
                } ${!isOwner ? 'cursor-default opacity-80' : ''}`}
              />
            </div>
          )}

          <div className="flex items-center justify-between">
            <label className={`text-xs font-black uppercase tracking-wider flex items-center gap-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              <LucideIcons.AlertTriangle className="w-4 h-4 text-amber-500" /> Mark as Critical
            </label>
            <input 
              type="checkbox"
              checked={formData.isCritical}
              disabled={!isOwner}
              onChange={(e) => handleUpdate('isCritical', e.target.checked)}
              className="w-5 h-5 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Connections / Disconnect Logic */}
        <div className="flex flex-col gap-4 mt-2">
          <label className={`text-[10px] font-black uppercase tracking-[0.2em] pl-1 flex items-center gap-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            <GitBranch className="w-3 h-3" /> Architectural Links
          </label>
          
          <div className="flex flex-col gap-2">
            {edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id).map((edge) => {
              const isSource = edge.source === selectedNode.id;
              const otherNodeId = isSource ? edge.target : edge.source;
              const otherNode = nodes.find(n => n.id === otherNodeId);
              
              return (
                <div key={edge.id} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${isDarkMode ? 'bg-slate-900/40 border-slate-800/60' : 'bg-white border-slate-100 shadow-sm'}`}>
                  <div className="flex flex-col gap-0.5 overflow-hidden">
                    <span className={`text-[8px] font-black uppercase tracking-widest ${isSource ? 'text-indigo-400' : 'text-emerald-400'}`}>
                      {isSource ? 'Parent of' : 'Child of'}
                    </span>
                    <span className={`text-[10px] font-bold truncate ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      {otherNode?.data?.heading || otherNode?.data?.label || 'Unknown Node'}
                    </span>
                  </div>
                  {isOwner && (
                    <button 
                      onClick={() => {
                        deleteEdge(edge.id);
                      }}
                      className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-500 hover:text-rose-500 transition-all group"
                      title="Disconnect"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
            
            {edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id).length === 0 && (
                <div className={`text-[10px] font-bold uppercase tracking-widest text-center py-4 opacity-40 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                    No Active Connections
                </div>
            )}
          </div>
        </div>

        {isOwner && (
          <div className={`pt-8 mt-auto border-t ${isDarkMode ? 'border-slate-800/80' : 'border-slate-100'}`}>
            <button 
              onClick={() => {
                  deleteNode(selectedNode.id);
              }}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white transition-all duration-300 font-black uppercase tracking-widest text-[10px] group shadow-xl hover:shadow-rose-500/20"
            >
              <Trash2 className="w-4 h-4 group-hover:rotate-12 transition-transform" />
              Dissolve Node
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default NodeInspector;
