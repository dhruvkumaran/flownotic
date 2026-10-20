import { create } from 'zustand';
import { 
  addEdge, 
  applyNodeChanges, 
  applyEdgeChanges,
  MarkerType
} from 'reactflow';
import dagre from 'dagre';

const useSkillTreeStore = create((set, get) => ({
  nodes: [],
  edges: [],
  selectedNode: null,
  dragMode: 'select', // 'select' | 'pan' | 'cut'
  showGrid: true,
  past: [],
  future: [],
  autoSaveStatus: 'idle', // 'idle' | 'saving' | 'saved'
  lastEdited: null,
  previewUrl: null,

  treeInfo: {
    title: 'New Roadmap',
    description: '',
    isPublic: false,
    engineMode: 'skill-tree', 
    userId: null,
    id: null,
  },

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  setDragMode: (mode) => set({ dragMode: mode }),
  setShowGrid: (show) => set({ showGrid: show }),
  setAutoSaveStatus: (status) => set({ autoSaveStatus: status }),
  setLastEdited: (time) => set({ lastEdited: time || new Date() }),
  setPreviewUrl: (url) => set({ previewUrl: url }),
  
  // History Mgmt
  takeSnapshot: () => {
    const { nodes, edges, past } = get();
    const nodesClone = nodes.map(n => ({ ...n, data: { ...n.data }, position: { ...n.position } }));
    const edgesClone = edges.map(e => ({ ...e }));
    const newPast = [...past, { nodes: nodesClone, edges: edgesClone }];
    if (newPast.length > 50) newPast.shift();
    set({ past: newPast, future: [] });
  },

  undo: () => {
    const { past, future, nodes, edges } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const newPast = past.slice(0, -1);
    
    const nodesClone = nodes.map(n => ({ ...n, data: { ...n.data }, position: { ...n.position } }));
    const edgesClone = edges.map(e => ({ ...e }));
    
    set({
      nodes: previous.nodes,
      edges: previous.edges,
      past: newPast,
      future: [{ nodes: nodesClone, edges: edgesClone }, ...future]
    });
  },

  redo: () => {
    const { future, past, nodes, edges } = get();
    if (future.length === 0) return;
    const next = future[0];
    const newFuture = future.slice(1);
    
    const nodesClone = nodes.map(n => ({ ...n, data: { ...n.data }, position: { ...n.position } }));
    const edgesClone = edges.map(e => ({ ...e }));
    
    set({
      nodes: next.nodes,
      edges: next.edges,
      future: newFuture,
      past: [...past, { nodes: nodesClone, edges: edgesClone }]
    });
  },

  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },
  
  onEdgesChange: (changes) => {
    const isRemoval = changes.some(c => c.type === 'remove');
    if (isRemoval) get().takeSnapshot();
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },
  
  onConnect: (connection) => {
    if (get().wouldCreateCycle(connection.source, connection.target)) {
      alert("Cyclic dependency detected!");
      return;
    }
    get().takeSnapshot();
    set({
      edges: addEdge({ 
        ...connection, 
        animated: true,
        style: { stroke: '#6366f1', strokeWidth: 2 },
      }, get().edges),
    });
  },

  applyAutoLayout: () => {
    const { nodes, edges } = get();
    if (nodes.length === 0) return;

    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({ rankdir: 'TB', nodesep: 70, ranksep: 100 });

    nodes.forEach((node) => {
      dagreGraph.setNode(node.id, { width: 240, height: 100 });
    });

    edges.forEach((edge) => {
      dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    const newNodes = nodes.map((node) => {
      const nodeWithPosition = dagreGraph.node(node.id);
      return {
        ...node,
        position: {
          x: nodeWithPosition.x - 120,
          y: nodeWithPosition.y - 50,
        },
      };
    });

    set({ nodes: newNodes });
  },

  addNode: (node) => {
    get().takeSnapshot();
    set({
      nodes: [...get().nodes, node],
    });
  },

  updateNode: (id, data) => {
    set({
      nodes: get().nodes.map((node) => 
        node.id === id ? { ...node, data: { ...node.data, ...data } } : node
      ),
    });
  },

  deleteNode: (id) => {
    get().takeSnapshot();
    set({
      nodes: get().nodes.filter((node) => node.id !== id),
      edges: get().edges.filter((edge) => edge.source !== id && edge.target !== id),
      selectedNode: get().selectedNode?.id === id ? null : get().selectedNode
    });
  },

  deleteEdge: (id) => {
    get().takeSnapshot();
    set({
      edges: get().edges.filter((edge) => edge.id !== id),
    });
  },

  updateEdge: (id, data) => {
    set({
      edges: get().edges.map((edge) =>
        edge.id === id ? { ...edge, ...data, style: { ...edge.style, ...data.style } } : edge
      ),
    });
  },

  disconnectNode: (id) => {
    get().takeSnapshot();
    set({
      edges: get().edges.filter((edge) => edge.source !== id && edge.target !== id),
    });
  },

  setSelectedNode: (node) => set({ selectedNode: node }),
  setTreeInfo: (info) => set({ treeInfo: { ...get().treeInfo, ...info } }),

  wouldCreateCycle: (sourceId, targetId) => {
    const edges = get().edges;
    const visited = new Set();
    const stack = [targetId];
    while (stack.length > 0) {
      const curr = stack.pop();
      if (curr === sourceId) return true;
      if (visited.has(curr)) continue;
      visited.add(curr);
      edges.forEach(edge => {
        if (edge.source === curr) stack.push(edge.target);
      });
    }
    return false;
  }
}));

export default useSkillTreeStore;
