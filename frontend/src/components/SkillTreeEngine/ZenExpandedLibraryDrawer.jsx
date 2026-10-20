import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import { 
  Search, Book, GraduationCap, Database, Layout, Server, Code, Bug, Flag, ChevronRight, Terminal, Network,
  FileCheck, Cloud, Cpu, Webhook, Box, Hammer, Rocket, Clock, Circle, StickyNote, Type, SquareDashed, AppWindow,
  GitFork, Brain, User, Users, Diamond, Play, StopCircle, ArrowRight, MousePointer2, GitCommit, Share2,
  Square, Settings, Folder, Target, CheckSquare, Star, Heart, Smile, Zap, Flame, ChevronDown
} from 'lucide-react';
import useSkillTreeStore from '../../store/useSkillTreeStore';
import ZenNodeInspector from './ZenNodeInspector';

// Each shape preview uses a fixed 100x100 viewBox with stroke-only rendering
// so they look crisp in dark mode without a fill covering the background.
const ELEMENT_STROKE_PROPS = { fill: 'none', stroke: 'currentColor', strokeWidth: '5', strokeLinejoin: 'round' };

const elementsShapes = [
  {
    id: 'diamond', label: 'Diamond', type: 'Concept', shape: 'Diamond', category: 'element',
    previewSvg: <polygon points="50,4 96,50 50,96 4,50" {...ELEMENT_STROKE_PROPS} />
  },
  {
    id: 'hexagon', label: 'Hexagon', type: 'Concept', shape: 'Hexagon', category: 'element',
    previewSvg: <polygon points="25,4 75,4 98,50 75,96 25,96 2,50" {...ELEMENT_STROKE_PROPS} />
  },
  {
    id: 'pill', label: 'Pill', type: 'Concept', shape: 'Pill', category: 'element',
    previewSvg: <rect x="4" y="20" width="92" height="60" rx="30" ry="30" {...ELEMENT_STROKE_PROPS} />
  },
  {
    id: 'cylinder', label: 'Cylinder', type: 'Concept', shape: 'Cylinder', category: 'element',
    previewSvg: (
      <>
        <path d="M4,22 A46,14 0 0,0 96,22 L96,78 A46,14 0 0,1 4,78 Z" {...ELEMENT_STROKE_PROPS} />
        <ellipse cx="50" cy="22" rx="46" ry="14" {...ELEMENT_STROKE_PROPS} />
      </>
    )
  },
  {
    id: 'parallelogram', label: 'Parallelogram', type: 'Concept', shape: 'Parallelogram', category: 'element',
    previewSvg: <polygon points="22,4 96,4 78,96 4,96" {...ELEMENT_STROKE_PROPS} />
  },
  // ── New shapes ───────────────────────────────────────────────────────────────
  {
    id: 'circle', label: 'Circle', type: 'Concept', shape: 'Circle', category: 'element',
    previewSvg: <ellipse cx="50" cy="50" rx="46" ry="46" {...ELEMENT_STROKE_PROPS} />
  },
  {
    id: 'triangle', label: 'Triangle', type: 'Concept', shape: 'Triangle', category: 'element',
    previewSvg: <polygon points="50,4 96,96 4,96" {...ELEMENT_STROKE_PROPS} />
  },
  {
    id: 'cloud', label: 'Cloud', type: 'Concept', shape: 'Cloud', category: 'element',
    previewSvg: (
      <path
        d="M25,70 Q10,70 10,55 Q10,42 22,40 Q20,28 32,25 Q40,18 50,22 Q58,14 68,20 Q80,18 84,30 Q95,30 95,42 Q98,56 88,62 Q90,72 78,72 Z"
        {...ELEMENT_STROKE_PROPS}
      />
    )
  },
  {
    id: 'document', label: 'Document', type: 'Concept', shape: 'Document', category: 'element',
    previewSvg: (
      <path d="M4,4 L76,4 L96,24 L96,96 L4,96 Z M76,4 L76,24 L96,24" {...ELEMENT_STROKE_PROPS} />
    )
  },
  {
    id: 'db', label: 'Database', type: 'Concept', shape: 'Database', category: 'element',
    previewSvg: (
      <>
        <path d="M4,25 A46,14 0 0,0 96,25 L96,75 A46,14 0 0,1 4,75 Z" {...ELEMENT_STROKE_PROPS} />
        <ellipse cx="50" cy="25" rx="46" ry="14" {...ELEMENT_STROKE_PROPS} />
        <path d="M4,50 A46,14 0 0,0 96,50" fill="none" stroke="currentColor" strokeWidth="5" />
      </>
    )
  },
];

const EDGE_COLORS = [
  // Neutrals / Monochromes
  { value: '#64748b', label: 'Slate' },
  { value: '#6b7280', label: 'Gray' },
  { value: '#71717a', label: 'Zinc' },
  { value: '#737373', label: 'Neutral' },
  { value: '#1e293b', label: 'Dark Slate' },
  { value: '#ffffff', label: 'White' },
  // Warms
  { value: '#f43f5e', label: 'Rose' },
  { value: '#ef4444', label: 'Red' },
  { value: '#f97316', label: 'Orange' },
  { value: '#f59e0b', label: 'Amber' },
  { value: '#eab308', label: 'Yellow' },
  { value: '#84cc16', label: 'Lime' },
  // Cools (Greens/Cyans/Blues)
  { value: '#22c55e', label: 'Green' },
  { value: '#10b981', label: 'Emerald' },
  { value: '#14b8a6', label: 'Teal' },
  { value: '#06b6d4', label: 'Cyan' },
  { value: '#0ea5e9', label: 'Sky' },
  { value: '#3b82f6', label: 'Blue' },
  // Deep / Purples / Pinks
  { value: '#6366f1', label: 'Indigo' },
  { value: '#8b5cf6', label: 'Violet' },
  { value: '#a855f7', label: 'Purple' },
  { value: '#d946ef', label: 'Fuchsia' },
  { value: '#ec4899', label: 'Pink' },
  { value: '#4338ca', label: 'Deep Indigo' },
];

const nodesList = [
  { id: 'blank', label: 'Blank Node', type: 'Concept', icon: 'Square' },
  { id: 'custom', label: 'Custom Node', type: 'Concept', icon: 'Settings' },
  { id: 'project', label: 'Project', type: 'Concept', icon: 'Folder' },
  { id: 'goal', label: 'Goal', type: 'Concept', icon: 'Target' },
  { id: 'milestone', label: 'Milestone', type: 'Concept', icon: 'Flag' },
  { id: 'task', label: 'Task', type: 'Concept', icon: 'CheckSquare' },
];

const stickersList = [
  { id: 'annotation', label: 'Annotation', type: 'Annotation', icon: 'StickyNote' },
  { id: 'star', label: 'Star', type: 'Sticker', icon: 'Star' },
  { id: 'heart', label: 'Heart', type: 'Sticker', icon: 'Heart' },
  { id: 'smile', label: 'Smile', type: 'Sticker', icon: 'Smile' },
  { id: 'zap', label: 'Zap', type: 'Sticker', icon: 'Zap' },
  { id: 'flame', label: 'Flame', type: 'Sticker', icon: 'Flame' },
];

const infraList = [
  { id: 'database', label: 'Database', type: 'Infrastructure', icon: 'Database' },
  { id: 'server', label: 'Server', type: 'Infrastructure', icon: 'Server' },
  { id: 'api', label: 'API Gateway', type: 'Infrastructure', icon: 'Webhook' },
  { id: 'cloud', label: 'Cloud', type: 'Infrastructure', icon: 'Cloud' },
];

const boundaryList = [
  { id: 'group', label: 'Grouping Container', type: 'Group', icon: 'SquareDashed' },
];

const AccordionSection = ({ title, id, isOpen, onToggle, children, isDarkMode }) => (
  <div className={`border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-200'} last:border-b-0`}>
    <button 
      onClick={() => onToggle(id)}
      className={`w-full py-4 flex items-center justify-between transition-colors ${
        isDarkMode ? 'hover:text-indigo-400 text-slate-300' : 'hover:text-indigo-600 text-slate-700'
      }`}
    >
      <span className="text-xs font-bold uppercase tracking-wider">{title}</span>
      <LucideIcons.ChevronDown 
        size={16} 
        className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
      />
    </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <div className="pb-4">
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const ZenExpandedLibraryDrawer = ({ 
  activeTab, setActiveTab, isDarkMode, 
  onClearCanvas, onAutoLayout, onToggleGrid, onFitView, onExportPNG, onExportSVG,
  selectedNode, selectedEdge, updateNodeData, updateEdgeStyle,
  deleteNode, deleteEdge, addNode, addEdge, nodes, edges
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openAccordion, setOpenAccordion] = useState('nodes');

  const toggleAccordion = (section) => {
    setOpenAccordion(prev => prev === section ? null : section);
  };

  /**
   * onDragStart — encodes the full node descriptor into the drag transfer.
   *
   * The `category` field is the ONLY flag ZenNode uses to choose its branch:
   *   'element'  → Branch 1: pure SVG shape, no badges
   *   'group'    → will render as a boundary container (future)
   *   'node'     → Branch 3: complex card (default)
   *
   * `type` is kept as 'ZenNode' for everything so the single registered
   * nodeType handles all drops — category drives the visual, not the RF type.
   */
  const onDragStart = (event, item) => {
    const payload = {
      type:     'ZenNode',                          // always use ZenNode renderer
      heading:  item.label,
      shape:    item.shape  || 'Rectangle',
      icon:     item.icon   || null,
      category: item.category || 'node',            // ← branch selector
    };
    event.dataTransfer.setData('application/reactflow', JSON.stringify(payload));
    event.dataTransfer.effectAllowed = 'move';
  };

  if (!activeTab) return null;

  return (
    <motion.div 
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -100, opacity: 0 }}
      className={`w-80 h-full border-r backdrop-blur-2xl flex flex-col z-40 relative ${
        isDarkMode 
          ? 'bg-[#020617]/95 border-slate-800' 
          : 'bg-white/95 border-slate-200'
      }`}
    >
      <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
        <div>
          <h2 className={`text-lg font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            {activeTab === 'properties' ? 'Properties' : activeTab === 'elements' ? 'Library' : 'Settings'}
          </h2>
        </div>
        <button 
          onClick={() => setActiveTab(null)}
          className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'hover:bg-slate-800 text-slate-500' : 'hover:bg-slate-100 text-slate-400'}`}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        {activeTab === 'properties' && (
          <div className="h-full">
            <ZenNodeInspector 
              isOwner={true} 
              isDarkMode={isDarkMode} 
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
          </div>
        )}

        {activeTab === 'elements' && (
          <div className="flex flex-col">
            <AccordionSection title="Nodes" id="nodes" isOpen={openAccordion === 'nodes'} onToggle={toggleAccordion} isDarkMode={isDarkMode}>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {nodesList.map(item => {
                  const Icon = LucideIcons[item.icon];
                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, item)}
                      className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border cursor-grab active:cursor-grabbing transition-all ${
                        isDarkMode 
                          ? 'bg-[#0f172a] border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/80 text-slate-400 hover:text-indigo-400 shadow-sm' 
                          : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-slate-50 text-slate-500 hover:text-indigo-600 shadow-sm'
                      }`}
                    >
                      <Icon size={24} />
                      <span className="text-[10px] font-medium text-center">{item.label}</span>
                    </div>
                  )
                })}
              </div>
            </AccordionSection>

            <AccordionSection title="Elements" id="elements" isOpen={openAccordion === 'elements'} onToggle={toggleAccordion} isDarkMode={isDarkMode}>
              <div className="grid grid-cols-3 gap-3 mt-2">
                {elementsShapes.map(shape => (
                  <div
                    key={shape.id}
                    draggable
                    onDragStart={(e) => onDragStart(e, shape)}
                    title={shape.label}
                    className={`aspect-square flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl border cursor-grab active:cursor-grabbing transition-all ${
                      isDarkMode 
                        ? 'bg-[#0f172a] border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/80 text-slate-400 hover:text-indigo-400 shadow-sm' 
                        : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-slate-50 text-slate-500 hover:text-indigo-600 shadow-sm'
                    }`}
                  >
                    {/* Fixed 100×100 viewBox — previewSvg uses absolute coordinates */}
                    <svg viewBox="0 0 100 100" className="w-10 h-10 flex-shrink-0">
                      {shape.previewSvg}
                    </svg>
                    <span className="text-[9px] font-semibold uppercase tracking-wider leading-none">{shape.label}</span>
                  </div>
                ))}
              </div>
            </AccordionSection>

            <AccordionSection title="Edges" id="edges" isOpen={openAccordion === 'edges'} onToggle={toggleAccordion} isDarkMode={isDarkMode}>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-4 gap-2">
                  <button 
                    onClick={() => selectedEdge && updateEdgeStyle(selectedEdge.id, { type: 'smoothstep' })}
                    disabled={!selectedEdge}
                    className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${!selectedEdge ? 'opacity-50 cursor-not-allowed' : ''} ${
                      isDarkMode ? 'bg-slate-800/30 border-slate-700 hover:border-indigo-500/50 text-slate-300' : 'bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-700'
                    }`}
                  >
                    Default
                  </button>
                  <button 
                    onClick={() => selectedEdge && updateEdgeStyle(selectedEdge.id, { strokeDasharray: 'none', strokeLinecap: 'butt' })}
                    disabled={!selectedEdge}
                    className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${!selectedEdge ? 'opacity-50 cursor-not-allowed' : ''} ${
                      isDarkMode ? 'bg-slate-800/30 border-slate-700 hover:border-indigo-500/50 text-slate-300' : 'bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-700'
                    }`}
                  >
                    Solid
                  </button>
                  <button 
                    onClick={() => selectedEdge && updateEdgeStyle(selectedEdge.id, { strokeDasharray: '8 8', strokeLinecap: 'butt' })}
                    disabled={!selectedEdge}
                    className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${!selectedEdge ? 'opacity-50 cursor-not-allowed' : ''} ${
                      isDarkMode ? 'bg-slate-800/30 border-slate-700 hover:border-indigo-500/50 text-slate-300' : 'bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-700'
                    }`}
                  >
                    Dashed
                  </button>
                  <button 
                    onClick={() => selectedEdge && updateEdgeStyle(selectedEdge.id, { strokeDasharray: '2 4', strokeLinecap: 'round' })}
                    disabled={!selectedEdge}
                    className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${!selectedEdge ? 'opacity-50 cursor-not-allowed' : ''} ${
                      isDarkMode ? 'bg-slate-800/30 border-slate-700 hover:border-indigo-500/50 text-slate-300' : 'bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-700'
                    }`}
                  >
                    Dotted
                  </button>
                  <button 
                    onClick={() => selectedEdge && updateEdgeStyle(selectedEdge.id, { markerEnd: { type: 'arrowclosed', width: 20, height: 20, color: selectedEdge.style?.stroke || '#6366f1' } })}
                    disabled={!selectedEdge}
                    className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${!selectedEdge ? 'opacity-50 cursor-not-allowed' : ''} ${
                      isDarkMode ? 'bg-slate-800/30 border-slate-700 hover:border-indigo-500/50 text-slate-300' : 'bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-700'
                    }`}
                  >
                    Arrow
                  </button>
                  <button 
                    onClick={() => selectedEdge && updateEdgeStyle(selectedEdge.id, { type: 'default' })}
                    disabled={!selectedEdge}
                    className={`py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${!selectedEdge ? 'opacity-50 cursor-not-allowed' : ''} ${
                      isDarkMode ? 'bg-slate-800/30 border-slate-700 hover:border-indigo-500/50 text-slate-300' : 'bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-700'
                    }`}
                  >
                    Curve
                  </button>
                  <button 
                    onClick={() => selectedEdge && updateEdgeStyle(selectedEdge.id, { markerEnd: undefined })}
                    disabled={!selectedEdge}
                    className={`col-span-2 py-2 px-1 rounded-lg border text-[9px] font-bold transition-all ${!selectedEdge ? 'opacity-50 cursor-not-allowed' : ''} ${
                      isDarkMode ? 'bg-slate-800/30 border-slate-700 hover:border-indigo-500/50 text-slate-300' : 'bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-700'
                    }`}
                  >
                    Open Loop
                  </button>
                </div>
                
                <div>
                  <h4 className={`text-[10px] font-bold uppercase mb-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Edge Color</h4>
                  <div className="grid grid-cols-6 gap-2">
                    {EDGE_COLORS.map(c => (
                      <button
                        key={c.label}
                        onClick={() => selectedEdge && updateEdgeStyle(selectedEdge.id, { stroke: c.value, markerEnd: { ...selectedEdge.markerEnd, color: c.value } })}
                        disabled={!selectedEdge}
                        title={c.label}
                        className={`h-8 rounded-full border transition-transform hover:scale-110 ${!selectedEdge ? 'opacity-30 cursor-not-allowed hover:scale-100' : ''}`}
                        style={{ backgroundColor: c.value, borderColor: isDarkMode ? '#1e293b' : '#e2e8f0' }}
                      />
                    ))}
                  </div>
                </div>
                {!selectedEdge && (
                  <p className={`mt-2 text-[10px] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Select an edge on canvas to style.</p>
                )}
              </div>
            </AccordionSection>

            <AccordionSection title="Stickers & Emojis" id="stickers" isOpen={openAccordion === 'stickers'} onToggle={toggleAccordion} isDarkMode={isDarkMode}>
              <div className="grid grid-cols-3 gap-3 mt-2">
                {stickersList.map(item => {
                  const Icon = LucideIcons[item.icon];
                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, item)}
                      title={item.label}
                      className={`aspect-square flex items-center justify-center p-3 rounded-xl border cursor-grab active:cursor-grabbing transition-all ${
                        isDarkMode 
                          ? 'bg-[#0f172a] border-slate-800 hover:border-amber-500/50 hover:bg-slate-800/80 text-slate-400 hover:text-amber-400 shadow-sm' 
                          : 'bg-white border-slate-200 hover:border-amber-400 hover:bg-slate-50 text-slate-500 hover:text-amber-600 shadow-sm'
                      }`}
                    >
                      <Icon size={24} />
                    </div>
                  )
                })}
              </div>
            </AccordionSection>

            <AccordionSection title="Infrastructure Icons" id="infrastructure" isOpen={openAccordion === 'infrastructure'} onToggle={toggleAccordion} isDarkMode={isDarkMode}>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {infraList.map(item => {
                  const Icon = LucideIcons[item.icon];
                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, item)}
                      className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border cursor-grab active:cursor-grabbing transition-all ${
                        isDarkMode 
                          ? 'bg-[#0f172a] border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800/80 text-slate-400 hover:text-emerald-400 shadow-sm' 
                          : 'bg-white border-slate-200 hover:border-emerald-400 hover:bg-slate-50 text-slate-500 hover:text-emerald-600 shadow-sm'
                      }`}
                    >
                      <Icon size={24} />
                      <span className="text-[10px] font-medium text-center">{item.label}</span>
                    </div>
                  )
                })}
              </div>
            </AccordionSection>

            <AccordionSection title="Boundaries" id="boundaries" isOpen={openAccordion === 'boundaries'} onToggle={toggleAccordion} isDarkMode={isDarkMode}>
              <div className="grid grid-cols-1 gap-3 mt-2">
                {boundaryList.map(item => {
                  const Icon = LucideIcons[item.icon];
                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, item)}
                      className={`flex items-center gap-3 p-4 rounded-xl border border-dashed cursor-grab active:cursor-grabbing transition-all ${
                        isDarkMode 
                          ? 'bg-[#0f172a] border-slate-600 hover:border-purple-500/50 hover:bg-slate-800/80 text-slate-400 hover:text-purple-400 shadow-sm' 
                          : 'bg-white border-slate-400 hover:border-purple-400 hover:bg-slate-50 text-slate-500 hover:text-purple-600 shadow-sm'
                      }`}
                    >
                      <Icon size={24} />
                      <span className="text-xs font-bold text-center">{item.label}</span>
                    </div>
                  )
                })}
              </div>
            </AccordionSection>
          </div>
        )}



        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/30 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
               <h4 className={`text-xs font-bold uppercase tracking-wider mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Auto-Layout</h4>
               <div className="space-y-2">
                  <button onClick={() => onAutoLayout && onAutoLayout('LR')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-white text-slate-600 shadow-sm'}`}>
                    <ArrowRight size={18} className="text-indigo-500" />
                    <span className="text-sm font-medium">Align Horizontal (LR)</span>
                  </button>
                  <button onClick={() => onAutoLayout && onAutoLayout('TB')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-white text-slate-600 shadow-sm'}`}>
                    <Layout size={18} className="text-indigo-500" />
                    <span className="text-sm font-medium">Align Vertical (TB)</span>
                  </button>
               </div>
            </div>

            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/30 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
               <h4 className={`text-xs font-bold uppercase tracking-wider mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Environment</h4>
               <div className="space-y-2">
                  <button onClick={onToggleGrid} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-white text-slate-600 shadow-sm'}`}>
                    <SquareDashed size={18} className="text-sky-500" />
                    <span className="text-sm font-medium">Snap to Grid</span>
                  </button>
                  <button onClick={onFitView} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-white text-slate-600 shadow-sm'}`}>
                    <AppWindow size={18} className="text-emerald-500" />
                    <span className="text-sm font-medium">Fit to Screen</span>
                  </button>
               </div>
            </div>

            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/30 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
               <h4 className={`text-xs font-bold uppercase tracking-wider mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Export</h4>
               <div className="space-y-2">
                  <button onClick={onExportPNG} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-white text-slate-600 shadow-sm'}`}>
                    <FileCheck size={18} className="text-orange-500" />
                    <span className="text-sm font-medium">Export Blueprint (PNG)</span>
                  </button>
                  <button onClick={onExportSVG} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-white text-slate-600 shadow-sm'}`}>
                    <Code size={18} className="text-fuchsia-500" />
                    <span className="text-sm font-medium">Export Vector (SVG)</span>
                  </button>
               </div>
            </div>

            <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/30 border-rose-900/30' : 'bg-rose-50/50 border-rose-200'}`}>
               <h4 className={`text-xs font-bold uppercase tracking-wider mb-4 ${isDarkMode ? 'text-rose-500' : 'text-rose-600'}`}>Danger Zone</h4>
               <div className="space-y-2">
                  <button onClick={onClearCanvas} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-rose-500/10 text-rose-400' : 'hover:bg-rose-50 text-rose-600'}`}>
                    <LucideIcons.Trash2 size={18} />
                    <span className="text-sm font-medium">Modify/Reset Canvas</span>
                  </button>
               </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ZenExpandedLibraryDrawer;
