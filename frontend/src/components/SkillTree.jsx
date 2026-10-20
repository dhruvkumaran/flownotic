import React, { useMemo } from 'react';
import ReactFlow, { 
    Background, 
    Controls, 
    ReactFlowProvider 
} from 'reactflow';
import 'reactflow/dist/style.css';
import CustomNode from './SkillTreeEngine/CustomNode';
import ZenNode   from './SkillTreeEngine/ZenNode';

// ── Node type registry ──────────────────────────────────────────────────────
// ZenNode is registered so Zen-mode maps preview correctly, including
// StickyNotes, isCritical sky-blue borders, and custom SVG shapes.
const nodeTypes = {
  // Zen-mode types
  ZenNode,
  // Legacy / Basic-mode types
  Language:           CustomNode,
  Concept:            CustomNode,
  'Project Milestone':CustomNode,
  'Exam Date':        CustomNode,
  Phase:              CustomNode,
  Goal:               CustomNode,
  Milestone:          CustomNode,
  Deadline:           CustomNode,
  Task:               CustomNode,
  Process:            CustomNode,
  Decision:           CustomNode,
  Input:              CustomNode,
  Output:             CustomNode,
  Event:              CustomNode,
  Review:             CustomNode,
  Break:              CustomNode,
  StickyNote:         CustomNode,
};

function SkillTreeInner({ nodes, edges, isDarkMode, onNodeClick }) {
  const bgColor = isDarkMode ? '#020617' : '#ffffff';

  const formattedNodes = useMemo(() => nodes.map(n => {
    // Support both the raw API shape (position_x/y) and already-mapped shapes (x/y).
    const posX = Number(n.position_x ?? n.x) || 0;
    const posY = Number(n.position_y ?? n.y) || 0;

    // Determine the node type. API returns type = 'ZenNode' for zen maps,
    // and specific strings ('Concept', 'Deadline', etc.) for basic maps.
    const nodeType = n.type || 'Concept';

    return {
      id: String(n.id),
      type: nodeType,
      position: { x: posX, y: posY },
      data: {
        // ── Shared fields ───────────────────────────────────────────────
        label:          n.label        || n.heading || '',
        heading:        n.heading      || n.label   || '',
        subHeading:     n.subHeading   || n.description || '',
        description:    n.description  || n.subHeading  || '',
        status:         n.status       || 'not-started',
        type:           nodeType,
        isDarkMode,
        isOwner:        false, // read-only in preview

        // ── Shape / appearance ──────────────────────────────────────────
        shape:          n.shape        || n.data?.shape || 'Rectangle',
        color:          n.color        || n.data?.color || null,
        icon:           n.icon         || n.data?.icon  || '',

        // ── Zen-specific fields (needed by ZenNode renderer) ────────────
        isCritical:     Boolean(n.is_critical    || n.isCritical    || n.data?.isCritical),
        isDeadline:     Boolean(n.is_deadline    || n.isDeadline    || n.data?.isDeadline),
        dueDate:        n.due_date     ? n.due_date.split('T')[0]
                                      : (n.dueDate || n.data?.dueDate || ''),
        customLog:      n.customLog    || n.progress_notes || n.data?.customLog || '',
        maxConnections: n.max_connections || n.maxConnections || n.data?.maxConnections || 2,
        resource_links: n.resource_links || n.data?.resource_links || [],

        // ── Progress notes (Basic editor tracking) ──────────────────────
        progress_notes: n.progress_notes || n.data?.progress_notes || '',
      },
      draggable:        false,
      selectable:       true,
    };
  }), [nodes, isDarkMode]);

  const formattedEdges = useMemo(() => edges.map(e => ({
    id:     String(e.id),
    source: String(e.source || e.source_id),
    target: String(e.target || e.target_id),
    animated: e.status === 'in-progress',
    type:   'smoothstep',
    style: { 
        stroke:      isDarkMode ? '#4f46e5' : '#27187E', 
        strokeWidth: 2,
        opacity:     0.7
    },
    markerEnd: {
      type: 'arrowclosed',
      width: 18,
      height: 18,
      color: isDarkMode ? '#4f46e5' : '#27187E',
    }
  })), [edges, isDarkMode]);

  return (
    <div style={{ width: '100%', height: '100%' }} className={`rounded-2xl overflow-hidden ${isDarkMode ? 'bg-[#020617]' : 'bg-[#F8FAFC]'}`}>
      <ReactFlow
        nodes={formattedNodes}
        edges={formattedEdges}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => onNodeClick?.(node)}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={true}
        zoomOnScroll={true}
        panOnScroll={false}
        panOnDrag={true}
        zoomOnPinch={true}
        minZoom={0.05}
        maxZoom={4}
        style={{ width: '100%', height: '100%' }}
      >
        <Background color={isDarkMode ? '#1e293b' : '#cbd5e1'} variant="dots" gap={20} size={1} />
        <Controls 
            showLock={true}
            className={`shadow-2xl rounded-xl overflow-hidden border transition-colors ${
                isDarkMode 
                    ? '!bg-slate-900 !border-slate-700/50' 
                    : '!bg-white !border-slate-200'
            }`} 
        />
      </ReactFlow>
    </div>
  );
}

export default function SkillTree(props) {
    return (
        <ReactFlowProvider>
            <SkillTreeInner {...props} />
        </ReactFlowProvider>
    );
}
