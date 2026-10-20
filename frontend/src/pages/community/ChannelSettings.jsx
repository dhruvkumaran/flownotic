import React, { useState } from 'react';
import { GitBranch, Eye, EyeOff, Plus, LayoutDashboard, BrainCircuit } from 'lucide-react';

const ChannelSettings = () => {
  const [channels, setChannels] = useState([
    { id: 1, name: 'Full-Stack Web Architect', type: 'Skill Tree', visible: true, nodes: 42 },
    { id: 2, name: 'Cloud Native Engineer', type: 'Roadmap', visible: true, nodes: 28 },
    { id: 3, name: 'Deep Learning Specialization', type: 'Skill Tree', visible: false, nodes: 15 },
    { id: 4, name: 'DevOps & SRE Handbook', type: 'Project', visible: true, nodes: 31 }
  ]);

  const toggleVisibility = (id) => {
    setChannels(prev => prev.map(ch => 
      ch.id === id ? { ...ch, visible: !ch.visible } : ch
    ));
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-3xl p-8 backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h2 className="text-xl font-black text-white tracking-tight">Organization Channels</h2>
            <p className="text-xs text-slate-500 font-medium">Control blueprint visibility and deployment status.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500 shadow-xl shadow-indigo-600/20 active:scale-95 transition-all">
            <Plus size={14} strokeWidth={3} /> Create Channel
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {channels.map((channel) => (
            <div key={channel.id} className={`p-6 rounded-3xl border transition-all duration-300 group ${
              channel.visible ? 'bg-slate-900 border-indigo-500/20 shadow-lg shadow-black/20' : 'bg-slate-900/30 border-slate-700/50 opacity-60'
            }`}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                  {channel.type === 'Skill Tree' ? <BrainCircuit size={24} /> : <GitBranch size={24} />}
                </div>
                <div 
                  className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors duration-200 ${
                    channel.visible ? 'bg-indigo-500' : 'bg-slate-700'
                  }`}
                  onClick={() => toggleVisibility(channel.id)}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    channel.visible ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </div>
              </div>

              <div>
                 <div className="flex items-center gap-2 mb-1">
                   {channel.visible ? <Eye size={12} className="text-indigo-400" /> : <EyeOff size={12} className="text-slate-500" />}
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-indigo-400 transition-colors">
                     {channel.type} &middot; {channel.nodes} Nodes
                   </span>
                 </div>
                 <h4 className="text-lg font-black text-white tracking-tighter leading-tight group-hover:text-indigo-400 transition-colors">
                   {channel.name}
                 </h4>
              </div>

              <div className="flex items-center gap-2 mt-6">
                <button className="flex-1 py-2.5 rounded-xl border border-slate-700/50 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-slate-800 transition-all">
                  Configure
                </button>
                <button className="flex-1 py-2.5 rounded-xl border border-slate-700/50 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-slate-800 transition-all">
                  Analytics
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChannelSettings;
