import useSkillTreeStore from '../../store/useSkillTreeStore';
import {
  Layout, Box, GitBranch, Share2, Calendar, BrainCircuit, ChevronDown
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useState } from 'react';

import { 
  skillTreeCategories, 
  roadmapCategories, 
  projectFlowCategories, 
  timelineCategories 
} from './nodeTemplates';

const NodePalette = ({ isDarkMode, onAddNodeCenter }) => {
  const { treeInfo, setTreeInfo } = useSkillTreeStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const engineMode = treeInfo.engineMode || 'skill-tree';

  const onDragStart = (event, item) => {
    const data = {
      type: item.type,
      heading: item.label,
      icon: item.icon,
      color: item.color,
      shape: item.type === 'StickyNote' ? 'StickyNote' : (item.shape || 'Rectangle')
    };
    event.dataTransfer.setData('application/reactflow', JSON.stringify(data));
    event.dataTransfer.effectAllowed = 'move';
  };

  const getCategories = () => {
    if (engineMode === 'roadmap') return roadmapCategories;
    if (engineMode === 'project-flow') return projectFlowCategories;
    if (engineMode === 'timeline') return timelineCategories;
    return skillTreeCategories;
  };

  const categories = getCategories();

  const modes = [
    { id: 'skill-tree', label: 'Skill Tree Builder', icon: <BrainCircuit className="w-4 h-4" /> },
    { id: 'roadmap', label: 'Roadmap Builder', icon: <GitBranch className="w-4 h-4" /> },
    { id: 'project-flow', label: 'Project Flow Builder', icon: <Share2 className="w-4 h-4" /> },
    { id: 'timeline', label: 'Timeline Builder', icon: <Calendar className="w-4 h-4" /> },
  ];

  return (
    <aside className={`w-72 h-full backdrop-blur-xl border-r p-5 overflow-y-auto flex flex-col gap-8 flex-shrink-0 relative z-20 transition-all duration-500 ${isDarkMode ? 'bg-[#020617]/40 border-slate-800/60 shadow-2xl' : 'bg-[#FAFBFF]/80 border-slate-200/60 shadow-sm'}`}>
      <div className="flex flex-col gap-4">
        <h2 className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
          Engine Mode
        </h2>
        <div className="relative">
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-all duration-300 ${
              isDropdownOpen 
                ? (isDarkMode ? 'border-indigo-500/60 bg-slate-800/80 ring-2 ring-indigo-500/10' : 'border-indigo-500/40 bg-indigo-50/50 ring-2 ring-indigo-500/5')
                : (isDarkMode ? 'bg-slate-900/40 border-slate-800/50 text-slate-100 hover:bg-slate-800/60 hover:border-indigo-500/40 shadow-xl' : 'bg-white border-slate-200/60 text-slate-700 hover:bg-slate-50 hover:border-indigo-200 shadow-sm')
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-1.5 rounded-lg ${isDarkMode ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600 shadow-sm'}`}>
                {modes.find(m => m.id === engineMode)?.icon || <BrainCircuit className="w-4 h-4" />}
              </div>
              <span className={`text-[11px] font-black uppercase tracking-widest ${!isDarkMode && isDropdownOpen ? 'text-indigo-600' : ''}`}>
                {modes.find(m => m.id === engineMode)?.label || 'Skill Tree Builder'}
              </span>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {isDropdownOpen && (
            <>
                <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)} />
                <div className={`absolute top-full left-0 right-0 mt-2 p-1.5 border rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 z-50 overflow-hidden ${isDarkMode ? 'bg-[#0a0f1e] border-slate-800/60' : 'bg-white border-slate-200/60'}`}>
                    {modes.map(m => (
                    <button
                        key={m.id}
                        onClick={() => {
                            setTreeInfo({ engineMode: m.id });
                            setIsDropdownOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                        engineMode === m.id 
                            ? (isDarkMode ? 'bg-indigo-600/10 text-indigo-400' : 'bg-indigo-50/50 text-indigo-600') 
                            : (isDarkMode ? 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200' : 'text-slate-500 hover:bg-slate-50/50 hover:text-indigo-600')
                        }`}
                    >
                        <div className={`p-1.5 rounded-lg ${engineMode === m.id ? 'bg-indigo-500 text-white' : (isDarkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-50 text-slate-400')}`}>
                        {m.icon}
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest">{m.label}</span>
                        {engineMode === m.id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/40" />}
                    </button>
                    ))}
                </div>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className={`h-px mb-2 ${isDarkMode ? 'bg-slate-800/60' : 'bg-slate-100'}`} />
        <h2 className={`text-[11px] font-black tracking-[0.25em] uppercase mb-1 flex items-center gap-2 ${isDarkMode ? 'text-slate-100/90' : 'text-slate-400'}`}>
          <Layout className={`w-3.5 h-3.5 ${isDarkMode ? 'text-indigo-500' : 'text-indigo-500'}`} />
          Template Library
        </h2>
        <p className={`text-[10px] font-bold leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-400/80'}`}>
          Drag components to your canvas.
        </p>
      </div>

      <div className="flex flex-col gap-8">
        {categories.map((cat, idx) => (
          <div key={idx} className="flex flex-col gap-4">
            <h3 className={`text-[9px] font-black uppercase tracking-[0.2em] pl-1 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
              {cat.group}
            </h3>
            
            {cat.group === 'Sticky Notes' ? (
              <button 
                onClick={() => onAddNodeCenter('StickyNote', 'New Note', 'StickyNote', '#fef9c3')}
                className={`flex items-center justify-center gap-3 p-4 border rounded-2xl transition-all duration-300 group ${
                  isDarkMode 
                  ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white' 
                  : 'bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-500 hover:text-white hover:shadow-xl hover:shadow-indigo-500/20'
                }`}
              >
                <LucideIcons.PlusCircle className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                <span className="text-xs font-black uppercase tracking-widest">Add Note</span>
              </button>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {cat.items.map((item, i) => {
                  const IconComp = LucideIcons[item.icon] || LucideIcons.Box;
                  return (
                    <div
                        key={i}
                        className={`group flex items-center gap-3 p-3 border rounded-2xl cursor-grab active:cursor-grabbing transition-all duration-300 ${
                        isDarkMode 
                        ? 'bg-slate-900/40 border-slate-800/50 hover:bg-slate-800/60 hover:border-indigo-500/40 hover:shadow-2xl hover:shadow-indigo-500/5' 
                        : 'bg-white border-slate-200/60 hover:border-indigo-300 hover:bg-slate-50 hover:shadow-lg hover:shadow-indigo-500/5'
                        }`}
                        onDragStart={(event) => onDragStart(event, item)}
                        draggable
                    >
                        <div className={`p-2 rounded-xl border group-hover:scale-110 transition-transform ${isDarkMode ? 'bg-slate-800/30 border-slate-700/30' : 'bg-slate-50/50 border-slate-100'}`}>
                            <IconComp className="w-4 h-4" />
                        </div>
                        <span className={`text-[11px] font-bold uppercase tracking-wide transition-colors ${isDarkMode ? 'text-slate-100/80 group-hover:text-white' : 'text-slate-600 group-hover:text-indigo-600'}`}>
                            {item.label}
                        </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
};

export default NodePalette;
