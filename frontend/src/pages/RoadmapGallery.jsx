import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Map, 
  GitBranch, 
  FolderKanban, 
  Globe, 
  User, 
  ChevronRight, 
  ArrowRight,
  Sparkles,
  Target,
  Layers,
  Zap,
  Star,
  Plus
} from 'lucide-react';
import api from '../api/axios';

const RoadmapGallery = ({ isDarkMode }) => {
  const navigate = useNavigate();
  const [publicTrees, setPublicTrees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // all, skill-tree, roadmap, project-flow

  useEffect(() => {
    const fetchPublicTrees = async () => {
      try {
        const response = await api.get('/api/skill-trees/public');
        setPublicTrees(response.data);
      } catch (error) {
        console.error("Error fetching public trees:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPublicTrees();
  }, []);

  const filteredTrees = publicTrees.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'all' || t.engine_mode === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const headingColor = isDarkMode ? 'text-white' : 'text-[#27187E]';
  const mutedColor = isDarkMode ? 'text-slate-500' : 'text-slate-400';
  const cardBg = isDarkMode ? 'bg-slate-900/60 border-white/5 shadow-2xl shadow-black/50' : 'bg-white border-[#27187E]/10 shadow-xl shadow-indigo-600/5';

  return (
    <div className="pt-32 pb-20 px-6 min-h-screen relative overflow-hidden">
      {/* Decorative Glows */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[500px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="max-w-2xl">
            <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-4 flex items-center gap-2 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>
              <Globe className="w-3 h-3" /> Community Blueprint Gallery
            </div>
            <h1 className={`text-4xl md:text-6xl font-black mb-6 tracking-tighter leading-none ${headingColor}`}>
              Choose your path to<br />mastery.
            </h1>
            <p className={`text-lg font-medium leading-relaxed max-w-xl ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              Access hundreds of community-curated skill trees, project roadmaps, and career pathways. Fork any blueprint to start tracking your own progress.
            </p>
          </div>
          
          <div className="flex flex-col gap-4">
             <div className={`flex items-center gap-3 p-1.5 rounded-2xl border transition-all ${isDarkMode ? 'bg-slate-900/80 border-white/10 focus-within:border-indigo-500/50' : 'bg-white border-slate-200 focus-within:border-[#27187E]/40 shadow-sm'}`}>
                <div className="pl-3 py-1.5 border-r border-slate-800/40">
                    <Search className={`w-4 h-4 ${mutedColor}`} />
                </div>
                <input 
                    type="text" 
                    placeholder="Search blueprints..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`bg-transparent border-none outline-none text-sm font-bold w-64 md:w-80 px-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}
                />
             </div>
             
             <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {[
                    { id: 'all', label: 'All Library' },
                    { id: 'skill-tree', label: 'Skill Trees', icon: <GitBranch className="w-3 h-3" /> },
                    { id: 'roadmap', label: 'Roadmaps', icon: <Map className="w-3 h-3" /> },
                    { id: 'project-flow', label: 'Project Flows', icon: <FolderKanban className="w-3 h-3" /> },
                ].map(f => (
                    <button 
                        key={f.id}
                        onClick={() => setActiveFilter(f.id)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all shrink-0 flex items-center gap-2 ${
                            activeFilter === f.id 
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' 
                            : (isDarkMode ? 'bg-white/5 border-white/5 text-slate-500 hover:text-white hover:bg-white/10' : 'bg-white border-slate-200 text-slate-500 hover:text-[#27187E] shadow-sm')
                        }`}
                    >
                        {f.icon}{f.label}
                    </button>
                ))}
             </div>
          </div>
        </div>

        {/* Gallery Grid */}
        {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className={`h-80 rounded-[2rem] animate-pulse ${isDarkMode ? 'bg-slate-900/40' : 'bg-slate-100'}`} />
                ))}
            </div>
        ) : filteredTrees.length === 0 ? (
            <div className={`py-40 flex flex-col items-center justify-center text-center rounded-[3rem] border border-dashed ${isDarkMode ? 'border-white/5' : 'border-slate-200'}`}>
                <div className="p-6 rounded-full bg-slate-800/20 mb-6">
                    <Search className="w-12 h-12 text-slate-600" />
                </div>
                <h3 className={`text-2xl font-black mb-2 ${headingColor}`}>No blueprints found</h3>
                <p className={`text-sm font-medium ${mutedColor}`}>Try adjusting your filters or search query.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                {filteredTrees.map((tree) => (
                    <div 
                        key={tree.id} 
                        className={`group relative flex flex-col p-8 rounded-[2.5rem] border transition-all duration-500 hover:-translate-y-2 ${cardBg} hover:scale-[1.02]`}
                    >
                        <div className="flex items-start justify-between mb-6">
                            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'} transition-all group-hover:rotate-6 group-hover:scale-110`}>
                                {tree.engine_mode === 'roadmap' ? <Map size={24} className="text-indigo-400" /> :
                                 tree.engine_mode === 'project-flow' ? <FolderKanban size={24} className="text-emerald-400" /> :
                                 <GitBranch size={24} className="text-indigo-400" />}
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${
                                    tree.engine_mode === 'project-flow' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                                    tree.engine_mode === 'roadmap' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                                    'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                                }`}>
                                    {tree.engine_mode?.replace('-', ' ') || 'Skill Tree'}
                                </span>
                            </div>
                        </div>

                        <h3 className={`text-xl font-black mb-1 leading-tight tracking-tight ${headingColor}`}>
                            {tree.title}
                        </h3>
                        <div className="flex items-center gap-2 mb-4">
                             <div className="w-4 h-4 rounded-full bg-indigo-500/20 flex items-center justify-center">
                                <User size={10} className="text-indigo-400" />
                             </div>
                             <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest truncate">{tree.owner_name || 'Public Contributor'}</span>
                        </div>

                        <p className={`text-sm font-medium leading-relaxed line-clamp-3 flex-1 mb-8 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                            {tree.description || 'A community-curated pathway designed to take you from direct zero to mastery in this domain.'}
                        </p>

                        <div className="flex items-center justify-between pt-6 border-t border-slate-800/10">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Scale</span>
                                <span className={`text-xs font-black ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>{tree.nodes?.length || 0} Critical Nodes</span>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => {
                                        if (localStorage.getItem('token')) {
                                            api.post(`/api/skill-trees/${tree.id}/fork`).then(res => {
                                                alert("Blueprint forked to your workspace!");
                                                navigate('/workspace');
                                            }).catch(() => alert("Failed to fork blueprint."));
                                        } else { navigate('/auth'); }
                                    }}
                                    className={`px-4 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white'}`}
                                >
                                    Fork
                                </button>
                                <button 
                                    onClick={() => navigate(`/preview/skill-tree/${tree.id}`)}
                                    className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${
                                        isDarkMode 
                                            ? 'bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-600/30' 
                                            : 'bg-[#27187E] text-white hover:bg-slate-900 shadow-md animate-gradient'
                                    }`}
                                >
                                    Open Blueprint <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}

        {/* Create Your Own CTA */}
        <div className={`mt-24 p-12 rounded-[3.5rem] border text-center relative overflow-hidden group ${isDarkMode ? 'bg-indigo-600/10 border-indigo-500/20' : 'bg-indigo-50 border-indigo-200 shadow-2xl'}`}>
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500" />
           <div className="relative z-10 flex flex-col items-center">
                <Sparkles size={48} className="text-indigo-500 mb-6 group-hover:rotate-12 transition-transform" />
                <h2 className={`text-3xl md:text-5xl font-black mb-4 tracking-tighter ${headingColor}`}>
                    Architect your own path.
                </h2>
                <p className={`text-base font-medium max-w-2xl mx-auto mb-10 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    Cant find the roadmap you're looking for? Use our Skill Tree Engine to build your own custom pathway and publish it for the community.
                </p>
                <button 
                   onClick={() => navigate('/workspace')} 
                   className="flex items-center gap-3 px-10 py-5 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-widest text-sm hover:bg-indigo-500 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-indigo-600/30"
                >
                    Launch Builder Engine <Plus size={18} />
                </button>
           </div>
        </div>

      </div>
    </div>
  );
};

export default RoadmapGallery;
