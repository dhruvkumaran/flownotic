/**
 * Business Flow Dagre Layout Engine
 * ===================================
 * Layout: Top-to-Bottom (TB) — linear process flow (BPMN-style).
 * Edges:  Smoothstep for clean connector routing.
 * Nodes:  Rectangles, Diamonds (Decision), and Terminals.
 */
import dagre from 'dagre';

export const BUSINESSFLOW_EDGE_TYPE = 'smoothstep';
export const BUSINESSFLOW_NODE_SHAPE = 'Rectangle';

export const BUSINESSFLOW_DAGRE_CONFIG = {
  rankdir: 'TB',
  nodesep: 80,
  ranksep: 120,
  marginx: 50,
  marginy: 50,
  acyclicer: 'greedy',
  ranker: 'tight-tree',
};

export const getBusinessFlowLayout = (nodes, edges) => {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph(BUSINESSFLOW_DAGRE_CONFIG);

  const nodeW = 220;
  const nodeH = 80;

  nodes.forEach(n => g.setNode(n.id, { width: nodeW, height: nodeH }));
  edges.forEach(e => g.setEdge(e.source, e.target));

  dagre.layout(g);

  return {
    nodes: nodes.map(n => {
      const pos = g.node(n.id);
      return { ...n, position: { x: pos.x - nodeW / 2, y: pos.y - nodeH / 2 } };
    }),
    edges,
  };
};

/** Default starter nodes for a blank Business Flow canvas */
export const BUSINESSFLOW_STARTER_NODES = [
  {
    id: 'start',
    type: 'Start',
    position: { x: 0, y: 0 },
    data: { heading: 'Start', icon: 'PlayCircle', shape: 'Circle', status: 'not-started' }
  },
  {
    id: 'process1',
    type: 'Process',
    position: { x: 0, y: 140 },
    data: { heading: 'Process Step', icon: 'Settings', shape: 'Rectangle', status: 'not-started' }
  },
  {
    id: 'decision1',
    type: 'Decision',
    position: { x: 0, y: 280 },
    data: { heading: 'Decision?', icon: 'HelpCircle', shape: 'Diamond', status: 'not-started' }
  },
  {
    id: 'end',
    type: 'End',
    position: { x: 0, y: 420 },
    data: { heading: 'End', icon: 'StopCircle', shape: 'Circle', status: 'not-started' }
  },
];

export const BUSINESSFLOW_STARTER_EDGES = [
  { id: 'e-s-p1', source: 'start', target: 'process1', type: 'smoothstep', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
  { id: 'e-p1-d1', source: 'process1', target: 'decision1', type: 'smoothstep', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
  { id: 'e-d1-end', source: 'decision1', target: 'end', type: 'smoothstep', label: 'Yes', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
];

/** Node palette categories exclusive to Business Flow engine */
export const businessFlowNodeCategories = [
  {
    group: 'Flow Events',
    items: [
      { type: 'Start',      label: 'Start Event',      icon: 'PlayCircle'   },
      { type: 'End',        label: 'End Event',         icon: 'StopCircle'   },
      { type: 'Trigger',    label: 'Trigger',           icon: 'Bell'         },
      { type: 'Interrupt',  label: 'Interrupt',         icon: 'AlertOctagon' },
      { type: 'Timer',      label: 'Timer Event',       icon: 'Timer'        },
      { type: 'Signal',     label: 'Signal',            icon: 'Radio'        },
    ]
  },
  {
    group: 'Process Steps',
    items: [
      { type: 'Process',    label: 'Process Step',      icon: 'Settings'     },
      { type: 'Subprocess', label: 'Sub-Process',       icon: 'Layers'       },
      { type: 'Task',       label: 'Manual Task',       icon: 'Hand'         },
      { type: 'AutoTask',   label: 'Automated Task',    icon: 'Zap'          },
      { type: 'Script',     label: 'Script Task',       icon: 'Code'         },
      { type: 'Service',    label: 'Service Call',      icon: 'Webhook'      },
      { type: 'APICall',    label: 'API Integration',   icon: 'Link'         },
      { type: 'DataStore',  label: 'Data Store',        icon: 'Database'     },
    ]
  },
  {
    group: 'Gateways & Logic',
    items: [
      { type: 'Decision',   label: 'Decision Gateway',  icon: 'HelpCircle'   },
      { type: 'Parallel',   label: 'Parallel Fork',     icon: 'GitFork'      },
      { type: 'Join',       label: 'Join / Merge',      icon: 'Merge'        },
      { type: 'Exclusive',  label: 'Exclusive OR',      icon: 'X'            },
      { type: 'Condition',  label: 'Condition Check',   icon: 'Filter'       },
      { type: 'Loop',       label: 'Loop / Retry',      icon: 'RefreshCw'    },
    ]
  },
  {
    group: 'Artifacts',
    items: [
      { type: 'Annotation', label: 'Annotation',        icon: 'MessageSquare' },
      { type: 'Document',   label: 'Document',          icon: 'FileText'      },
      { type: 'DataObject', label: 'Data Object',       icon: 'Package'       },
      { type: 'Pool',       label: 'Pool / Lane',       icon: 'LayoutList'    },
    ]
  }
];
