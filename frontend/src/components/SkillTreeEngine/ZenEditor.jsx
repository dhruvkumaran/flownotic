import React, { useState, useRef, useCallback, useEffect } from 'react';
import ReactFlow, { Background, Controls, ReactFlowProvider, applyNodeChanges, applyEdgeChanges, addEdge as addReactFlowEdge } from 'reactflow';
import 'reactflow/dist/style.css';
import ZenSidebarNav from './ZenSidebarNav';
import ZenExpandedLibraryDrawer from './ZenExpandedLibraryDrawer';
import ZenNode from './ZenNode';
import CustomNode from './CustomNode';
import useSkillTreeStore from '../../store/useSkillTreeStore';

const nodeTypes = {
  ZenNode: ZenNode,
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

const getId = () => `node_${Math.random().toString(36).substr(2, 9)}`;

const ZenEditorContent = ({ isDarkMode, mapData, ...props }) => {
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [activeTab, setActiveTab] = useState(null);

  const {
    nodes,
    edges,
    setNodes,
    setEdges,
    onNodesChange,
    onEdgesChange,
    addNode,
    updateNode,
    deleteNode,
    deleteEdge,
    updateEdge,
    dragMode,
    takeSnapshot
  } = useSkillTreeStore();

  useEffect(() => {
    if (mapData) {
      const { nodes: apiNodes = [], edges: apiEdges = [] } = mapData;
      setNodes(apiNodes.map(n => ({
        id: n.id,
        type: n.type || 'Concept',
        position: { x: n.position_x || 0, y: n.position_y || 0 },
        data: {
          heading: n.heading || n.label || 'Node',
          subHeading: n.subHeading || n.description || '',
          icon: n.icon || '',
          customLog: n.customLog || n.progress_notes || '',
          resource_links: n.resource_links || [],
          type: n.type || 'Concept',
          status: n.status || 'not-started',
          isDarkMode: isDarkMode,
          isOwner: true,
          shape: (n.type === 'StickyNote' || n.shape === 'StickyNote') ? 'StickyNote' : (n.shape || 'Rectangle'),
          color: n.color || null,
          maxConnections: n.max_connections || 1,
          editorMode: 'zen',
          category: ['Diamond', 'Hexagon', 'Pill', 'Cylinder', 'Parallelogram', 'Circle', 'Triangle', 'Cloud', 'Document', 'Database'].includes(n.shape) ? 'element' : (n.shape === 'StickyNote' ? 'stickyNote' : 'node')
        }
      })));

      setEdges(apiEdges.map(e => {
        let meta = null;
        let cleanId = e.id;
        if (e.id.includes('|||')) {
          const parts = e.id.split('|||');
          cleanId = parts[0];
          try { meta = JSON.parse(parts.slice(1).join('|||')); } catch(err) {}
        }
        return {
          id: cleanId,
          source: e.source,
          target: e.target,
          animated: meta ? (meta.animated !== undefined ? meta.animated : true) : true,
          type: meta?.type || 'smoothstep',
          style: meta?.style || { stroke: '#6366f1', strokeWidth: 2 },
          markerEnd: meta ? meta.markerEnd : {
            type: 'arrowclosed',
            width: 20,
            height: 20,
            color: '#6366f1',
          },
        };
      }));
    }
  }, [mapData, isDarkMode, setNodes, setEdges]);

  const selectedNode = nodes.find(n => n.selected);
  const selectedEdge = edges.find(e => e.selected);

  const updateNodeData = useCallback((nodeId, newData) => {
    updateNode(nodeId, newData);
  }, [updateNode]);

  const updateEdgeStyle = useCallback((edgeId, properties) => {
    const { animated, markerEnd, type, ...styleProps } = properties;
    const updates = {};
    if (Object.keys(styleProps).length > 0) updates.style = styleProps;
    if (animated !== undefined) updates.animated = animated;
    if (markerEnd !== undefined) updates.markerEnd = markerEnd;
    if (type !== undefined) updates.type = type;
    updateEdge(edgeId, updates);
  }, [updateEdge]);

  const addEdge = useCallback((newEdge) => {
    setEdges([...edges, newEdge]);
  }, [edges, setEdges]);

  const onConnect = useCallback(
    (connection) => {
      takeSnapshot();
      setEdges(addReactFlowEdge({
        ...connection,
        animated: true,
        type: 'smoothstep',
        style: { stroke: '#6366f1', strokeWidth: 2 },
        markerEnd: {
          type: 'arrowclosed',
          width: 20,
          height: 20,
          color: '#6366f1',
        }
      }, edges));
    },
    [edges, setEdges, takeSnapshot]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const typeData = event.dataTransfer.getData('application/reactflow');
      if (!typeData || !reactFlowInstance) return;

      let parsedData = {};
      try {
        parsedData = JSON.parse(typeData);
      } catch {
        parsedData = { label: typeData };
      }

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: getId(),
        type: 'ZenNode',   // always ZenNode — category inside data drives the branch
        position,
        data: {
          heading:        parsedData.heading || parsedData.label || parsedData.shape || 'Node',
          icon:           parsedData.icon    || 'Box',
          shape:          parsedData.shape   || 'Rectangle',
          category:       parsedData.category || 'node',   // ← passed to ZenNode
          status:         'draft',
          isDarkMode,
          isOwner:        true,
          editorMode:     'zen',
        },
      };


      addNode(newNode);
    },
    [reactFlowInstance, isDarkMode, addNode]
  );

  return (
    <div className={`w-full h-full flex overflow-hidden ${isDarkMode ? 'bg-[#020617]' : 'bg-[#FAFBFF]'}`}>
      <ZenSidebarNav activeTab={activeTab} setActiveTab={setActiveTab} isDarkMode={isDarkMode} />
      <ZenExpandedLibraryDrawer 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isDarkMode={isDarkMode}
        onClearCanvas={props.onClearCanvas}
        onAutoLayout={props.onAutoLayout}
        onToggleGrid={props.onToggleGrid}
        onFitView={props.onFitView}
        onExportPNG={props.onExportPNG}
        onExportSVG={props.onExportSVG}
        selectedNode={selectedNode}
        selectedEdge={selectedEdge}
        updateNodeData={updateNodeData}
        updateEdgeStyle={updateEdgeStyle}
        deleteNode={deleteNode}
        deleteEdge={deleteEdge}
        addNode={addNode}
        addEdge={addEdge}
        nodes={nodes}
        edges={edges}
      />
      
      {/* Inline style is intentional: React Flow requires a concrete pixel size.
          flex-grow + h-full are percentage-based and silently collapse to 0px
          if any ancestor in the chain lacks an explicit height. The inline style
          guarantees measurement regardless of Tailwind resolution. */}
      <div
        className="flex-grow h-full relative"
        style={{ width: '100%', height: '100%' }}
        ref={reactFlowWrapper}
      >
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
          // ── Cut mode: clicking a node or edge deletes it immediately,
          //    identical to BasicEditor's onNodeClick / onEdgeClick behaviour.
          onNodeClick={(_, node) => {
            if (dragMode === 'cut') {
              takeSnapshot();
              deleteNode(node.id);
            }
          }}
          onEdgeClick={(_, edge) => {
            if (dragMode === 'cut') {
              takeSnapshot();
              deleteEdge(edge.id);
            }
          }}
          fitView
          defaultEdgeOptions={{ 
            type: 'smoothstep', 
            style: { stroke: '#6366f1', strokeWidth: 2 },
            markerEnd: {
              type: 'arrowclosed',
              width: 20,
              height: 20,
              color: '#6366f1',
            }
          }}
        >
          <Background color={isDarkMode ? "#1e293b" : "#cbd5e1"} variant="dots" gap={20} size={1} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
};

const ZenEditor = (props) => (
  <ReactFlowProvider>
    <ZenEditorContent {...props} />
  </ReactFlowProvider>
);

export default ZenEditor;
