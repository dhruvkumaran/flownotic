import React, { useState, useEffect } from 'react';
import { History, Shield, Activity, Save, Terminal, Search, Filter } from 'lucide-react';
import api from '../../api/axios';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchLogs = async () => {
    try {
      const res = await api.get('/api/admin/audit-logs');
      setLogs(res.data);
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter(log => 
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    JSON.stringify(log.details).toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
     return (
       <div className="py-20 text-center">
         <div className="w-12 h-12 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
         <p className="text-slate-500 font-black uppercase tracking-widest text-[9px]">Decrypting Ledger...</p>
       </div>
     );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tighter">System Audit Ledger</h2>
          <p className="text-slate-500 text-sm font-medium">Immutable record of every administrative event and system heartbeat.</p>
        </div>
        
        <div className="flex items-center gap-3">
           <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-indigo-400 transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="Search Action/Payload..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 pr-6 py-4 bg-slate-800/50 border border-slate-700/50 rounded-2xl text-xs font-bold text-white focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all w-full md:w-64"
              />
           </div>
           <button className="p-4 bg-slate-800 border border-slate-700 rounded-2xl text-slate-500 hover:text-white hover:border-slate-600 transition-all">
             <Filter size={18} />
           </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Events', value: logs.length, icon: <History size={20}/> },
          { label: 'Security Alerts', value: '0', icon: <Shield size={20}/> },
          { label: 'System Pulse', value: 'Stable', icon: <Activity size={20}/> }
        ].map((stat, i) => (
          <div key={i} className="p-6 bg-slate-800/30 border border-slate-700/40 rounded-3xl flex items-center gap-4">
             <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                {stat.icon}
             </div>
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">{stat.label}</p>
                <p className="text-xl font-black text-white">{stat.value}</p>
             </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden">
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead>
                  <tr className="bg-slate-800/50 text-[10px] uppercase font-black tracking-[0.2em] text-slate-500">
                     <th className="px-8 py-5">Event Identifier</th>
                     <th className="px-8 py-5">Origin/Actor</th>
                     <th className="px-8 py-5">Payload Metadata</th>
                     <th className="px-8 py-5 text-right">Timestamp</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-800/50">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/30 transition-colors group">
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                             <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/50" />
                             <span className="text-[11px] font-black text-white uppercase tracking-widest">{log.action}</span>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-2 text-slate-500 font-bold text-[11px]">
                             <Terminal size={14} className="text-indigo-500 opacity-60" /> 
                             {log.user_id ? `User Node #${log.user_id}` : 'System Kernel'}
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <div className="max-w-xs truncate font-mono text-[10px] text-slate-600 group-hover:text-slate-400 transition-colors">
                             {JSON.stringify(log.details)}
                          </div>
                       </td>
                       <td className="px-8 py-6 text-right font-mono text-slate-500 text-[10px] uppercase">
                          {new Date(log.timestamp).toLocaleString()}
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>

      <footer className="flex items-center justify-between px-8 text-slate-600">
         <p className="text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
            <Save size={12}/> Auto-Archiving Enabled (30 Day Retention)
         </p>
         <button 
          onClick={fetchLogs}
          className="text-[9px] font-black uppercase tracking-widest text-indigo-500 hover:text-indigo-400 transition-colors"
         >
           Refetch Ledger Sync
         </button>
      </footer>
    </div>
  );
};

export default AuditLogs;
