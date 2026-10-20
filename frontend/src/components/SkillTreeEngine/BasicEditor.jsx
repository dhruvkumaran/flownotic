import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  Panel
} from 'reactflow';
import 'reactflow/dist/style.css';

import {
  LayoutDashboard,
  Command,
  X,
  Layers,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';

import useSkillTreeStore from '../../store/useSkillTreeStore';
import NodePalette from './NodePalette';
import NodeInspector from './NodeInspector';
import NodeInspectorDrawer from './NodeInspectorDrawer';
import ContextMenu from './ContextMenu';
import SmartEdgeModal from './SmartEdgeModal';
import CustomNode from './CustomNode';

const nodeTypes = {
  Language: CustomNode,
  Concept: CustomNode,
  'Project Milestone': CustomNode,
  'Exam Date': CustomNode,
  Phase: CustomNode,
  Goal: CustomNode,
  Milestone: CustomNode,
  Deadline: CustomNode,
  Task: CustomNode,
  Process: CustomNode,
  Decision: CustomNode,
  Input: CustomNode,
  Output: CustomNode,
  Event: CustomNode,
  Review: CustomNode,
  Break: CustomNode,
  StickyNote: CustomNode,
};

const KeyIcon = ({ label }) => (
  <span className="px-1.5 py-0.5 rounded border border-slate-700 bg-slate-800 text-[10px] text-slate-100 font-mono">
    {label}
  </span>
);

const BasicEditorContent = ({ isDarkMode, isOwner, mode, setMode }) => {
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  const {
    nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode,
    setSelectedNode, setNodes, setEdges, treeInfo, setTreeInfo, selectedNode,
    dragMode, autoSaveStatus, takeSnapshot, undo, redo, previewUrl, setPreviewUrl,
    applyAutoLayout, showGrid, setShowGrid
  } = useSkillTreeStore();

  const [contextMenu, setContextMenu] = useState(null);
  const [smartEdgeModal, setSmartEdgeModal] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const connectionRef = useRef(null);

  // Mobile drawer state: 'library' | 'properties' | null
  const [mobilePanelOpen, setMobilePanelOpen] = useState(null);

  const { screenToFlowPosition } = useReactFlow();

  // Sync dark mode + ownership to all nodes
  useEffect(() => {
    if (nodes.length > 0) {
      setNodes(nodes.map(n => ({ ...n, data: { ...n.data, isDarkMode, isOwner } })));
    }
  }, [isDarkMode, isOwner]);

  // Keyboard undo/redo
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  // ── Drag-and-drop (desktop) ─────────────────────────────────────────────
  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    let type, heading, icon, shape, color;
    try {
      const parsed = JSON.parse(e.dataTransfer.getData('application/reactflow'));
      type = parsed.type; heading = parsed.heading; icon = parsed.icon;
      shape = parsed.shape; color = parsed.color;
    } catch {
      type = e.dataTransfer.getData('application/reactflow');
      heading = 'New Node'; icon = 'Layout'; shape = 'Rectangle';
    }
    if (!type) return;
    const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
    addNode({
      id: `node_${Date.now()}`, type, position,
      data: { heading: heading || 'New Node', icon: icon || 'Layout', shape: shape || 'Rectangle', color: color || null, subHeading: '', status: 'not-started', isDarkMode, isOwner }
    });
  }, [screenToFlowPosition, addNode, isDarkMode, isOwner]);

  // ── Add node helpers ────────────────────────────────────────────────────
  const handleAddNode = (type = 'Concept', label = 'New Concept', icon = 'Box', color = null) => {
    // Add to center of canvas
    const position = reactFlowInstance
      ? reactFlowInstance.screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
      : { x: 200 + Math.random() * 200, y: 200 + Math.random() * 200 };
    addNode({
      id: `node_${Date.now()}`, type, position,
      data: { heading: label, icon, status: 'not-started', isDarkMode, isOwner, color, shape: type === 'StickyNote' ? 'StickyNote' : 'Rectangle' }
    });
    setMobilePanelOpen(null);
  };

  const handleAddNodeAtCoords = (clientX, clientY, type = 'Concept', label = 'New Concept', icon = 'Box', color = null) => {
    const position = screenToFlowPosition({ x: clientX, y: clientY });
    addNode({
      id: `node_${Date.now()}`, type, position,
      data: { heading: label, icon, status: 'not-started', isDarkMode, isOwner, color, shape: type === 'StickyNote' ? 'StickyNote' : 'Rectangle' }
    });
  };

  // ── Canvas event handlers ───────────────────────────────────────────────
  const onNodeDragStart = useCallback(() => takeSnapshot(), [takeSnapshot]);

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

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    setContextMenu(null);
    setIsDrawerOpen(false);
    setMobilePanelOpen(null);
  }, [setSelectedNode]);

  const onNodeDoubleClick = useCallback((e, node) => {
    if (mode === 'zen') { setSelectedNode(node); setIsDrawerOpen(true); }
  }, [mode, setSelectedNode]);

  const onConnectStart = useCallback((e, { nodeId, handleId, handleType }) => {
    connectionRef.current = { nodeId, handleId, handleType };
  }, []);

  const onConnectEnd = useCallback((e) => {
    if (mode !== 'zen') return;
    if (e.target.classList.contains('react-flow__pane') && connectionRef.current) {
      setSmartEdgeModal({ sourceNodeId: connectionRef.current.nodeId, sourceHandle: connectionRef.current.handleId, x: e.clientX, y: e.clientY });
    }
    connectionRef.current = null;
  }, [mode]);

  // ── Canvas operations ───────────────────────────────────────────────────
  const handleClearCanvas = () => { setNodes([]); setEdges([]); };

  const handleAutoLayout = useCallback(() => {
    applyAutoLayout();
    setTimeout(() => reactFlowInstance?.fitView({ duration: 800, padding: 0.1 }), 50);
  }, [applyAutoLayout, reactFlowInstance]);

  const handleFitView = useCallback(() => {
    reactFlowInstance?.fitView({ duration: 800, padding: 0.1 });
  }, [reactFlowInstance]);

  const panelBg = isDarkMode ? 'bg-[#0a0f1e]' : 'bg-white';
  const borderColor = isDarkMode ? 'border-slate-800' : 'border-slate-200';

  return (
    <>
      {/* ── Main Body ── */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">

        {/* ─ Desktop Left Palette ─ */}
        {mode === 'basic' && isOwner && (
          <div className={`hidden lg:flex flex-col z-10 w-72 flex-shrink-0 h-full overflow-hidden border-r ${panelBg} ${borderColor}`}>
            <NodePalette
              isDarkMode={isDarkMode}
              onAddNodeCenter={(type, label, icon, color) => handleAddNode(type, label, icon, color)}
            />
          </div>
        )}

        {/* ─ Canvas ─ */}
        <div className="flex-1 h-full min-h-0 relative w-full overflow-hidden" ref={reactFlowWrapper}>
          {mode === 'zen' && (
            <>
              <ContextMenu menu={contextMenu} setMenu={setContextMenu} onOpenInspector={() => setIsDrawerOpen(true)} onAddNodeAt={handleAddNodeAtCoords} isDarkMode={isDarkMode} />
              <SmartEdgeModal modal={smartEdgeModal} setModal={setSmartEdgeModal} isDarkMode={isDarkMode} />
            </>
          )}

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            onNodeClick={(_, node) => {
              setSelectedNode(node);
              // On mobile, auto-open properties drawer
              if (window.innerWidth < 1024) setMobilePanelOpen('properties');
            }}
            onEdgeClick={(_, edge) => {
              if (dragMode === 'cut') {
                takeSnapshot();
                setEdges(edges.filter(e => e.id !== edge.id));
              }
            }}
            onPaneClick={onPaneClick}
            onNodeDoubleClick={onNodeDoubleClick}
            onNodeContextMenu={onNodeContextMenu}
            onEdgeContextMenu={onEdgeContextMenu}
            onPaneContextMenu={onPaneContextMenu}
            onConnectStart={onConnectStart}
            onConnectEnd={onConnectEnd}
            className={isDarkMode ? 'bg-[#020617]' : 'bg-[#FAFBFF]'}
            fitView
            minZoom={0.2}
            maxZoom={3}
            nodesConnectable={isOwner}
            nodesDraggable={isOwner}
            elementsSelectable={true}
            panOnDrag={dragMode === 'pan'}
            onNodeDragStart={onNodeDragStart}
          >
            {showGrid && (
              <Background color={isDarkMode ? '#1e293b' : '#cbd5e1'} variant="dots" gap={20} size={1} />
            )}
            <Controls
              className={`!transition-all !border-0 overflow-hidden ${isDarkMode
                ? '!bg-transparent [&_button]:!bg-[#020617]/80 [&_button]:backdrop-blur-md [&_button]:!border-slate-800 [&_button]:!fill-slate-400'
                : '!bg-transparent [&_button]:!bg-white/80 [&_button]:backdrop-blur-md [&_button]:!border-slate-200 [&_button]:!fill-slate-600'
              }`}
              shadow={false}
            />
            <MiniMap
              className={`hidden lg:block !transition-all ${isDarkMode ? '!bg-slate-900/80 !border-slate-800/60' : '!bg-white/80 !border-slate-200/60'} !rounded-2xl overflow-hidden`}
              nodeColor="#4f46e5"
              maskColor={isDarkMode ? 'rgba(2,6,23,0.8)' : 'rgba(250,251,255,0.8)'}
            />
            <Panel position="bottom-center" className={`hidden lg:flex mb-6 p-4 rounded-2xl backdrop-blur-xl border shadow-2xl items-center gap-6 ${isDarkMode ? 'bg-[#020617]/80 border-slate-800' : 'bg-white/80 border-slate-200'}`}>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Live Engine Canvas</span>
              </div>
              <div className="h-4 w-px bg-slate-800" />
              <div className="flex items-center gap-4 text-xs font-bold text-slate-300">
                <div className="flex items-center gap-1.5"><Command className="w-3 h-3 text-slate-500" /> + drag to pan</div>
                <div className="flex items-center gap-1.5"><KeyIcon label="Del" /> to delete</div>
              </div>
            </Panel>
          </ReactFlow>
        </div>

        {/* ─ Desktop Right Inspector ─ */}
        {mode === 'basic' && (
          <div className={`hidden lg:flex flex-col h-full border-l ${borderColor}`}>
            <NodeInspector isOwner={isOwner} isDarkMode={isDarkMode} />
          </div>
        )}
        {mode === 'zen' && (
          <NodeInspectorDrawer
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            isOwner={isOwner}
            isDarkMode={isDarkMode}
          />
        )}

        {/* ─────── MOBILE UI ─────── */}

        {/* Mobile Bottom Action Bar */}
        {mode === 'basic' && isOwner && (
          <div className={`lg:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around px-2 py-2 border-t backdrop-blur-xl safe-area-pb ${isDarkMode ? 'bg-[#020617]/95 border-slate-800' : 'bg-white/95 border-slate-200'}`}>
            <button
              onClick={() => setMobilePanelOpen(mobilePanelOpen === 'library' ? null : 'library')}
              className={`flex flex-col items-center gap-1 flex-1 py-2 rounded-xl transition-all ${mobilePanelOpen === 'library' ? 'text-indigo-400 bg-indigo-500/10' : (isDarkMode ? 'text-slate-400' : 'text-slate-500')}`}
            >
              <Layers size={22} />
              <span className="text-[9px] font-black uppercase tracking-widest">Library</span>
            </button>

            <button
              onClick={handleAutoLayout}
              className={`flex flex-col items-center gap-1 flex-1 py-2 rounded-xl transition-all ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}
            >
              <Sparkles size={22} />
              <span className="text-[9px] font-black uppercase tracking-widest">Layout</span>
            </button>

            <button
              onClick={handleFitView}
              className={`flex flex-col items-center gap-1 flex-1 py-2 rounded-xl transition-all ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}
            >
              <LayoutDashboard size={22} />
              <span className="text-[9px] font-black uppercase tracking-widest">Fit</span>
            </button>

            <button
              onClick={() => setMobilePanelOpen(selectedNode ? (mobilePanelOpen === 'properties' ? null : 'properties') : null)}
              disabled={!selectedNode}
              className={`flex flex-col items-center gap-1 flex-1 py-2 rounded-xl transition-all ${
                mobilePanelOpen === 'properties'
                  ? 'text-indigo-400 bg-indigo-500/10'
                  : selectedNode
                    ? (isDarkMode ? 'text-slate-300' : 'text-slate-600')
                    : 'text-slate-600 opacity-25'
              }`}
            >
              <SlidersHorizontal size={22} />
              <span className="text-[9px] font-black uppercase tracking-widest">Properties</span>
            </button>
          </div>
        )}

        {/* Mobile Library Drawer (slides up from bottom) */}
        {mobilePanelOpen === 'library' && (
          <div
            className="lg:hidden fixed inset-0 z-[90] flex flex-col justify-end"
            onClick={() => setMobilePanelOpen(null)}
          >
            <div
              className={`w-full rounded-t-3xl border-t max-h-[78vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-300 ${isDarkMode ? 'bg-[#0a0f1e] border-slate-700' : 'bg-white border-slate-200'}`}
              onClick={e => e.stopPropagation()}
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-0.5">
                <div className={`w-12 h-1.5 rounded-full ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`} />
              </div>
              {/* Header */}
              <div className={`flex items-center justify-between px-5 py-3 border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-indigo-500/10 rounded-lg">
                    <Layers size={15} className="text-indigo-400" />
                  </div>
                  <span className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    Node Library
                  </span>
                </div>
                <button
                  onClick={() => setMobilePanelOpen(null)}
                  className={`p-2 rounded-xl ${isDarkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500'}`}
                >
                  <X size={18} />
                </button>
              </div>
              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                <NodePalette
                  isDarkMode={isDarkMode}
                  onAddNodeCenter={(type, label, icon, color) => handleAddNode(type, label, icon, color)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Mobile Properties Drawer */}
        {mobilePanelOpen === 'properties' && selectedNode && (
          <div
            className="lg:hidden fixed inset-0 z-[90] flex flex-col justify-end"
            onClick={() => setMobilePanelOpen(null)}
          >
            <div
              className={`w-full rounded-t-3xl border-t max-h-[85vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-300 ${isDarkMode ? 'bg-[#0a0f1e] border-slate-700' : 'bg-white border-slate-200'}`}
              onClick={e => e.stopPropagation()}
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-0.5">
                <div className={`w-12 h-1.5 rounded-full ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`} />
              </div>
              {/* Header */}
              <div className={`flex items-center justify-between px-5 py-3 border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-indigo-500/10 rounded-lg">
                    <SlidersHorizontal size={15} className="text-indigo-400" />
                  </div>
                  <span className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    Node Properties
                  </span>
                </div>
                <button
                  onClick={() => setMobilePanelOpen(null)}
                  className={`p-2 rounded-xl ${isDarkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500'}`}
                >
                  <X size={18} />
                </button>
              </div>
              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                <NodeInspector isOwner={isOwner} isDarkMode={isDarkMode} />
              </div>
              {/* Footer */}
              <div className={`p-4 border-t ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                <button
                  onClick={() => setMobilePanelOpen(null)}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm rounded-2xl shadow-lg transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ─ External Resource Preview Modal ─ */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-[200] flex items-end md:items-center justify-center bg-black/70 backdrop-blur-sm p-0 md:p-8"
          onClick={() => setPreviewUrl(null)}
        >
          <div
            className={`w-full md:max-w-5xl h-[90vh] md:h-[80vh] flex flex-col md:rounded-2xl shadow-2xl overflow-hidden border ${isDarkMode ? 'bg-[#0a0f1e] border-slate-800' : 'bg-white border-slate-200'}`}
            onClick={e => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Resource Preview</span>
                <span className="text-sm truncate text-slate-300">{previewUrl}</span>
              </div>
              <button onClick={() => setPreviewUrl(null)} className="ml-4 p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 bg-slate-900">
              <iframe src={previewUrl} className="w-full h-full border-none" title="Resource Preview" />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default function BasicEditor({ isDarkMode, isOwner, mode, setMode }) {
  return <BasicEditorContent isDarkMode={isDarkMode} isOwner={isOwner} mode={mode} setMode={setMode} />;
}
