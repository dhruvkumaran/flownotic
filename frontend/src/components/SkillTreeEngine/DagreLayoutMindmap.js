/**
 * MindMap Dagre Layout Engine
 * ============================
 * Layout: Left-to-Right (LR) — radial expansion from a central idea.
 * Edges:  Bezier curves for organic, free-flowing appearance.
 * Nodes:  Ellipse / oval shapes encouraged.
 */
import dagre from 'dagre';

export const MINDMAP_EDGE_TYPE = 'bezier';
export const MINDMAP_NODE_SHAPE = 'Ellipse';

export const MINDMAP_DAGRE_CONFIG = {
  rankdir: 'LR',
  nodesep: 60,
  ranksep: 160,
  marginx: 60,
  marginy: 60,
  acyclicer: 'greedy',
  ranker: 'network-simplex',
};

export const getMindMapLayout = (nodes, edges) => {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph(MINDMAP_DAGRE_CONFIG);

  const nodeW = 180;
  const nodeH = 60;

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

/** Default starter nodes for a blank MindMap canvas */
export const MINDMAP_STARTER_NODES = [
  {
    id: 'root',
    type: 'Topic',
    position: { x: 0, y: 0 },
    data: { heading: 'Central Idea', icon: 'Brain', shape: 'Ellipse', status: 'not-started' }
  },
  {
    id: 'branch1',
    type: 'SubTopic',
    position: { x: 200, y: -80 },
    data: { heading: 'Branch 1', icon: 'GitBranch', shape: 'Ellipse', status: 'not-started' }
  },
  {
    id: 'branch2',
    type: 'SubTopic',
    position: { x: 200, y: 80 },
    data: { heading: 'Branch 2', icon: 'GitBranch', shape: 'Ellipse', status: 'not-started' }
  },
];

export const MINDMAP_STARTER_EDGES = [
  { id: 'e-root-b1', source: 'root', target: 'branch1', type: 'bezier', animated: false, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: 'e-root-b2', source: 'root', target: 'branch2', type: 'bezier', animated: false, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
];

/** Node palette categories exclusive to Mind Map engine */
export const mindmapNodeCategories = [
  {
    group: 'Core Concepts',
    items: [
      { type: 'Topic',      label: 'Central Topic',   icon: 'Brain'       },
      { type: 'SubTopic',   label: 'Sub-Topic',        icon: 'GitBranch'   },
      { type: 'Idea',       label: 'Idea / Concept',   icon: 'Lightbulb'   },
      { type: 'Note',       label: 'Sticky Note',      icon: 'StickyNote'  },
      { type: 'Question',   label: 'Open Question',    icon: 'HelpCircle'  },
      { type: 'Resource',   label: 'Reference/Link',   icon: 'Link'        },
      { type: 'Example',    label: 'Example / Case',   icon: 'BookOpen'    },
      { type: 'Summary',    label: 'Summary',          icon: 'FileText'    },
    ]
  },
  {
    group: 'Thinking Tools',
    items: [
      { type: 'Pro',        label: 'Pro / Strength',   icon: 'ThumbsUp'    },
      { type: 'Con',        label: 'Con / Weakness',   icon: 'ThumbsDown'  },
      { type: 'Action',     label: 'Action Point',     icon: 'Zap'         },
      { type: 'Risk',       label: 'Risk / Threat',    icon: 'AlertTriangle' },
      { type: 'Insight',    label: 'Key Insight',      icon: 'Eye'         },
      { type: 'Goal',       label: 'Goal',             icon: 'Target'      },
      { type: 'Blocker',    label: 'Blocker',          icon: 'StopCircle'  },
      { type: 'Assumption', label: 'Assumption',       icon: 'HelpCircle'  },
    ]
  }
];
