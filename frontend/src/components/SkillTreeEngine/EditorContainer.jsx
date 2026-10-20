import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Maximize, 
  Code2, 
  Search, 
  Plus, 
  X,
  Database,
  Globe,
  Settings,
  Trash2,
  Cpu
} from 'lucide-react';
import SidebarNav from './SidebarNav';
import ExpandedLibraryDrawer from './ExpandedLibraryDrawer';
import { Menu } from 'lucide-react';

const EditorContainer = ({ isDarkMode, children, NodePaletteComponent, isOwner, mode, onClearCanvas, onAddNodeCenter, onAutoLayout, onToggleGrid, onFitView, onExportPNG }) => {
  const [activeTab, setActiveTab] = useState(null);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobilePaletteOpen, setIsMobilePaletteOpen] = useState(false);
  const [isMobileInspectorOpen, setIsMobileInspectorOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setShowCommandPalette(false);
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const commands = [
    {
        id: 'add-framework',
        title: 'Add Framework Node',
        type: 'NODE',
        icon: <Plus size={16} />,
        action: () => onAddNodeCenter('Concept', 'Framework', 'Layout')
    },
    {
        id: 'add-database',
        title: 'Add Database Node',
        type: 'NODE',
        icon: <Database size={16} />,
        action: () => onAddNodeCenter('Database', 'Database', 'Database')
    },
    {
        id: 'search-element',
        title: 'Search Element...',
        type: 'ACTION',
        icon: <Search size={16} />,
        action: () => setActiveTab('elements')
    },
    {
        id: 'auto-layout',
        title: 'Auto-Layout Canvas',
        type: 'ACTION',
        icon: <LayoutDashboard size={16} />,
        action: onAutoLayout
    },
    {
        id: 'fit-view',
        title: 'Fit to Screen',
        type: 'ACTION',
        icon: <Maximize size={16} />,
        action: onFitView
    },
    {
        id: 'export-png',
        title: 'Export as PNG',
        type: 'ACTION',
        icon: <Globe size={16} />,
        action: onExportPNG
    },
    {
        id: 'clear-canvas',
        title: 'Clear Canvas',
        type: 'DANGER',
        icon: <X size={16} />,
        action: onClearCanvas,
        danger: true
    }
  ];

  const filteredCommands = commands.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const panelBg = isDarkMode ? 'bg-[#0a0f1e]' : 'bg-white';
  const borderColor = isDarkMode ? 'border-slate-800' : 'border-slate-200';

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden relative">
      {/* Basic Mode */}
      {mode === 'basic' && isOwner && (
        <>
          {/* Desktop Palette (Fixed Sidebar) */}
          <div className={`hidden lg:flex z-10 w-72 flex-shrink-0 h-full flex flex-col overflow-hidden transition-transform duration-300 ${panelBg} ${borderColor} border-r`}>
            {NodePaletteComponent}
          </div>

          {/* Mobile Palette Drawer */}
          {isMobilePaletteOpen && (
            <div className="lg:hidden fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsMobilePaletteOpen(false)}>
              <div className={`w-80 h-full animate-in slide-in-from-left duration-300 ${panelBg} shadow-2xl`} onClick={e => e.stopPropagation()}>
                <div className={`flex items-center justify-between p-5 border-b ${borderColor}`}>
                  <h3 className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Library</h3>
                  <button onClick={() => setIsMobilePaletteOpen(false)} className="p-2 rounded-xl bg-slate-800/10 text-slate-400 hover:text-white"><X size={20} /></button>
                </div>
                <div className="h-[calc(100%-60px)] overflow-y-auto">
                  {NodePaletteComponent}
                </div>
              </div>
            </div>
          )}

          {/* Mobile Palette Toggle */}
          <button 
            onClick={() => setIsMobilePaletteOpen(true)}
            className="lg:hidden fixed bottom-6 left-6 z-[50] w-14 h-14 rounded-full bg-indigo-600 text-white shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all ring-4 ring-indigo-600/20"
          >
            <Plus size={24} />
          </button>
        </>
      )}

      {/* Zen Mode */}
      {mode === 'zen' && isOwner && (
        <div className="absolute left-0 top-0 h-full z-40 flex pointer-events-none">
          {/* Zen UI is now fully encapsulated within ZenEditor.jsx */}
        </div>
      )}

      {/* Dev Mode */}
      {mode === 'dev' && isOwner && (
        <div className={`w-[400px] h-full border-r z-10 flex flex-col p-5 shadow-2xl transition-transform duration-300 ${panelBg} ${borderColor}`}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-sky-500/10 rounded-lg border border-sky-500/20 text-sky-400"><Code2 size={20} /></div>
            <div>
              <h3 className="text-sm font-bold text-slate-200">FlowScript</h3>
              <p className="text-[10px] font-mono text-slate-500">v1.0.0-beta</p>
            </div>
          </div>
          <div className="flex-1 relative rounded-xl border border-slate-800/80 bg-[#020617] overflow-hidden focus-within:border-sky-500/50 focus-within:ring-1 focus-within:ring-sky-500/50 transition-all">
            <div className="absolute top-0 left-0 w-8 h-full bg-slate-900/50 border-r border-slate-800 flex flex-col items-center py-4 font-mono text-[10px] text-slate-600 select-none">
              <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span>
            </div>
            <textarea 
              className="w-full h-full bg-transparent pl-12 pr-4 py-4 text-slate-300 font-mono text-sm leading-relaxed resize-none focus:outline-none"
              defaultValue={"node Auth {\n  type: 'Process'\n  color: 'indigo'\n}\n\nnode DB {\n  type: 'Database'\n}\n\nAuth -> DB"}
              spellCheck={false}
            />
          </div>
          <div className="mt-4 flex justify-end">
            <button className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white text-sm font-bold rounded-lg shadow-lg shadow-sky-500/20 transition-colors">Compile to Canvas</button>
          </div>
        </div>
      )}

      <div className={`flex flex-row flex-1 relative ${!isOwner || mode !== 'basic' ? 'w-full' : ''}`}>
        {children}
      </div>

      {showCommandPalette && (
        <div className="absolute inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-[#020617]/80 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => {setShowCommandPalette(false); setSearchQuery('');}}>
          <div className={`w-full max-w-2xl border rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 ${isDarkMode ? 'bg-[#0a0f1e] border-slate-700/80' : 'bg-white border-slate-200'}`} onClick={e => e.stopPropagation()}>
            <div className={`flex items-center p-4 border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
              <Search className="text-slate-400 mr-3" size={22} />
              <input 
                autoFocus 
                type="text" 
                placeholder="Type a command or search... (e.g. 'Add Framework')" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`flex-1 bg-transparent outline-none text-lg ${isDarkMode ? 'text-slate-200 placeholder:text-slate-600' : 'text-slate-800 placeholder:text-slate-400'}`} 
              />
              <div className="flex items-center gap-1.5 ml-4">
                <span className="px-2 py-1 bg-slate-800/50 border border-slate-700 rounded text-[10px] font-mono text-slate-400">ESC</span>
              </div>
            </div>
            <div className="max-h-[50vh] overflow-y-auto p-2">
              {filteredCommands.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-sm">No commands found.</div>
              ) : (
                  <>
                    {filteredCommands.filter(c => !c.danger).length > 0 && <div className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Canvas Actions</div>}
                    {filteredCommands.filter(c => !c.danger).map(cmd => (
                        <button 
                            key={cmd.id}
                            onClick={() => { cmd.action(); setShowCommandPalette(false); setSearchQuery(''); }}
                            className={`w-full text-left px-4 py-3.5 rounded-xl transition-all flex items-center justify-between group ${isDarkMode ? 'hover:bg-indigo-500/10 text-slate-300 hover:text-indigo-400' : 'hover:bg-indigo-50 text-slate-700 hover:text-indigo-600'}`}
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 rounded-md bg-slate-800/50 text-slate-400 group-hover:bg-indigo-500/20 group-hover:text-indigo-400 transition-colors">
                                    {cmd.icon}
                                </div>
                                <span className="font-medium">{cmd.title}</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">{cmd.type}</span>
                        </button>
                    ))}
                    
                    {filteredCommands.filter(c => c.danger).length > 0 && <div className="px-4 py-2 mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Danger Zone</div>}
                    {filteredCommands.filter(c => c.danger).map(cmd => (
                        <button 
                            key={cmd.id}
                            onClick={() => { cmd.action(); setShowCommandPalette(false); setSearchQuery(''); }}
                            className={`w-full text-left px-4 py-3.5 rounded-xl transition-all flex items-center justify-between group ${isDarkMode ? 'hover:bg-rose-500/10 text-slate-300 hover:text-rose-400' : 'hover:bg-rose-50 text-slate-700 hover:text-rose-600'}`}
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 rounded-md bg-slate-800/50 text-slate-400 group-hover:bg-rose-500/20 group-hover:text-rose-400 transition-colors">
                                    {cmd.icon}
                                </div>
                                <span className="font-medium">{cmd.title}</span>
                            </div>
                            <span className="text-[10px] font-mono text-rose-500/50 opacity-0 group-hover:opacity-100 transition-opacity">{cmd.type}</span>
                        </button>
                    ))}
                  </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditorContainer;
