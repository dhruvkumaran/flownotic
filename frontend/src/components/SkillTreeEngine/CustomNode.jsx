import React, { memo, useState, useEffect, useRef } from 'react';
import { Handle, Position, NodeToolbar } from 'reactflow';
import * as LucideIcons from 'lucide-react';
import useSkillTreeStore from '../../store/useSkillTreeStore';

const CustomNode = ({ data = {}, id, selected }) => {
  const isDarkMode = data.isDarkMode ?? true;
  const isOwner = data.isOwner ?? false;
  const { disconnectNode, edges, updateNode, deleteNode, addNode, nodes, setEdges, setSelectedNode, setPreviewUrl } = useSkillTreeStore();
  const hasConnections = edges.some(e => e.source === id || e.target === id);

  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(data.heading || data.label || '');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const getIconFallbackName = (type) => {
    switch(type) {
      case 'Language': return 'Code2';
      case 'Concept': return 'BookOpen';
      case 'Milestone': return 'Target';
      case 'Deadline': return 'Calendar';
      case 'Phase': return 'Layers';
      case 'Goal': return 'Star';
      case 'Task': return 'Square';
      case 'Process': return 'Zap';
      case 'Database': return 'Database';
      case 'Annotation': return 'StickyNote';
      default: return 'Box';
    }
  }

  const IconComponent = data.icon && LucideIcons[data.icon] ? LucideIcons[data.icon] : LucideIcons[getIconFallbackName(data.type)] || LucideIcons.Box;

  const getStatusStyles = (status) => {
    switch(status) {
      case 'in-progress': return { border: isDarkMode ? 'border-amber-500/80 shadow-amber-500/20' : 'border-amber-500 shadow-amber-500/10', ring: 'ring-amber-500/30' };
      case 'completed': return { border: isDarkMode ? 'border-emerald-500/80 shadow-emerald-500/20' : 'border-emerald-500 shadow-emerald-500/10', ring: 'ring-emerald-500/30' };
      case 'blocked': return { border: isDarkMode ? 'border-rose-500/80 shadow-rose-500/20' : 'border-rose-500 shadow-rose-500/10', ring: 'ring-rose-500/30' };
      case 'critical': return { border: isDarkMode ? 'border-sky-500/80 shadow-sky-500/20' : 'border-sky-500 shadow-sky-500/10', ring: 'ring-sky-500/30' };
      case 'not-started':
      case 'draft':
      default: return { border: isDarkMode ? 'border-slate-700/50 shadow-slate-900/50' : 'border-slate-200 shadow-slate-200/50', ring: '' };
    }
  }

  const getShapeClasses = (shape) => {
    switch (shape) {
      case 'Pill':
        return 'rounded-full px-6';
      case 'Hexagon':
        return '[clip-path:polygon(10%_0,90%_0,100%_50%,90%_100%,10%_100%,0_50%)] rounded-none px-6 py-4';
      case 'Diamond':
        return '[clip-path:polygon(50%_0%,100%_50%,50%_100%,0%_50%)] rounded-none px-8 py-6';
      case 'Cylinder':
        return 'rounded-[2rem]/[0.5rem] px-4 py-6';
      case 'StickyNote':
        return 'rounded-xl px-6 py-5 border-2 transition-all min-w-[180px] min-h-[100px] shadow-2xl';
      case 'Text':
        return 'bg-transparent border-transparent shadow-none !ring-0 px-2 py-1';
      case 'DashedBox':
        return 'rounded-xl border-dashed border-4 bg-slate-800/10 shadow-none !ring-0 p-8 min-w-[200px] min-h-[100px]';
      case 'Swimlane':
        return 'rounded-xl border-dashed border-[3px] bg-indigo-500/5 shadow-none !ring-0 p-8 w-[800px] h-[300px] items-start';
      case 'Profile':
        return 'rounded-2xl px-6 py-4 flex flex-col items-center gap-3 text-center';
      case 'Rectangle':
      default:
        return 'rounded-xl px-4 py-3';
    }
  }

  const shape = data.shape || 'Rectangle';
  const shapeClasses = getShapeClasses(shape);
  const isCrit = data.isCritical || data.is_critical || false;
  const effectiveStatus = isCrit ? 'critical' : (data.status || 'not-started');
  const statusStyles = shape === 'StickyNote' || shape === 'Text' || shape === 'DashedBox' ? { border: '', ring: '' } : getStatusStyles(effectiveStatus);

  const handleToggleStatus = (e) => {
    e.stopPropagation();
    if (data.editorMode === 'zen') {
      const currentStatus = data.status || 'draft';
      const nextStatus = currentStatus === 'critical' ? 'draft' : 'critical';
      updateNode(id, { status: nextStatus, isCritical: nextStatus === 'critical', is_critical: nextStatus === 'critical' });
    } else {
      const statuses = ['not-started', 'in-progress', 'completed', 'blocked'];
      const currentIdx = statuses.indexOf(data.status || 'not-started');
      const nextStatus = statuses[(currentIdx + 1) % statuses.length];
      updateNode(id, { status: nextStatus });
    }
  };

  const handleDeleteNode = (e) => {
    e.stopPropagation();
    deleteNode(id);
  };

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    const me = nodes.find(n => n.id === id);
    if (!me) return;
    const newId = `node_${Date.now()}`;
    const newNode = {
      id: newId,
      type: me.type,
      position: { x: me.position.x, y: me.position.y + 150 },
      data: {
        heading: 'Next Node',
        icon: data.icon,
        shape: data.shape,
        status: 'not-started',
        isDarkMode,
        isOwner
      }
    };
    addNode(newNode);
    const newEdge = {
      id: `e_${id}-${newId}`,
      source: id,
      target: newId,
      animated: true,
      style: { stroke: '#6366f1', strokeWidth: 2 }
    };
    setEdges([...edges, newEdge]);
  };

  const handleDoubleClick = (e) => {
    if (!isOwner) return;
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      setIsEditing(false);
      updateNode(id, { heading: editValue, label: editValue });
    }
    if (e.key === 'Escape') {
      setIsEditing(false);
      setEditValue(data.heading || data.label || '');
    }
  };

  const handleBlur = () => {
    setIsEditing(false);
    updateNode(id, { heading: editValue, label: editValue });
  };

  const hasPorts = shape !== 'StickyNote' && shape !== 'Text' && shape !== 'DashedBox' && shape !== 'Swimlane';
  const isDarkBase = isDarkMode && shape !== 'Text';

  return (
    <div className={`relative group/node`}>
      {/* --- Contextual Node Toolbar --- */}
      {shape !== 'DashedBox' && (
        <NodeToolbar
          isVisible={selected && isOwner}
          position={Position.Top}
          offset={12}
          className={`flex items-center gap-1 p-1.5 rounded-xl border shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom-2 duration-200 ${
            isDarkMode 
              ? 'bg-[#0a0f1e]/90 border-slate-700/80' 
              : 'bg-white/90 border-slate-200'
          }`}
        >
          <button onClick={(e) => { e.stopPropagation(); setIsEditing(true); }} className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors" title="Edit Content">
            <LucideIcons.Edit3 size={16} />
          </button>
          {shape !== 'StickyNote' && shape !== 'Text' && (
            <button onClick={handleToggleStatus} className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors" title="Toggle Status">
              <LucideIcons.Power size={16} />
            </button>
          )}
          
          <div className={`w-px h-5 mx-1 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
          
          <button onClick={handleDeleteNode} className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors" title="Delete Node">
            <LucideIcons.Trash2 size={16} />
          </button>
          {hasPorts && (
            <button onClick={handleQuickAdd} className="p-2 text-slate-400 hover:text-sky-400 hover:bg-sky-500/10 rounded-lg transition-colors" title="Quick Add Next">
              <LucideIcons.ArrowRight size={16} />
            </button>
          )}
        </NodeToolbar>
      )}

      <div 
        onDoubleClick={handleDoubleClick}
        className={`shadow-xl border-2 backdrop-blur-md transition-all duration-300 flex items-center gap-3 ${shapeClasses} ${statusStyles.border} ${
          isDarkBase
          ? `bg-[#020617]/90 ${selected ? `scale-105 ring-4 ${statusStyles.ring || 'ring-slate-500/20'}` : 'hover:scale-105 hover:bg-slate-900/40'}` 
          : shape === 'Text'
            ? `bg-transparent border-transparent ${selected ? 'scale-105 bg-slate-800/10' : 'hover:scale-105 hover:bg-slate-800/5'}`
          : shape === 'DashedBox' || shape === 'Swimlane'
            ? `${isDarkMode ? 'border-slate-700 hover:border-slate-500' : 'border-slate-300 hover:border-slate-400'} ${selected ? 'ring-4 ring-indigo-500/20' : ''}`
          : `bg-white/95 ${selected ? `scale-105 ring-4 ${statusStyles.ring || 'ring-slate-200'}` : 'hover:scale-105 hover:bg-white shadow-md'}`
        }`}
        style={{
          ...(shape === 'Swimlane' ? { zIndex: -1 } : {}),
          ...(shape === 'StickyNote' ? { 
            borderColor: data.color || (isDarkMode ? '#334155' : '#e2e8f0'),
            borderWidth: '4px',
            boxShadow: `0 0 25px -5px ${data.color || '#6366f1'}55, 0 8px 20px -6px rgba(0,0,0,0.4)`
          } : {})
        }}
      >
        {/* Handles */}
        {shape === 'StickyNote' ? (
          <>
            {(() => {
              const maxConn = data.maxConnections || 1;
              const currentConn = edges.filter(e => e.source === id || e.target === id).length;
              const isConn = currentConn < maxConn;
              
              return (
                <>
                  <Handle type="source" position={Position.Top} id="t" isConnectable={isConn} className="!w-2 !h-2 !bg-indigo-500" />
                  <Handle type="source" position={Position.Bottom} id="b" isConnectable={isConn} className="!w-2 !h-2 !bg-indigo-500" />
                  <Handle type="source" position={Position.Left} id="l" isConnectable={isConn} className="!w-2 !h-2 !bg-indigo-500" />
                  <Handle type="source" position={Position.Right} id="r" isConnectable={isConn} className="!w-2 !h-2 !bg-indigo-500" />
                  
                  <Handle type="target" position={Position.Top} id="t-t" isConnectable={isConn} className="!opacity-0" />
                  <Handle type="target" position={Position.Bottom} id="b-t" isConnectable={isConn} className="!opacity-0" />
                  <Handle type="target" position={Position.Left} id="l-t" isConnectable={isConn} className="!opacity-0" />
                  <Handle type="target" position={Position.Right} id="r-t" isConnectable={isConn} className="!opacity-0" />
                </>
              );
            })()}
          </>
        ) : (
          hasPorts && (() => {
            const pointsCount = data.maxConnections || 2;
            const hCls = `!w-3 !h-3 transition-colors ${isDarkMode ? '!bg-slate-500 !border-slate-900' : '!bg-slate-300 !border-white'}`;

            return (
              <>
                {/* Point 2+ adds Top Handle (Target) */}
                {pointsCount >= 2 && (
                  <Handle type="target" position={Position.Top} id="t" className={hCls} />
                )}
                
                {/* Point 1+ adds Bottom Handle (Source) */}
                {pointsCount >= 1 && (
                  <Handle type="source" position={Position.Bottom} id="b" className={hCls} />
                )}

                {/* Point 3+ adds Left Handle (Source) */}
                {pointsCount >= 3 && (
                  <Handle type="source" position={Position.Left} id="l" className={hCls} />
                )}

                {/* Point 4 adds Right Handle (Source) */}
                {pointsCount >= 4 && (
                  <Handle type="source" position={Position.Right} id="r" className={hCls} />
                )}
              </>
            );
          })()
        )}
        
        {shape !== 'Text' && shape !== 'DashedBox' && shape !== 'Swimlane' && shape !== 'StickyNote' && (
          <div className={`p-2 rounded-lg border transition-colors ${shape === 'Profile' ? 'bg-indigo-500 text-white rounded-full p-4 mb-2' : isDarkMode ? 'bg-slate-800/50 border-slate-700/50 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
            <IconComponent className={shape === 'Profile' ? 'w-8 h-8' : 'w-5 h-5'} />
          </div>
        )}

        <div className={`min-w-[120px] max-w-[180px] flex flex-col justify-center ${shape === 'Profile' ? 'items-center' : ''}`}>
          {shape !== 'Text' && shape !== 'StickyNote' && shape !== 'DashedBox' && shape !== 'Swimlane' && (
            <div className="flex items-center justify-between gap-4 mb-0.5">
                <div className={`text-[10px] uppercase font-bold tracking-wider transition-colors truncate ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  {data.type || 'Node'}
                </div>
                <div className="flex items-center gap-2">
                    {data.resource_links && data.resource_links.length > 0 && data.resource_links[0].url && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewUrl(data.resource_links[0].url);
                          }}
                          className={`p-0.5 rounded transition-colors ${isDarkMode ? 'hover:bg-sky-500/20 text-sky-400' : 'hover:bg-indigo-50 text-indigo-500'}`}
                          title="Preview External Link"
                        >
                            <LucideIcons.ExternalLink size={12} />
                        </button>
                    )}
                    <div className={`text-[8px] uppercase font-black tracking-widest ${data.status === 'completed' ? 'text-emerald-400' : data.status === 'in-progress' ? 'text-amber-400' : data.status === 'blocked' ? 'text-rose-400' : 'text-slate-500'}`}>
                        {data.status === 'not-started' ? 'Pending' : data.status}
                    </div>
                </div>
            </div>
          )}
          
          {isEditing ? (
            <input 
              ref={inputRef}
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              className={`w-full text-sm font-semibold outline-none bg-transparent ${shape === 'StickyNote' ? (isDarkMode ? 'text-white' : 'text-slate-900') : isDarkBase ? 'text-white' : 'text-slate-900'} border-b border-indigo-500/50`}
            />
          ) : (
            <div className={`text-sm font-semibold truncate transition-colors ${shape === 'StickyNote' ? (isDarkMode ? 'text-slate-100' : 'text-slate-900') : shape === 'Text' ? (isDarkMode ? 'text-slate-200 text-lg' : 'text-slate-800 text-lg') : isDarkBase ? 'text-slate-100' : 'text-[#27187E]'}`}>
              {data.heading || data.label || 'Untitled Node'}
            </div>
          )}

          {(data.subHeading || data.description) && !isEditing && (
            <div className={`text-xs mt-1 font-medium transition-colors ${shape === 'StickyNote' ? (isDarkMode ? 'text-slate-400' : 'text-slate-500') : isDarkBase ? 'text-slate-400' : 'text-slate-500'}`}>
              {data.subHeading || data.description}
            </div>
          )}

          {data.customLog && !isEditing && (
            <div className={`text-xs mt-4 p-3 rounded-xl bg-black/5 border-l-4 border-indigo-500/40 font-medium leading-relaxed italic break-words whitespace-pre-wrap transition-colors ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              {data.customLog}
            </div>
          )}

          {shape === 'StickyNote' && data.resource_links && data.resource_links.length > 0 && data.resource_links[0].url && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                const url = data.resource_links[0].url;
                const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
                window.open(formattedUrl, '_blank');
              }}
              className={`mt-4 w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl transition-all duration-300 ${
                isDarkMode 
                  ? 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 border border-indigo-500/30' 
                  : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-100'
              } text-[9px] font-black uppercase tracking-widest shadow-sm hover:shadow-md`}
            >
              <LucideIcons.ExternalLink size={10} />
              Open Resource
            </button>
          )}
        </div>
      </div>
      
      {/* Swimlane Label Overlay */}
      {shape === 'Swimlane' && (
         <div className="absolute top-4 left-4 -rotate-90 origin-bottom-left text-sm font-bold uppercase tracking-widest opacity-30 pointer-events-none">
            {data.heading || 'Swimlane'}
         </div>
      )}

      {/* Graphical Disconnect Feature */}
      {isOwner && hasConnections && (
          <button 
            onClick={(e) => {
                e.stopPropagation();
                disconnectNode(id);
            }}
            className={`absolute -top-3 -right-3 w-7 h-7 rounded-full border-2 shadow-xl flex items-center justify-center transition-all duration-300 z-50 scale-0 group-hover/node:scale-100 hover:scale-110 active:scale-95 ${
                isDarkMode 
                ? 'bg-rose-500 border-slate-900 text-white' 
                : 'bg-rose-500 border-white text-white'
            }`}
            title="Disconnect All Links"
          >
            <LucideIcons.X size={14} className="stroke-[3px]" />
          </button>
      )}
    </div>
  );
};

export default memo(CustomNode);
