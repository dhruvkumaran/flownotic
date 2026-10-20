import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronRight,
  Copy, 
  Info,
  Maximize2,
  Zap,
  StickyNote,
  AlertTriangle,
  Clock
} from 'lucide-react';
import SkillTree from '../components/SkillTree';
import api from '../api/axios';

const EnginePreviewer = ({ isDarkMode }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [treeData, setTreeData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        try {
          const userRes = await api.get('/api/auth/me');
          setUser(userRes.data);
        } catch { /* guest */ }

        const treeRes = await api.get(`/api/skill-trees/${id}`);
        setTreeData(treeRes.data);
      } catch (error) {
        console.error("Error loading preview:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleFork = async () => {
    if (!user) { navigate('/auth'); return; }
    try {
      const res = await api.post(`/api/skill-trees/${id}/fork`);
      navigate(`/skill-tree/${res.data.id}`);
    } catch {
      alert("Failed to fork. Please ensure you are logged in.");
    }
  };

  if (isLoading) return (
    <div className="h-screen w-full flex items-center justify-center bg-[#020617]">
      <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
    </div>
  );

  if (!treeData) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#020617] text-white">
      <h2 className="text-2xl font-black mb-4">Blueprint not found</h2>
      <button onClick={() => navigate(-1)} className="text-indigo-400 font-bold uppercase tracking-widest text-xs">Go Back</button>
    </div>
  );

  const isOwner    = user && treeData.user_id === user.id;
  const editorMode = treeData.editor_mode || 'basic';
  const isZenMap   = editorMode === 'zen';

  // Determine which data to show in the node detail panel.
  // ZenNode data is under node.data.*, BasicNode data mixes top-level fields.
  const getNodeLabel    = (n) => n?.data?.heading || n?.data?.label || n?.label || '';
  const getNodeSubtitle = (n) => n?.data?.subHeading || n?.data?.description || n?.description || '';
  const getNodeStatus   = (n) => n?.data?.status || 'not-started';
  const getNodeType     = (n) => n?.data?.type || n?.type || '';
  const getIsCritical   = (n) => Boolean(n?.data?.isCritical || n?.data?.is_critical);
  const getIsDeadline   = (n) => Boolean(n?.data?.isDeadline || n?.data?.is_deadline);
  const getDueDate      = (n) => n?.data?.dueDate || n?.data?.due_date || '';
  const getLinks        = (n) => n?.data?.resource_links || [];
  const getCustomLog    = (n) => n?.data?.customLog || n?.data?.progress_notes || '';

  const statusColors = {
    'completed':   'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    'in-progress': 'bg-indigo-500/10  text-indigo-400  border-indigo-500/20',
    'blocked':     'bg-rose-500/10    text-rose-400    border-rose-500/20',
    'not-started': 'bg-slate-500/10   text-slate-400   border-slate-500/20',
    'pending':     'bg-amber-500/10   text-amber-400   border-amber-500/20',
    'todo':        'bg-slate-500/10   text-slate-400   border-slate-500/20',
  };

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-[#020617]">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="h-16 px-6 border-b border-slate-800/60 flex items-center justify-between bg-[#020617]/80 backdrop-blur-xl z-30 shrink-0">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-slate-800/40 border border-slate-700/50 text-slate-400 hover:text-white transition-all"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
              {treeData.title}
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[8px] text-indigo-400 font-black">PREVIEW</span>
              {isZenMap && (
                <span className="px-2 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-[8px] text-violet-400 font-black">ZEN</span>
              )}
            </h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
              {treeData.engine_mode?.replace('-', ' ')} · By {treeData.owner_name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isOwner ? (
            <button 
              onClick={() => navigate(`/editor/${editorMode}/${id}`)}
              className="flex items-center gap-2 px-6 py-2 rounded-xl bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/20"
            >
              Back to Builder Engine <Zap size={14} />
            </button>
          ) : (
            <button 
              onClick={handleFork}
              className="flex items-center gap-2 px-6 py-2 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-600/20"
            >
              Fork Blueprint <Copy size={14} />
            </button>
          )}
        </div>
      </header>

      {/* ── Canvas + Panel ──────────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Main canvas — explicit inline height so ReactFlow measures correctly */}
        <div className="flex-1 relative" style={{ width: '100%', height: '100%' }}>
          <SkillTree 
            nodes={treeData.nodes.map(n => ({
              ...n,
              // Pass position fields both ways so SkillTree.jsx resolves correctly
              x: n.position_x,
              y: n.position_y,
            }))} 
            edges={treeData.edges} 
            isDarkMode={true}
            onNodeClick={setSelectedNode}
          />
        </div>

        {/* ── Node detail panel ─────────────────────────────────────────────── */}
        {selectedNode && (
          <aside className="w-80 shrink-0 border-l border-slate-800/60 bg-[#020617]/95 backdrop-blur-2xl p-6 overflow-y-auto animate-in slide-in-from-right duration-300 z-20">
            <div className="flex items-center justify-between mb-6">
              <div className="p-2 rounded-xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-400">
                <Info size={16} />
              </div>
              <button onClick={() => setSelectedNode(null)} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800/60 transition-all">
                <Maximize2 size={16} />
              </button>
            </div>

            {/* Critical / Deadline badges */}
            <div className="flex gap-2 mb-3 flex-wrap">
              {getIsCritical(selectedNode) && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-[9px] font-black text-sky-400 uppercase tracking-widest">
                  <AlertTriangle size={9} /> Critical
                </span>
              )}
              {getIsDeadline(selectedNode) && getDueDate(selectedNode) && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-[9px] font-black text-rose-400 uppercase tracking-widest">
                  <Clock size={9} /> Due {getDueDate(selectedNode)}
                </span>
              )}
            </div>

            <h2 className="text-lg font-black text-white mb-1 tracking-tight leading-tight">
              {getNodeLabel(selectedNode)}
            </h2>

            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {getNodeType(selectedNode)}
              </span>
              {getNodeStatus(selectedNode) && (
                <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-black uppercase tracking-widest ${statusColors[getNodeStatus(selectedNode)] || statusColors['not-started']}`}>
                  {getNodeStatus(selectedNode).replace('-', ' ')}
                </span>
              )}
            </div>

            {getNodeSubtitle(selectedNode) && (
              <p className="text-sm font-medium text-slate-400 leading-relaxed mb-5">
                {getNodeSubtitle(selectedNode)}
              </p>
            )}

            {getCustomLog(selectedNode) && (
              <div className="mb-5">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5">
                  <StickyNote size={10} /> Progress Log
                </h3>
                <p className="text-xs font-medium text-slate-400 leading-relaxed bg-slate-900/60 rounded-xl p-3 border border-slate-800/60 whitespace-pre-wrap">
                  {getCustomLog(selectedNode)}
                </p>
              </div>
            )}

            {getLinks(selectedNode).length > 0 && (
              <div className="mt-4">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Learning Resources</h3>
                <div className="flex flex-col gap-2">
                  {getLinks(selectedNode).map((link, i) => (
                    <a 
                      key={i} 
                      href={link.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50 text-indigo-400 text-xs font-bold hover:bg-slate-800 hover:text-white transition-all flex items-center justify-between"
                    >
                      {link.title} <ChevronRight size={12} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}

        {!selectedNode && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl bg-[#020617]/80 backdrop-blur-xl border border-slate-800/60 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] z-10 animate-in fade-in slide-in-from-bottom-4 pointer-events-none">
            Select a node to view blueprint details
          </div>
        )}
      </div>
    </div>
  );
};

export default EnginePreviewer;
