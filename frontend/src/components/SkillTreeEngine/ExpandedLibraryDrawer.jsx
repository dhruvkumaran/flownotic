import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import { 
  Search, Book, GraduationCap, Database, Layout, Server, Code, Bug, Flag, ChevronRight, Terminal, Network,
  FileCheck, Cloud, Cpu, Webhook, Box, Hammer, Rocket, Clock, Circle, StickyNote, Type, SquareDashed, AppWindow,
  GitFork, Brain, User, Users, Diamond, Play, StopCircle, ArrowRight, MousePointer2, GitCommit, Share2
} from 'lucide-react';
import useSkillTreeStore from '../../store/useSkillTreeStore';

const iconMap = {
  Book, GraduationCap, Database, Layout, Server, Code, Bug, Flag, Terminal, Network,
  FileCheck, Cloud, Cpu, Webhook, Box, Hammer, Rocket, Clock, Circle, StickyNote, Type, SquareDashed, AppWindow,
  GitFork, Brain, User, Users, Diamond, Play, StopCircle, ArrowRight, MousePointer2, GitCommit, Share2
};

const defaultElements = {
  'Structural': [
    { id: 'lang', label: 'Language', type: 'Language', icon: 'Code' },
    { id: 'concept', label: 'Concept', type: 'Concept', icon: 'Layout' },
    { id: 'milestone', label: 'Milestone', type: 'Milestone', icon: 'Flag' },
  ],
  'Infrastructure': [
    { id: 'db', label: 'Database', type: 'Database', icon: 'Database' },
    { id: 'server', label: 'Server', type: 'Server', icon: 'Server' },
    { id: 'cloud', label: 'Cloud', type: 'Cloud', icon: 'Cloud' },
  ],
  'Shapes & Notes': [
    { id: 'sticky', label: 'Sticky Note', type: 'Concept', icon: 'StickyNote', shape: 'StickyNote' },
    { id: 'circle', label: 'Circle', type: 'Concept', icon: 'Circle', shape: 'Ellipse' },
    { id: 'diamond', label: 'Diamond', type: 'Concept', icon: 'Diamond', shape: 'Diamond' },
    { id: 'pill', label: 'Pill', type: 'Concept', icon: 'MousePointer2', shape: 'Pill' },
    { id: 'rect', label: 'Rectangle', type: 'Concept', icon: 'SquareDashed', shape: 'Rectangle' },
  ],
  'Connectors': [
    { id: 'arrow', label: 'Arrow', type: 'Concept', icon: 'ArrowRight', shape: 'Rectangle' },
    { id: 'line', label: 'Line', type: 'Concept', icon: 'GitCommit', shape: 'Rectangle' },
    { id: 'curve', label: 'Curve', type: 'Concept', icon: 'Share2', shape: 'Rectangle' },
  ]
};

const templates = [
  { id: 'mindmap', label: 'Mind Map', description: 'Radial layout for brainstorming', icon: 'Brain' },
  { id: 'business', label: 'Business Flow', description: 'Step-by-step process diagram', icon: 'Play' },
  { id: 'org', label: 'Org Chart', description: 'Hierarchical team structure', icon: 'Users' },
];

const ExpandedLibraryDrawer = ({ activeTab, setActiveTab, isDarkMode, onClearCanvas, onAutoLayout, onToggleGrid, onFitView, onExportPNG }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const onDragStart = (event, nodeData) => {
    const dataTransfer = {
      type: nodeData.type,
      heading: nodeData.label,
      icon: nodeData.icon,
      shape: nodeData.shape || 'Rectangle'
    };
    event.dataTransfer.setData('application/reactflow', JSON.stringify(dataTransfer));
    event.dataTransfer.effectAllowed = 'move';
  };

  if (!activeTab) return null;

  return (
    <motion.div 
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -100, opacity: 0 }}
      className={`w-80 h-full border-r backdrop-blur-2xl flex flex-col z-40 relative ${
        isDarkMode 
          ? 'bg-[#020617]/95 border-slate-800' 
          : 'bg-white/95 border-slate-200'
      }`}
    >
      <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
        <div>
          <h2 className={`text-lg font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            {activeTab === 'elements' ? 'Library' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
          </h2>
        </div>
        <button 
          onClick={() => setActiveTab(null)}
          className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'hover:bg-slate-800 text-slate-500' : 'hover:bg-slate-100 text-slate-400'}`}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        {activeTab === 'elements' && (
          <>
            <div className="mb-6 relative">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
              <input 
                type="text" 
                placeholder="Search components..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all ${
                  isDarkMode 
                    ? 'bg-slate-800/50 text-slate-200 placeholder:text-slate-500 focus:bg-slate-800 focus:ring-1 focus:ring-indigo-500' 
                    : 'bg-slate-100 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:ring-1 focus:ring-indigo-500'
                }`}
              />
            </div>
            
            {Object.entries(defaultElements).map(([category, items]) => (
              <div key={category} className="mb-8">
                <h3 className={`text-[10px] font-black uppercase tracking-[0.2em] mb-4 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                  {category}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {items.map(item => {
                    const Icon = iconMap[item.icon] || Box;
                    return (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={(e) => onDragStart(e, item)}
                        className={`flex flex-col items-center justify-center p-4 rounded-2xl border cursor-grab active:cursor-grabbing transition-all group ${
                          isDarkMode 
                            ? 'bg-[#0f172a] border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800' 
                            : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`p-2 rounded-xl mb-3 transition-colors ${isDarkMode ? 'bg-slate-800 text-indigo-400 group-hover:bg-indigo-500/10' : 'bg-slate-50 text-indigo-600 group-hover:bg-indigo-50'}`}>
                          <Icon size={20} />
                        </div>
                        <span className={`text-[10px] font-bold text-center ${isDarkMode ? 'text-slate-400 group-hover:text-slate-200' : 'text-slate-500 group-hover:text-slate-900'}`}>
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </>
        )}

        {activeTab === 'templates' && (
          <div className="space-y-4">
             {templates.map(template => {
                const Icon = iconMap[template.icon] || Box;
                return (
                  <button
                    key={template.id}
                    className={`w-full flex items-start gap-4 p-4 rounded-2xl border transition-all text-left ${
                      isDarkMode 
                        ? 'bg-slate-800/30 border-slate-800 hover:bg-slate-800 hover:border-indigo-500/50' 
                        : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-indigo-400'
                    }`}
                  >
                    <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-slate-800 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                      <Icon size={24} />
                    </div>
                    <div>
                      <h4 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{template.label}</h4>
                      <p className={`text-[10px] mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{template.description}</p>
                    </div>
                  </button>
                );
             })}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/30 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
               <h4 className={`text-xs font-bold uppercase tracking-wider mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Canvas Controls</h4>
               <div className="space-y-2">
                  <button onClick={onAutoLayout} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-white text-slate-600 shadow-sm'}`}>
                    <Layout size={18} className="text-indigo-500" />
                    <span className="text-sm font-medium">Auto-Layout Engine</span>
                  </button>
                  <button onClick={onToggleGrid} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-white text-slate-600 shadow-sm'}`}>
                    <SquareDashed size={18} className="text-sky-500" />
                    <span className="text-sm font-medium">Toggle Snap Grid</span>
                  </button>
                  <button onClick={onFitView} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-white text-slate-600 shadow-sm'}`}>
                    <AppWindow size={18} className="text-emerald-500" />
                    <span className="text-sm font-medium">Fit to Screen</span>
                  </button>
               </div>
            </div>

            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/30 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
               <h4 className={`text-xs font-bold uppercase tracking-wider mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Export & Actions</h4>
               <div className="space-y-2">
                  <button onClick={onExportPNG} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-white text-slate-600 shadow-sm'}`}>
                    <Rocket size={18} className="text-orange-500" />
                    <span className="text-sm font-medium">Export Blueprint (PNG)</span>
                  </button>
                  <button onClick={onClearCanvas} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-rose-500/10 text-rose-400' : 'hover:bg-rose-50 text-rose-600'}`}>
                    <LucideIcons.Trash2 size={18} />
                    <span className="text-sm font-medium">Reset Canvas</span>
                  </button>
               </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ExpandedLibraryDrawer;
