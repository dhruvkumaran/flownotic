import React from 'react';
import { Target, Layers, Box, X } from 'lucide-react';
import useSkillTreeStore from '../../store/useSkillTreeStore';
import { useReactFlow } from 'reactflow';

export default function SmartEdgeModal({ modal, setModal, isDarkMode }) {
  const { addNode, setEdges, edges, isOwner } = useSkillTreeStore();
  const { screenToFlowPosition } = useReactFlow();

  if (!modal || !isOwner) return null;

  const bg = isDarkMode ? 'bg-[#0a0f1e]/95 border-slate-800' : 'bg-white/95 border-slate-200';
  const text = isDarkMode ? 'text-slate-300' : 'text-slate-700';
  const hover = isDarkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100';

  const handleCreate = (type, icon, label, shape) => {
    const flowPos = screenToFlowPosition({ x: modal.x, y: modal.y });
    
    const newId = `node_${Date.now()}`;
    const newNode = {
      id: newId,
      type: type,
      position: flowPos,
      data: {
        heading: label,
        icon: icon,
        shape: shape,
        status: 'not-started',
        isDarkMode,
        isOwner: true
      }
    };
    
    addNode(newNode);
    
    const newEdge = {
      id: `e_${modal.sourceNodeId}-${newId}`,
      source: modal.sourceNodeId,
      sourceHandle: modal.sourceHandle,
      target: newId,
      animated: true,
      style: { stroke: '#6366f1', strokeWidth: 2 }
    };
    
    setEdges([...edges, newEdge]);
    setModal(null);
  };

  return (
    <div 
      className={`fixed z-[100] rounded-2xl border shadow-2xl backdrop-blur-xl w-56 p-3 animate-in zoom-in-95 duration-200 ${bg}`}
      style={{ left: modal.x, top: modal.y }}
    >
      <div className="flex items-center justify-between mb-3 px-1">
        <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          What's next?
        </span>
        <button onClick={() => setModal(null)} className="text-slate-500 hover:text-rose-500">
          <X size={14} />
        </button>
      </div>
      
      <div className="flex flex-col gap-1">
        <button onClick={() => handleCreate('Concept', 'BookOpen', 'New Concept', 'Rectangle')} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${text} ${hover}`}>
          <div className="p-1.5 rounded-md bg-indigo-500/10 text-indigo-400"><Box size={14} /></div>
          Add Concept
        </button>
        <button onClick={() => handleCreate('Project Milestone', 'Target', 'New Project', 'Hexagon')} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${text} ${hover}`}>
          <div className="p-1.5 rounded-md bg-sky-500/10 text-sky-400"><Target size={14} /></div>
          Add Project Goal
        </button>
        <button onClick={() => handleCreate('Process', 'Webhook', 'API Call', 'Rectangle')} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${text} ${hover}`}>
          <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400"><Layers size={14} /></div>
          Add API Call
        </button>
      </div>
    </div>
  );
}
