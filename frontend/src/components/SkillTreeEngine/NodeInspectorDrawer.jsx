import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Trash2, Type, AlignLeft, GitBranch, Search, ChevronDown, MessageSquareText, Activity 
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

const NodeInspectorDrawer = ({ isOpen, onClose, isOwner, isDarkMode }) => {
  const { nodes, edges, selectedNode, updateNode, deleteNode, deleteEdge } = useSkillTreeStore();
  
  const [formData, setFormData] = useState({
    heading: '', subHeading: '', icon: '', status: 'not-started', customLog: ''
  });

  const [isIconDropdownOpen, setIsIconDropdownOpen] = useState(false);
  const [iconSearch, setIconSearch] = useState('');
  const iconDropdownRef = useRef(null);

  useEffect(() => {
    if (selectedNode && isOpen) {
      setFormData({
        heading: selectedNode.data?.heading || selectedNode.data?.label || '',
        subHeading: selectedNode.data?.subHeading || selectedNode.data?.description || '',
        icon: selectedNode.data?.icon || '',
        status: selectedNode.data?.status || 'not-started',
        customLog: selectedNode.data?.customLog || selectedNode.data?.progress_notes || ''
      });
    }
  }, [selectedNode, isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (iconDropdownRef.current && !iconDropdownRef.current.contains(event.target)) {
        setIsIconDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUpdate = (field, value) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    if (selectedNode) updateNode(selectedNode.id, newData);
  };

  const filteredIcons = allIconNames
    .filter(name => name.toLowerCase().includes(iconSearch.toLowerCase()))
    .slice(0, 50);

  const CurrentIcon = formData.icon && LucideIcons[formData.icon] ? LucideIcons[formData.icon] : LucideIcons.Box;

  return (
    <>
      {/* Backdrop (invisible) to capture clicks outside */}
      {isOpen && (
        <div 
          className="absolute inset-0 z-40 bg-transparent" 
          onClick={onClose} 
        />
      )}
      
      {/* Drawer */}
      <div 
        className={`absolute top-0 right-0 h-full w-84 backdrop-blur-2xl border-l p-6 overflow-y-auto flex flex-col gap-8 flex-shrink-0 z-50 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          isOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full shadow-none'
        } ${isDarkMode ? 'bg-[#020617]/80 border-slate-800/60' : 'bg-[#FAFBFF]/95 border-slate-200/60'}`}
        onClick={e => e.stopPropagation()}
      >
        {!selectedNode ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 opacity-50">
                <Type className="w-8 h-8" />
                <p className="text-xs font-bold uppercase tracking-widest">No Node Selected</p>
            </div>
        ) : (
            <>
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
                  onClick={onClose}
                  className={`p-2 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800/60 text-slate-500' : 'hover:bg-slate-100 text-slate-400'}`}
                >
                  <X className="w-4 h-4 hover:text-rose-500" />
                </button>
              </div>

              <div className="flex flex-col gap-6">
                {/* Status Picker */}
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

                {/* Icon Picker */}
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
                                      >
                                          <IconComp className="w-5 h-5" />
                                      </button>
                                  );
                              })}
                          </div>
                      </div>
                  )}
                </div>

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
                    placeholder="Add notes..."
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

                {isOwner && (
                  <div className={`pt-8 mt-auto border-t ${isDarkMode ? 'border-slate-800/80' : 'border-slate-100'}`}>
                    <button 
                      onClick={() => {
                          const confirmed = window.confirm("Are you sure you want to delete this architectural node? This will dissolve any dependent connections.");
                          if (confirmed) {
                            deleteNode(selectedNode.id);
                            onClose();
                          }
                      }}
                      className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white transition-all duration-300 font-black uppercase tracking-widest text-[10px] group shadow-xl hover:shadow-rose-500/20"
                    >
                      <Trash2 className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                      Dissolve Node
                    </button>
                  </div>
                )}
              </div>
            </>
        )}
      </div>
    </>
  );
};

export default NodeInspectorDrawer;
