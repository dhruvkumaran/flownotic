/**
 * LogicMapEditor.jsx
 * ==================
 * Unified canvas editor for the three Logic Map engines:
 *   • Mind Map      — LR radial layout, bezier edges, ellipse nodes
 *   • Business Flow — TB process flow, smoothstep edges, rect/diamond nodes
 *   • Org Chart     — TB hierarchy, step edges, rounded-rect cards
 *
 * Each engine wires up its own Dagre config automatically.
 * Supports Zen Mode, Dev Mode, and Basic Mode via EditorContainer.
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  Panel,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Brain, GitBranch, Building2, Plus, ArrowLeft,
  Save, Wand2, LayoutDashboard, ChevronDown, Command, X,
  Zap
} from 'lucide-react';

import api from '../api/axios';
import useSkillTreeStore from '../store/useSkillTreeStore';
import CustomNode from '../components/SkillTreeEngine/CustomNode';
import EditorContainer from '../components/SkillTreeEngine/EditorContainer';
import NodeInspector from '../components/SkillTreeEngine/NodeInspector';
import NodeInspectorDrawer from '../components/SkillTreeEngine/NodeInspectorDrawer';
import ContextMenu from '../components/SkillTreeEngine/ContextMenu';
import SmartEdgeModal from '../components/SkillTreeEngine/SmartEdgeModal';

import { getMindMapLayout, MINDMAP_STARTER_NODES, MINDMAP_STARTER_EDGES, mindmapNodeCategories, MINDMAP_EDGE_TYPE } from '../components/SkillTreeEngine/DagreLayoutMindmap';
import { getBusinessFlowLayout, BUSINESSFLOW_STARTER_NODES, BUSINESSFLOW_STARTER_EDGES, businessFlowNodeCategories, BUSINESSFLOW_EDGE_TYPE } from '../components/SkillTreeEngine/DagreLayoutBusiness';
import { getOrgChartLayout, ORGCHART_STARTER_NODES, ORGCHART_STARTER_EDGES, orgChartNodeCategories, ORGCHART_EDGE_TYPE } from '../components/SkillTreeEngine/DagreLayoutOrg';

// ── Engine registry ────────────────────────────────────────────────────────────
const ENGINE_META = {
  mindmap: {
    label: 'Mind Map',
    icon: Brain,
    color: 'violet',
    gradFrom: 'from-violet-600',
    gradTo: 'to-purple-700',
    accent: '#8b5cf6',
    accentBg: 'bg-violet-500/10',
    accentText: 'text-violet-400',
    accentBorder: 'border-violet-500/30',
    layout: getMindMapLayout,
    starterNodes: MINDMAP_STARTER_NODES,
    starterEdges: MINDMAP_STARTER_EDGES,
    nodeCategories: mindmapNodeCategories,
    defaultEdgeType: MINDMAP_EDGE_TYPE,
    description: 'Radial idea map — explore concepts from a central topic',
  },
  businessflow: {
    label: 'Business Flow',
    icon: GitBranch,
    color: 'emerald',
    gradFrom: 'from-emerald-600',
    gradTo: 'to-teal-700',
    accent: '#10b981',
    accentBg: 'bg-emerald-500/10',
    accentText: 'text-emerald-400',
    accentBorder: 'border-emerald-500/30',
    layout: getBusinessFlowLayout,
    starterNodes: BUSINESSFLOW_STARTER_NODES,
    starterEdges: BUSINESSFLOW_STARTER_EDGES,
    nodeCategories: businessFlowNodeCategories,
    defaultEdgeType: BUSINESSFLOW_EDGE_TYPE,
    description: 'BPMN-style process flow — map decisions and automation',
  },
  orgchart: {
    label: 'Org Chart',
    icon: Building2,
    color: 'amber',
    gradFrom: 'from-amber-500',
    gradTo: 'to-orange-600',
    accent: '#f59e0b',
    accentBg: 'bg-amber-500/10',
    accentText: 'text-amber-400',
    accentBorder: 'border-amber-500/30',
    layout: getOrgChartLayout,
    starterNodes: ORGCHART_STARTER_NODES,
    starterEdges: ORGCHART_STARTER_EDGES,
    nodeCategories: orgChartNodeCategories,
    defaultEdgeType: ORGCHART_EDGE_TYPE,
    description: 'Corporate hierarchy — departments, roles, and reporting lines',
  },
};

// Register all types as CustomNode (engine-aware styling is inside CustomNode)
const nodeTypes = {};
Object.values(ENGINE_META).forEach(meta => {
  meta.nodeCategories.forEach(cat => {
    cat.items.forEach(item => { nodeTypes[item.type] = CustomNode; });
  });
});
// fallback
nodeTypes['default'] = CustomNode;
nodeTypes['Concept'] = CustomNode;

// ── NodePalette for Logic Map engines ─────────────────────────────────────────
const LogicMapNodePalette = ({ mapType, isDarkMode }) => {
  const engine = ENGINE_META[mapType];
  if (!engine) return null;

  const onDragStart = (event, item) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify({
      type: item.type,
      heading: item.label,
      icon: item.icon,
    }));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className={`w-64 h-full flex flex-col border-r overflow-hidden ${isDarkMode ? 'bg-[#0a0f1e] border-white/5' : 'bg-white border-slate-200'}`}>
      <div className={`px-5 py-4 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
        <div className={`flex items-center gap-2 mb-1 ${engine.accentText}`}>
          <engine.icon size={16} />
          <span className="text-xs font-black uppercase tracking-widest">{engine.label} Nodes</span>
        </div>
        <p className={`text-[10px] font-medium ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
          Drag nodes onto the canvas
        </p>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-4 custom-scrollbar">
        {engine.nodeCategories.map((cat, ci) => (
          <div key={ci}>
            <div className={`text-[9px] font-black uppercase tracking-[0.2em] mb-2 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
              {cat.group}
            </div>
            <div className="space-y-1">
              {cat.items.map((item, ii) => (
                <div
                  key={ii}
                  draggable
                  onDragStart={e => onDragStart(e, item)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl cursor-grab active:cursor-grabbing border transition-all group ${isDarkMode ? `bg-white/3 border-transparent hover:${engine.accentBg} hover:${engine.accentBorder}` : `bg-slate-50 border-transparent hover:bg-slate-100`}`}
                >
                  <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${engine.accentBg} ${engine.accentText} text-[10px]`}>
                    <Zap size={10} />
                  </div>
                  <span className={`text-[11px] font-bold ${isDarkMode ? 'text-slate-300 group-hover:text-white' : 'text-slate-600 group-hover:text-slate-900'}`}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Main Editor ────────────────────────────────────────────────────────────────
const LogicMapEditorContent = ({ isDarkMode, toggleDarkMode }) => {
  const { mapType, id } = useParams();
  const navigate = useNavigate();
  const reactFlowWrapper = useRef(null);
  const connectionRef = useRef(null);
  const [rfInstance, setRfInstance] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [mode, setMode] = useState('basic');
  const [user, setUser] = useState(null);
  const [mapMeta, setMapMeta] = useState({ title: '', description: '', isPublic: false });
  const [contextMenu, setContextMenu] = useState(null);
  const [smartEdgeModal, setSmartEdgeModal] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const engine = ENGINE_META[mapType] || ENGINE_META.mindmap;

  const {
    nodes, edges,
    onNodesChange, onEdgesChange, onConnect,
    addNode, setSelectedNode, setNodes, setEdges,
    selectedNode, applyAutoLayout, showGrid, setShowGrid
  } = useSkillTreeStore();

  const { screenToFlowPosition } = useReactFlow();

  // Fetch user
  useEffect(() => {
    api.get('/api/auth/me').then(r => setUser(r.data)).catch(() => {});
  }, []);

  // Load or initialise canvas
  useEffect(() => {
    if (id && id !== 'new') {
      api.get(`/api/logic-maps/${id}`).then(res => {
        const { nodes: apiNodes, edges: apiEdges, title, description, is_public } = res.data;
        setMapMeta({ title, description, isPublic: is_public });
        setNodes(apiNodes.map(n => ({
          id: n.id, type: n.type,
          position: { x: n.position_x, y: n.position_y },
          data: { heading: n.label, subHeading: n.description, icon: n.icon || '', status: 'not-started', isDarkMode, isOwner: true, ...n.meta }
        })));
        setEdges(apiEdges.map(e => ({
          id: e.id, source: e.source, target: e.target,
          label: e.label,
          type: e.edge_type || engine.defaultEdgeType,
          animated: mapType === 'businessflow',
          style: { stroke: engine.accent, strokeWidth: 2 }
        })));
      }).catch(() => alert('Failed to load map'));
    } else {
      // Blank / starter canvas
      const starterNodes = engine.starterNodes.map(n => ({
        ...n,
        data: { ...n.data, isDarkMode, isOwner: true }
      }));
      setNodes(starterNodes);
      setEdges(engine.starterEdges);
      setMapMeta({ title: `New ${engine.label}`, description: '', isPublic: false });
    }
  }, [id, mapType]);

  // Sync dark mode
  useEffect(() => {
    if (nodes.length > 0) {
      setNodes(nodes.map(n => ({ ...n, data: { ...n.data, isDarkMode, isOwner: true } })));
    }
  }, [isDarkMode]);

  const isOwner = true; // owner always when creating from workspace

  const handleAutoLayout = useCallback(() => {
    const result = engine.layout(nodes, edges);
    setNodes(result.nodes);
    setTimeout(() => rfInstance?.fitView({ duration: 700, padding: 0.15 }), 50);
  }, [engine, nodes, edges, setNodes, rfInstance]);

  const handleFitView = useCallback(() => {
    rfInstance?.fitView({ duration: 700, padding: 0.1 });
  }, [rfInstance]);

  const handleClearCanvas = () => {
    if (window.confirm('Clear the entire canvas?')) { setNodes([]); setEdges([]); }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        title: mapMeta.title || `My ${engine.label}`,
        description: mapMeta.description,
        is_public: mapMeta.isPublic,
        map_type: mapType,
        nodes: nodes.map(n => ({
          id: n.id,
          type: n.type,
          label: n.data.heading || n.data.label || 'Node',
          description: n.data.subHeading || '',
          icon: n.data.icon || '',
          position_x: n.position.x,
          position_y: n.position.y,
          meta: {}
        })),
        edges: edges.map(e => ({
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label || '',
          edge_type: e.type || engine.defaultEdgeType
        }))
      };

      if (id && id !== 'new') {
        await api.put(`/api/logic-maps/${id}`, payload);
      } else {
        const res = await api.post('/api/logic-maps/', payload);
        navigate(`/logic-map/${mapType}/${res.data.id}`);
      }
      setLastSaved(new Date().toLocaleTimeString());
    } catch { alert('Save failed'); }
    finally { setIsSaving(false); }
  };

  const onDragOver = useCallback(e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }, []);

  const onDrop = useCallback(e => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(e.dataTransfer.getData('application/reactflow'));
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      addNode({
        id: `node_${Date.now()}`,
        type: parsed.type,
        position,
        data: { heading: parsed.heading || 'Node', icon: parsed.icon || '', shape: parsed.shape || 'Rectangle', status: 'not-started', isDarkMode, isOwner }
      });
    } catch {}
  }, [screenToFlowPosition, addNode, isDarkMode]);

  const onNodeContextMenu = useCallback((e, node) => {
    e.preventDefault();
    if (mode !== 'zen') return;
    setSelectedNode(node);
    setContextMenu({ type: 'node', id: node.id, x: e.clientX, y: e.clientY });
  }, [mode, setSelectedNode]);

  const onEdgeContextMenu = useCallback((e, edge) => {
    e.preventDefault();
    if (mode !== 'zen') return;
    setContextMenu({ type: 'edge', id: edge.id, x: e.clientX, y: e.clientY });
  }, [mode]);

  const onPaneContextMenu = useCallback((e) => {
    e.preventDefault();
    if (mode !== 'zen') return;
    setContextMenu({ type: 'pane', x: e.clientX, y: e.clientY });
  }, [mode]);

  const handleAddNodeAt = (clientX, clientY, type = 'Concept', label = 'New Node', icon = 'Box') => {
    addNode({
      id: `node_${Date.now()}`,
      type,
      position: screenToFlowPosition({ x: clientX, y: clientY }),
      data: { heading: label, icon, status: 'not-started', isDarkMode, isOwner }
    });
  };

  const onConnectStart = useCallback((_, { nodeId, handleId, handleType }) => {
    connectionRef.current = { nodeId, handleId, handleType };
  }, []);

  const onConnectEnd = useCallback(e => {
    if (mode !== 'zen') return;
    if (e.target.classList.contains('react-flow__pane') && connectionRef.current) {
      setSmartEdgeModal({ sourceNodeId: connectionRef.current.nodeId, x: e.clientX, y: e.clientY });
    }
    connectionRef.current = null;
  }, [mode]);

  return (
    <div className={`flex flex-col h-screen overflow-hidden transition-colors duration-500 ${isDarkMode ? 'bg-[#020617] text-slate-200' : 'bg-[#FAFBFF] text-slate-900'}`}>

      {/* ── Top Bar ────────────────────────────────────────────────────────── */}
      <header className={`h-14 shrink-0 flex items-center justify-between px-5 border-b backdrop-blur-xl z-50 ${isDarkMode ? 'bg-[#020617]/90 border-white/5' : 'bg-white/90 border-slate-200 shadow-sm'}`}>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/workspace')}
            className={`p-2 rounded-xl transition-all ${isDarkMode ? 'hover:bg-white/5 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'}`}
          >
            <ArrowLeft size={18} />
          </button>
          <div className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-gradient-to-r ${engine.gradFrom} ${engine.gradTo} shadow-lg`}>
            <engine.icon size={14} className="text-white" />
            <span className="text-xs font-black text-white uppercase tracking-widest">{engine.label}</span>
          </div>
          <div>
            <input
              value={mapMeta.title}
              onChange={e => setMapMeta(m => ({ ...m, title: e.target.value }))}
              placeholder={`Untitled ${engine.label}`}
              className={`bg-transparent text-sm font-black outline-none border-none tracking-tight ${isDarkMode ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-400'}`}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode selector */}
          <div className={`flex items-center gap-1 rounded-xl p-1 ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
            {['basic', 'zen', 'dev'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                  mode === m
                    ? `${engine.accentBg} ${engine.accentText} ${engine.accentBorder} border`
                    : isDarkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            onClick={handleAutoLayout}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${engine.accentBg} ${engine.accentText} ${engine.accentBorder} border hover:opacity-80`}
          >
            <Wand2 size={12} /> Auto-Layout
          </button>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-indigo-600 text-white hover:bg-indigo-500 transition-all shadow-lg active:scale-95 disabled:opacity-50"
          >
            <Save size={12} /> {isSaving ? 'Saving…' : lastSaved ? `Saved ${lastSaved}` : 'Save'}
          </button>
        </div>
      </header>

      {/* ── Canvas Area ────────────────────────────────────────────────────── */}
      <EditorContainer
        isDarkMode={isDarkMode}
        isOwner={isOwner}
        mode={mode}
        NodePaletteComponent={<LogicMapNodePalette mapType={mapType} isDarkMode={isDarkMode} />}
        onClearCanvas={handleClearCanvas}
        onAddNodeCenter={(type, label, icon) => handleAddNodeAt(window.innerWidth / 2, window.innerHeight / 2, type, label, icon)}
        onAutoLayout={handleAutoLayout}
        onToggleGrid={() => setShowGrid(!showGrid)}
        onFitView={handleFitView}
        onExportPNG={() => alert('Export coming soon!')}
      >
        <div className="flex-1 relative w-full h-full" ref={reactFlowWrapper}>
          {mode === 'zen' && (
            <>
              <ContextMenu
                menu={contextMenu}
                setMenu={setContextMenu}
                onOpenInspector={() => setIsDrawerOpen(true)}
                onAddNodeAt={handleAddNodeAt}
                isDarkMode={isDarkMode}
              />
              <SmartEdgeModal modal={smartEdgeModal} setModal={setSmartEdgeModal} isDarkMode={isDarkMode} />
            </>
          )}

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setRfInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            onNodeClick={(_, node) => setSelectedNode(node)}
            onPaneClick={() => { setSelectedNode(null); setContextMenu(null); setIsDrawerOpen(false); }}
            onNodeDoubleClick={(_, node) => { if (mode === 'zen') { setSelectedNode(node); setIsDrawerOpen(true); } }}
            onNodeContextMenu={onNodeContextMenu}
            onEdgeContextMenu={onEdgeContextMenu}
            onPaneContextMenu={onPaneContextMenu}
            onConnectStart={onConnectStart}
            onConnectEnd={onConnectEnd}
            className={isDarkMode ? 'bg-[#020617]' : 'bg-[#FAFBFF]'}
            fitView
            minZoom={0.3}
            maxZoom={2.5}
            nodesConnectable={isOwner}
            nodesDraggable={isOwner}
            elementsSelectable={true}
            defaultEdgeOptions={{
              type: engine.defaultEdgeType,
              animated: mapType === 'businessflow',
              style: { stroke: engine.accent, strokeWidth: 2 },
              markerEnd: mapType !== 'mindmap' ? { type: MarkerType.ArrowClosed, color: engine.accent } : undefined
            }}
          >
            {showGrid && <Background color={isDarkMode ? '#1e293b' : '#cbd5e1'} variant="dots" gap={20} size={1} />}
            <Controls
              className={`!transition-all !border-0 overflow-hidden ${isDarkMode ? '!bg-transparent [&_button]:!bg-[#020617]/80 [&_button]:backdrop-blur-md [&_button]:!border-slate-800 [&_button]:!fill-slate-400' : '!bg-transparent [&_button]:!bg-white/80 [&_button]:!border-slate-200'}`}
              shadow={false}
            />
            <MiniMap
              className={`!transition-all ${isDarkMode ? '!bg-slate-900/80 !border-slate-800/60' : '!bg-white/80 !border-slate-200/60'} !rounded-2xl overflow-hidden`}
              nodeColor={engine.accent}
              maskColor={isDarkMode ? 'rgba(2,6,23,0.8)' : 'rgba(250,251,255,0.8)'}
            />
            <Panel position="bottom-center" className={`mb-6 px-5 py-3 rounded-2xl backdrop-blur-xl border shadow-2xl flex items-center gap-5 animate-in slide-in-from-bottom duration-500 ${isDarkMode ? 'bg-[#020617]/80 border-slate-800' : 'bg-white/80 border-slate-200'}`}>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: engine.accent }} />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{engine.label} Engine</span>
              </div>
              <div className="h-4 w-px bg-slate-700" />
              <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                <Command className="w-3 h-3 text-slate-500" /> drag to pan · Tab/Enter to expand (mindmap)
              </div>
            </Panel>
          </ReactFlow>
        </div>

        {mode === 'basic' && <NodeInspector isOwner={isOwner} isDarkMode={isDarkMode} />}
        {mode === 'zen' && <NodeInspectorDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} isOwner={isOwner} isDarkMode={isDarkMode} />}
      </EditorContainer>
    </div>
  );
};

export default function LogicMapEditor({ isDarkMode, toggleDarkMode }) {
  return (
    <ReactFlowProvider>
      <LogicMapEditorContent isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
    </ReactFlowProvider>
  );
}
