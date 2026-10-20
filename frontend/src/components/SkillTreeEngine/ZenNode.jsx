import React, { useState, useEffect, useRef } from 'react';
import { Handle, Position, NodeToolbar } from 'reactflow';
import * as LucideIcons from 'lucide-react';
import useSkillTreeStore from '../../store/useSkillTreeStore';

// ─────────────────────────────────────────────────────────────────────────────
// PURE SVG SHAPE RENDERER (module-level — never mixed with card UI)
//
// Returns a full-bleed <svg> that absolutely fills its parent container.
// Colours are injected by the caller so both element and card branches share
// the same geometry without coupling their styling logic.
// ─────────────────────────────────────────────────────────────────────────────
function renderRawSvg(shape = 'Rectangle', { fill, stroke, strokeWidth, glow } = {}) {
  const s = { fill, stroke, strokeWidth, strokeLinejoin: 'round' };
  const filter = glow ? 'drop-shadow(0 0 8px rgba(99,102,241,0.65))' : undefined;

  let interior;
  switch ((shape || 'Rectangle').toLowerCase()) {
    case 'diamond':
      interior = <polygon points="50,2 98,50 50,98 2,50" {...s} />;
      break;
    case 'hexagon':
      interior = <polygon points="26,2 74,2 98,50 74,98 26,98 2,50" {...s} />;
      break;
    case 'pill':
      interior = <rect x="2" y="18" width="96" height="64" rx="32" ry="32" {...s} />;
      break;
    case 'cylinder':
      interior = (
        <>
          <path d="M2,22 A48,14 0 0,0 98,22 L98,78 A48,14 0 0,1 2,78 Z" {...s} />
          <ellipse cx="50" cy="22" rx="48" ry="14" {...s} />
        </>
      );
      break;
    case 'parallelogram':
      interior = <polygon points="22,2 98,2 78,98 2,98" {...s} />;
      break;
    // ── NEW SHAPES ─────────────────────────────────────────────────────────
    case 'circle':
      interior = <ellipse cx="50" cy="50" rx="47" ry="47" {...s} />;
      break;
    case 'triangle':
      // Equilateral-ish upward-pointing triangle
      interior = <polygon points="50,3 97,97 3,97" {...s} />;
      break;
    case 'cloud':
      // Cloud built from overlapping arcs / a composite path
      interior = (
        <path
          d="M25,70 Q10,70 10,55 Q10,42 22,40 Q20,28 32,25 Q40,18 50,22 Q58,14 68,20 Q80,18 84,30 Q95,30 95,42 Q98,56 88,62 Q90,72 78,72 Z"
          {...s}
        />
      );
      break;
    case 'document':
      // Rectangle with bottom-right folded corner (dog-ear)
      interior = (
        <path
          d="M4,4 L76,4 L96,24 L96,96 L4,96 Z M76,4 L76,24 L96,24"
          {...s}
        />
      );
      break;
    case 'database':
      // Cylinder lying on its flat faces (classic DB symbol)
      interior = (
        <>
          <path d="M4,25 A46,14 0 0,0 96,25 L96,75 A46,14 0 0,1 4,75 Z" {...s} />
          <ellipse cx="50" cy="25" rx="46" ry="14" {...s} />
          {/* Middle divider line to suggest stacked platters */}
          <path d="M4,50 A46,14 0 0,0 96,50" fill="none" stroke={stroke} strokeWidth={strokeWidth} />
        </>
      );
      break;
    case 'rectangle':
    default:
      interior = <rect x="2" y="2" width="96" height="96" rx="8" ry="8" {...s} />;
  }

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ position: 'absolute', inset: 0, filter, pointerEvents: 'none' }}
    >
      {interior}
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ZenNode — three strict, mutually-exclusive render branches
//
//   BRANCH 1  category === 'element'   →  pure SVG shape + label only
//   BRANCH 2  shape   === 'StickyNote' →  sticky-note card
//   BRANCH 3  (default)                →  complex node card
// ─────────────────────────────────────────────────────────────────────────────
const ZenNode = ({ id, data = {}, selected }) => {
  const [isHovered, setIsHovered] = useState(false);

  const {
    shape          = 'Rectangle',
    heading        = 'Node',
    isDarkMode     = false,
    isCritical     = false,
    deadline       = null,
    stickyNote     = '',
    customLog      = '',
    color          = '#fef9c3',
    maxConnections = 4,
    category       = 'node',   // ← 'element' triggers Branch 1
  } = data;

  const { updateNode, deleteNode, addNode, nodes, edges, setEdges } = useSkillTreeStore();
  const isOwner = data.isOwner ?? true;

  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(heading || '');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) inputRef.current.focus();
  }, [isEditing]);

  // ── shared handlers ────────────────────────────────────────────────────────
  const handleDoubleClick = (e) => {
    if (!isOwner) return;
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter')  { setIsEditing(false); updateNode(id, { heading: editValue, label: editValue }); }
    if (e.key === 'Escape') { setIsEditing(false); setEditValue(heading || ''); }
  };

  const handleBlur = () => {
    setIsEditing(false);
    updateNode(id, { heading: editValue, label: editValue });
  };

  const handleToggleStatus = (e) => {
    e.stopPropagation();
    const next = (data.status || 'draft') === 'critical' ? 'draft' : 'critical';
    updateNode(id, { status: next, isCritical: next === 'critical', is_critical: next === 'critical', triage: next });
  };

  const handleDeleteNode = (e) => { e.stopPropagation(); deleteNode(id); };

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    const me = nodes.find(n => n.id === id);
    if (!me) return;
    const newId = `node_${Date.now()}`;
    addNode({
      id: newId,
      type: me.type,
      position: { x: me.position.x, y: me.position.y + 150 },
      data: { heading: 'Next Node', icon: data.icon || 'Box', shape: data.shape || 'Rectangle', status: 'draft', isDarkMode, isOwner, editorMode: 'zen' },
    });
    setEdges([...edges, {
      id: `e_${id}-${newId}`, source: id, target: newId, animated: true, type: 'smoothstep',
      style: { stroke: '#6366f1', strokeWidth: 2 },
      markerEnd: { type: 'arrowclosed', width: 20, height: 20, color: '#6366f1' },
    }]);
  };

  // ── toolbar (used by all branches) ─────────────────────────────────────────
  const renderToolbar = () => (
    <NodeToolbar
      isVisible={selected && isOwner}
      position={Position.Top}
      offset={12}
      className={`flex items-center gap-1 p-1.5 rounded-xl border shadow-2xl backdrop-blur-xl ${
        isDarkMode ? 'bg-[#0a0f1e]/90 border-slate-700/80' : 'bg-white/90 border-slate-200'
      }`}
    >
      <button onClick={(e) => { e.stopPropagation(); setIsEditing(true); }} className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors" title="Edit">
        <LucideIcons.Edit3 size={16} />
      </button>
      {category !== 'element' && shape !== 'StickyNote' && (
        <button onClick={handleToggleStatus} className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors" title="Toggle Status">
          <LucideIcons.Power size={16} />
        </button>
      )}
      <div className={`w-px h-5 mx-1 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`} />
      <button onClick={handleDeleteNode} className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors" title="Delete">
        <LucideIcons.Trash2 size={16} />
      </button>
      {category !== 'element' && shape !== 'StickyNote' && (
        <button onClick={handleQuickAdd} className="p-2 text-slate-400 hover:text-sky-400 hover:bg-sky-500/10 rounded-lg transition-colors" title="Quick Add Next">
          <LucideIcons.ArrowRight size={16} />
        </button>
      )}
    </NodeToolbar>
  );

  // ── reusable inline label/input (branches 1 & 3) ───────────────────────────
  const labelEditor = isEditing ? (
    <input
      ref={inputRef}
      value={editValue}
      onChange={(e) => setEditValue(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      className={`w-full text-xs font-semibold outline-none bg-transparent text-center border-b border-indigo-500/50 ${
        isDarkMode ? 'text-white' : 'text-slate-900'
      }`}
    />
  ) : (
    <span className={`text-xs font-semibold leading-tight break-words text-center ${
      isDarkMode ? 'text-slate-200' : 'text-slate-800'
    }`}>
      {heading}
    </span>
  );

  // ╔═══════════════════════════════════════════════════════════════════════════╗
  // ║  BRANCH 1 — RAW SVG ELEMENT                                              ║
  // ║                                                                          ║
  // ║  Triggered by:  data.category === 'element'                              ║
  // ║  Renders:       pure inline SVG shape (100%×100%) + centred label        ║
  // ║  DOES NOT render: icon, status badge, 'DRAFT' label, node chrome         ║
  // ╚═══════════════════════════════════════════════════════════════════════════╝
  if (category === 'element') {
    // ── Status-reactive stroke colour ─────────────────────────────────────────────
    const status = data.status || 'draft';
    const getStroke = () => {
      if (status === 'critical')    return '#ef4444';  // red
      if (status === 'in-progress') return '#f59e0b';  // amber
      if (status === 'completed')   return '#10b981';  // emerald
      if (status === 'blocked')     return '#a855f7';  // purple
      if (isCritical || data.is_critical) return '#0ea5e9'; // sky-blue critical flag
      if (selected)                 return '#6366f1';  // indigo selected
      return isDarkMode             ? '#475569' : '#94a3b8';  // slate neutral
    };
    const stroke      = getStroke();
    const strokeWidth = (selected || status === 'critical' || isCritical || data.is_critical) ? '2.5' : '1.5';
    const fill        = isDarkMode ? '#0f172a' : '#ffffff';

    // ── Handle style ─────────────────────────────────────────────────────
    // React Flow Handles MUST have a non-zero z-index to sit above the SVG.
    // We also make them fully opaque when selected or hovered so the user
    // can reliably grab them for wiring connections.
    const handleVisible = selected || isHovered;
    const elHandle = {
      zIndex: 50,
      width: 12, height: 12,
      border: '2px solid #6366f1',
      background: isDarkMode ? '#1e293b' : '#ffffff',
      opacity: handleVisible ? 1 : 0,
      transition: 'opacity 0.15s ease',
      borderRadius: '50%',
    };

    return (
      <div
        className="relative"
        style={{ width: 160, height: 100 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {renderToolbar()}

        {/* ── Handles at z-50, visible on hover/select ── */}
        <Handle type="target" position={Position.Top}    id="t"
          style={{ ...elHandle, top: '-6px',    left: '50%', transform: 'translateX(-50%)' }} />
        <Handle type="source" position={Position.Bottom} id="b"
          style={{ ...elHandle, bottom: '-6px', left: '50%', transform: 'translateX(-50%)' }} />
        <Handle type="source" position={Position.Right}  id="r"
          style={{ ...elHandle, right: '-6px',  top: '50%',  transform: 'translateY(-50%)' }} />
        <Handle type="target" position={Position.Left}   id="l"
          style={{ ...elHandle, left: '-6px',   top: '50%',  transform: 'translateY(-50%)' }} />

        {/* ── Full-bleed SVG — status-reactive stroke ── */}
        {renderRawSvg(shape, { fill, stroke, strokeWidth, glow: selected })}

        {/* ── Label only — nothing else ── */}
        <div
          className="absolute inset-0 z-10 flex items-center justify-center text-center px-3 pointer-events-auto"
          onDoubleClick={handleDoubleClick}
        >
          {labelEditor}
        </div>
      </div>
    );
  }

  // ╔═══════════════════════════════════════════════════════════════════════════╗
  // ║  BRANCH 2 — STICKY NOTE                                                  ║
  // ╚═══════════════════════════════════════════════════════════════════════════╝
  if (shape === 'StickyNote') {
    return (
      <div
        className={`w-[200px] min-h-[120px] p-4 rounded-xl border-2 shadow-2xl flex flex-col justify-between transition-all duration-300 ${
          selected ? 'scale-105 ring-4 ring-indigo-500/30' : 'hover:scale-105'
        }`}
        style={{ backgroundColor: color || '#fef9c3', borderColor: isDarkMode ? '#334155' : '#cbd5e1', color: '#0f172a' }}
      >
        {renderToolbar()}
        <Handle type="target" position={Position.Top}    isConnectable={false} className="!opacity-0" />
        <Handle type="source" position={Position.Bottom} isConnectable={false} className="!opacity-0" />
        <Handle type="target" position={Position.Left}   isConnectable={false} className="!opacity-0" />
        <Handle type="source" position={Position.Right}  isConnectable={false} className="!opacity-0" />
        <div>
          <div className="flex items-center justify-between border-b border-black/10 pb-2 mb-2">
            <span className="text-xs font-black uppercase tracking-wider truncate text-slate-800">{heading || 'Note'}</span>
            <span className="text-base">📌</span>
          </div>
          <p className="text-xs font-medium leading-relaxed whitespace-pre-wrap break-words text-slate-700">
            {customLog || 'No content'}
          </p>
        </div>
      </div>
    );
  }

  // ╔═══════════════════════════════════════════════════════════════════════════╗
  // ║  BRANCH 3 — COMPLEX NODE CARD (default for all standard nodes)           ║
  // ╚═══════════════════════════════════════════════════════════════════════════╝
  const isCrit         = isCritical || data.is_critical || false;
  const bgFill         = isDarkMode ? '#0f172a' : '#ffffff';
  const cardStroke     = isCrit ? '#0ea5e9' : selected ? '#6366f1' : (isDarkMode ? '#334155' : '#cbd5e1');
  const cardStrokeW    = (selected || isCrit) ? '2' : '1';

  const handleStyle = {
    opacity: isHovered ? 1 : 0,
    width: '12px', height: '12px',
    border: '2px solid #3b82f6',
    backgroundColor: isDarkMode ? '#1e293b' : '#fff',
    transition: 'opacity 0.2s ease-in-out',
  };

  return (
    <div
      className="relative flex items-center justify-center w-[160px] h-[80px]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {renderToolbar()}

      {/* Handles */}
      <Handle type="target" position={Position.Top}    id="t" style={{ ...handleStyle, top: '-6px' }} />
      <Handle type="source" position={Position.Bottom} id="b" style={{ ...handleStyle, bottom: '-6px' }} />
      {maxConnections >= 3 && <Handle type="source" position={Position.Right} id="r" style={{ ...handleStyle, right: '-6px' }} />}
      {maxConnections >= 4 && <Handle type="target" position={Position.Left}  id="l" style={{ ...handleStyle, left: '-6px' }} />}

      {/* SVG background — shared renderRawSvg, themed for card */}
      <div className="absolute inset-0 w-full h-full -z-10 pointer-events-none drop-shadow-md">
        {renderRawSvg(shape, { fill: bgFill, stroke: cardStroke, strokeWidth: cardStrokeW, glow: selected })}
      </div>

      {/* Content */}
      <div
        onDoubleClick={handleDoubleClick}
        className="z-10 flex flex-col items-center justify-center p-4 text-center pointer-events-auto max-w-full"
      >
        {isEditing ? (
          <input
            ref={inputRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            className={`w-full text-xs font-semibold outline-none bg-transparent text-center border-b border-indigo-500/50 ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}
          />
        ) : (
          <span className={`text-xs font-semibold break-words whitespace-pre-wrap ${
            isDarkMode ? 'text-slate-200' : 'text-slate-800'
          }`}>
            {heading}
          </span>
        )}
        {deadline && (
          <span className="text-[10px] text-rose-500 font-bold mt-1 bg-rose-500/10 px-1.5 py-0.5 rounded">
            {deadline}
          </span>
        )}
      </div>

      {stickyNote && (
        <div className="absolute -top-3 -right-3 w-6 h-6 bg-yellow-200 border border-yellow-400 rounded-sm shadow-sm rotate-12 flex items-center justify-center" title={stickyNote}>
          <span className="text-[12px] leading-none">📝</span>
        </div>
      )}
    </div>
  );
};

export default ZenNode;
