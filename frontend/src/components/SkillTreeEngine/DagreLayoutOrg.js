/**
 * Org Chart Dagre Layout Engine
 * ===============================
 * Layout: Top-to-Bottom (TB) — strict hierarchy (CEO → VP → Manager).
 * Edges:  Step edges for clean, right-angle corporate connectors.
 * Nodes:  Rounded rectangles / cards with role & department.
 */
import dagre from 'dagre';

export const ORGCHART_EDGE_TYPE = 'step';
export const ORGCHART_NODE_SHAPE = 'RoundedRect';

export const ORGCHART_DAGRE_CONFIG = {
  rankdir: 'TB',
  nodesep: 40,
  ranksep: 100,
  marginx: 40,
  marginy: 40,
  acyclicer: 'greedy',
  ranker: 'longest-path',    // Enforces strict level hierarchy
};

export const getOrgChartLayout = (nodes, edges) => {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph(ORGCHART_DAGRE_CONFIG);

  const nodeW = 200;
  const nodeH = 90;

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

/** Default starter nodes for a blank Org Chart canvas */
export const ORGCHART_STARTER_NODES = [
  {
    id: 'ceo',
    type: 'Executive',
    position: { x: 0, y: 0 },
    data: { heading: 'Chief Executive', subHeading: 'CEO', icon: 'Crown', shape: 'RoundedRect', status: 'not-started' }
  },
  {
    id: 'vp1',
    type: 'VP',
    position: { x: -150, y: 140 },
    data: { heading: 'VP Engineering', subHeading: 'VP', icon: 'Code2', shape: 'RoundedRect', status: 'not-started' }
  },
  {
    id: 'vp2',
    type: 'VP',
    position: { x: 150, y: 140 },
    data: { heading: 'VP Product', subHeading: 'VP', icon: 'Package', shape: 'RoundedRect', status: 'not-started' }
  },
  {
    id: 'mgr1',
    type: 'Manager',
    position: { x: -150, y: 280 },
    data: { heading: 'Team Lead', subHeading: 'Engineering', icon: 'Users', shape: 'RoundedRect', status: 'not-started' }
  },
];

export const ORGCHART_STARTER_EDGES = [
  { id: 'e-ceo-vp1', source: 'ceo', target: 'vp1', type: 'step', animated: false, style: { stroke: '#f59e0b', strokeWidth: 2 } },
  { id: 'e-ceo-vp2', source: 'ceo', target: 'vp2', type: 'step', animated: false, style: { stroke: '#f59e0b', strokeWidth: 2 } },
  { id: 'e-vp1-mgr1', source: 'vp1', target: 'mgr1', type: 'step', animated: false, style: { stroke: '#f59e0b', strokeWidth: 2 } },
];

/** Node palette categories exclusive to Org Chart engine */
export const orgChartNodeCategories = [
  {
    group: 'Leadership',
    items: [
      { type: 'Executive',  label: 'Executive (C-Suite)', icon: 'Crown'      },
      { type: 'VP',         label: 'Vice President',      icon: 'Briefcase'  },
      { type: 'Director',   label: 'Director',            icon: 'Star'       },
      { type: 'Manager',    label: 'Manager',             icon: 'Users'      },
      { type: 'TeamLead',   label: 'Team Lead',           icon: 'UserCheck'  },
    ]
  },
  {
    group: 'Roles',
    items: [
      { type: 'Employee',   label: 'Employee',            icon: 'User'       },
      { type: 'Contractor', label: 'Contractor',          icon: 'FileText'   },
      { type: 'Advisor',    label: 'Advisor / Consultant',icon: 'Lightbulb'  },
      { type: 'Intern',     label: 'Intern',              icon: 'GraduationCap' },
      { type: 'Freelancer', label: 'Freelancer',          icon: 'Globe'      },
    ]
  },
  {
    group: 'Departments',
    items: [
      { type: 'Department', label: 'Department',          icon: 'Building2'  },
      { type: 'Division',   label: 'Division',            icon: 'Layers'     },
      { type: 'Team',       label: 'Team / Squad',        icon: 'Users2'     },
      { type: 'Unit',       label: 'Business Unit',       icon: 'LayoutGrid' },
      { type: 'Committee',  label: 'Committee',           icon: 'ClipboardList' },
      { type: 'Board',      label: 'Board',               icon: 'Crown'      },
    ]
  },
  {
    group: 'External',
    items: [
      { type: 'Client',     label: 'Client',              icon: 'UserCircle' },
      { type: 'Partner',    label: 'Partner',             icon: 'Handshake'  },
      { type: 'Vendor',     label: 'Vendor',              icon: 'Package'    },
      { type: 'Regulator',  label: 'Regulator',           icon: 'Scale'      },
    ]
  }
];
