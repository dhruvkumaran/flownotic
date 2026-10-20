// viewBox coordinate system: 700 × 410
// Node size: NW=155 × NH=58
// Root center: x=272 (272 + 155/2 = 349.5 ≈ 350)

export const domainTrees = [
  {
    label: 'Software Engineering', emoji: '💻',
    nodes: [
      { id:'1', x:272, y:20,  label:'CS Fundamentals',   status:'completed'   },
      { id:'2', x:60,  y:175, label:'Data Structures',   status:'in-progress' },
      { id:'3', x:485, y:175, label:'Algorithms',        status:'locked'      },
      { id:'4', x:60,  y:330, label:'System Design',     status:'locked'      },
      { id:'5', x:485, y:330, label:'Database Admin',    status:'locked'      },
    ],
    edges:[
      {id:'e12',source:'1',target:'2'},{id:'e13',source:'1',target:'3'},
      {id:'e24',source:'2',target:'4'},{id:'e35',source:'3',target:'5'},
    ],
  },
  {
    label:'JEE / Engineering Entrance', emoji:'📐',
    nodes:[
      { id:'1', x:272, y:20,  label:'Class 11 Basics',   status:'completed'   },
      { id:'2', x:30,  y:170, label:'Mathematics',       status:'in-progress' },
      { id:'3', x:272, y:170, label:'Chemistry',         status:'locked'      },
      { id:'4', x:515, y:170, label:'Physics',           status:'in-progress' },
      { id:'5', x:30,  y:330, label:'Calculus & Algebra',status:'locked'      },
      { id:'6', x:515, y:330, label:'Thermodynamics',    status:'locked'      },
    ],
    edges:[
      {id:'e12',source:'1',target:'2'},{id:'e13',source:'1',target:'3'},
      {id:'e14',source:'1',target:'4'},{id:'e25',source:'2',target:'5'},
      {id:'e46',source:'4',target:'6'},
    ],
  },
  {
    label:'UPSC Civil Services', emoji:'🏛️',
    nodes:[
      { id:'1', x:272, y:20,  label:'Prelims Foundation', status:'completed'   },
      { id:'2', x:60,  y:175, label:'History & Polity',   status:'in-progress' },
      { id:'3', x:485, y:175, label:'Geography & Env',    status:'locked'      },
      { id:'4', x:60,  y:330, label:'Mains GS Papers',    status:'locked'      },
      { id:'5', x:485, y:330, label:'Optional Subject',   status:'locked'      },
    ],
    edges:[
      {id:'e12',source:'1',target:'2'},{id:'e13',source:'1',target:'3'},
      {id:'e24',source:'2',target:'4'},{id:'e35',source:'3',target:'5'},
    ],
  },
  {
    label:'Data Science & AI', emoji:'🤖',
    nodes:[
      { id:'1', x:272, y:20,  label:'Python Basics',     status:'completed'   },
      { id:'2', x:60,  y:175, label:'Statistics & Math', status:'in-progress' },
      { id:'3', x:485, y:175, label:'ML Fundamentals',   status:'locked'      },
      { id:'4', x:60,  y:330, label:'Deep Learning',     status:'locked'      },
      { id:'5', x:485, y:330, label:'MLOps & Deploy',    status:'locked'      },
    ],
    edges:[
      {id:'e12',source:'1',target:'2'},{id:'e13',source:'1',target:'3'},
      {id:'e24',source:'2',target:'4'},{id:'e35',source:'3',target:'5'},
    ],
  },
  {
    label:'Finance & CA', emoji:'📊',
    nodes:[
      { id:'1', x:272, y:20,  label:'Commerce Basics',   status:'completed'   },
      { id:'2', x:60,  y:175, label:'Accounting (CA)',   status:'in-progress' },
      { id:'3', x:485, y:175, label:'Taxation & Law',    status:'locked'      },
      { id:'4', x:60,  y:330, label:'Audit & Assurance', status:'locked'      },
      { id:'5', x:485, y:330, label:'Financial Mgmt.',   status:'locked'      },
    ],
    edges:[
      {id:'e12',source:'1',target:'2'},{id:'e13',source:'1',target:'3'},
      {id:'e24',source:'2',target:'4'},{id:'e35',source:'3',target:'5'},
    ],
  },
  {
    label:'NEET / Medical', emoji:'🏥',
    nodes:[
      { id:'1', x:272, y:20,  label:'Biology Basics',    status:'completed'   },
      { id:'2', x:60,  y:175, label:'Zoology',           status:'in-progress' },
      { id:'3', x:485, y:175, label:'Botany',            status:'locked'      },
      { id:'4', x:60,  y:330, label:'Physiology',        status:'locked'      },
      { id:'5', x:485, y:330, label:'Biochemistry',      status:'locked'      },
    ],
    edges:[
      {id:'e12',source:'1',target:'2'},{id:'e13',source:'1',target:'3'},
      {id:'e24',source:'2',target:'4'},{id:'e35',source:'3',target:'5'},
    ],
  },
  {
    label:'Design & UX', emoji:'🎨',
    nodes:[
      { id:'1', x:272, y:20,  label:'Design Thinking',    status:'completed'   },
      { id:'2', x:60,  y:175, label:'UI Fundamentals',    status:'in-progress' },
      { id:'3', x:485, y:175, label:'UX Research',        status:'locked'      },
      { id:'4', x:60,  y:330, label:'Figma & Prototyping',status:'locked'      },
      { id:'5', x:485, y:330, label:'Design Systems',     status:'locked'      },
    ],
    edges:[
      {id:'e12',source:'1',target:'2'},{id:'e13',source:'1',target:'3'},
      {id:'e24',source:'2',target:'4'},{id:'e35',source:'3',target:'5'},
    ],
  },
  {
    label:'MBA / Business', emoji:'📈',
    nodes:[
      { id:'1', x:272, y:20,  label:'Business Basics',      status:'completed'  },
      { id:'2', x:60,  y:175, label:'Marketing & Sales',    status:'in-progress'},
      { id:'3', x:485, y:175, label:'Operations Mgmt',      status:'locked'     },
      { id:'4', x:60,  y:330, label:'Strategy & Leadership',status:'locked'     },
      { id:'5', x:485, y:330, label:'Finance & Analytics',  status:'locked'     },
    ],
    edges:[
      {id:'e12',source:'1',target:'2'},{id:'e13',source:'1',target:'3'},
      {id:'e24',source:'2',target:'4'},{id:'e35',source:'3',target:'5'},
    ],
  },
  {
    label:'Law (CLAT / LLB)', emoji:'⚖️',
    nodes:[
      { id:'1', x:272, y:20,  label:'Legal Fundamentals',status:'completed'  },
      { id:'2', x:60,  y:175, label:'Constitutional Law', status:'in-progress'},
      { id:'3', x:485, y:175, label:'Criminal Law',       status:'locked'    },
      { id:'4', x:60,  y:330, label:'Contract & Civil',   status:'locked'    },
      { id:'5', x:485, y:330, label:'Legal Practice',     status:'locked'    },
    ],
    edges:[
      {id:'e12',source:'1',target:'2'},{id:'e13',source:'1',target:'3'},
      {id:'e24',source:'2',target:'4'},{id:'e35',source:'3',target:'5'},
    ],
  },
  {
    label:'Teaching & Education', emoji:'🎓',
    nodes:[
      { id:'1', x:272, y:20,  label:'Pedagogy Basics',   status:'completed'   },
      { id:'2', x:60,  y:175, label:'Subject Mastery',   status:'in-progress' },
      { id:'3', x:485, y:175, label:'Classroom Mgmt',    status:'locked'      },
      { id:'4', x:60,  y:330, label:'Assessment Design',  status:'locked'     },
      { id:'5', x:485, y:330, label:'EdTech & Digital',   status:'locked'     },
    ],
    edges:[
      {id:'e12',source:'1',target:'2'},{id:'e13',source:'1',target:'3'},
      {id:'e24',source:'2',target:'4'},{id:'e35',source:'3',target:'5'},
    ],
  },
];

export const initialNodes = domainTrees[0].nodes;
export const initialEdges = domainTrees[0].edges;
