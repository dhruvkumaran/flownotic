import React from 'react';
import { Settings, Image, Activity, Trash2, Edit3, CheckCircle, Crosshair, Sparkles, AlertTriangle } from 'lucide-react';
import useSkillTreeStore from '../../store/useSkillTreeStore';

export default function ContextMenu({ menu, setMenu, onOpenInspector, onAddNodeAt, isDarkMode }) {
  const { updateNode, deleteNode, edges, updateEdge, deleteEdge } = useSkillTreeStore();

  if (!menu) return null;

  const handleAction = (action) => {
    action();
    setMenu(null);
  };

  const bg = isDarkMode ? 'bg-[#0a0f1e]/95 border-slate-800' : 'bg-white/95 border-slate-200';
  const text = isDarkMode ? 'text-slate-300' : 'text-slate-700';
  const hover = isDarkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100';

  return (
    <div 
      className={`absolute z-50 rounded-xl border shadow-2xl backdrop-blur-xl w-48 py-2 animate-in zoom-in-95 duration-150 ${bg}`}
      style={{ left: menu.x, top: menu.y }}
      onMouseLeave={() => setMenu(null)}
    >
      {menu.type === 'node' && (
        <>
          <button onClick={() => handleAction(onOpenInspector)} className={`w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold transition-colors ${text} ${hover}`}>
            <Settings size={14} className="text-indigo-400" /> Open Inspector
          </button>
          <button onClick={() => handleAction(() => updateNode(menu.id, { status: 'completed' }))} className={`w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold transition-colors ${text} ${hover}`}>
            <Activity size={14} className="text-emerald-400" /> Mark Completed
          </button>
          <div className={`my-1 h-px w-full ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />
          <button onClick={() => handleAction(() => deleteNode(menu.id))} className={`w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold transition-colors text-rose-500 hover:bg-rose-500/10`}>
            <Trash2 size={14} /> Delete Node
          </button>
        </>
      )}

      {menu.type === 'edge' && (
        <>
          <button onClick={() => handleAction(() => {
              updateEdge(menu.id, { animated: true, style: { strokeDasharray: '5,5', stroke: '#6366f1', strokeWidth: 2 }});
          })} className={`w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold transition-colors ${text} ${hover}`}>
            <Edit3 size={14} className="text-indigo-400" /> Make Dashed
          </button>
          <button onClick={() => handleAction(() => {
              updateEdge(menu.id, { animated: false, style: { stroke: '#f43f5e', strokeWidth: 3 }});
          })} className={`w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold transition-colors ${text} ${hover}`}>
            <AlertTriangle size={14} className="text-rose-400" /> Mark Warning
          </button>
          <div className={`my-1 h-px w-full ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />
          <button onClick={() => handleAction(() => deleteEdge(menu.id))} className={`w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold transition-colors text-rose-500 hover:bg-rose-500/10`}>
            <Trash2 size={14} /> Delete Edge
          </button>
        </>
      )}

      {menu.type === 'pane' && (
        <>
          <button onClick={() => handleAction(() => onAddNodeAt(menu.x, menu.y))} className={`w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold transition-colors ${text} ${hover}`}>
            <Sparkles size={14} className="text-indigo-400" /> Add Node Here
          </button>
          <button onClick={() => handleAction(() => { /* Auto layout is complex, can be a placeholder */ alert("Auto-layout triggered") })} className={`w-full flex items-center gap-3 px-4 py-2 text-xs font-semibold transition-colors ${text} ${hover}`}>
            <Crosshair size={14} className="text-sky-400" /> Auto-Layout Tree
          </button>
        </>
      )}
    </div>
  );
}
