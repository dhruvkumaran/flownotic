import React, { useEffect, useState } from 'react';
import { LayoutDashboard, Users, CheckCircle, XCircle, ShieldCheck, Mail, Building2, TrendingUp, Search } from 'lucide-react';
import api from '../api/axios';

export default function AdminDashboard({ isDarkMode }) {
  const [pendingCommunities, setPendingCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(null);

  const fetchPending = async () => {
    try {
      const res = await api.get('/api/admin/communities/pending');
      setPendingCommunities(res.data);
    } catch (err) {
      console.error('Failed to fetch pending communities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleVerify = async (id, status) => {
    setVerifying(id);
    try {
      await api.post(`/api/admin/communities/${id}/verify?status=${status}`);
      setPendingCommunities(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error('Verification failed:', err);
    } finally {
      setVerifying(null);
    }
  };

  const cardBg = isDarkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white border-slate-200 shadow-sm';
  const textColor = isDarkMode ? 'text-slate-400' : 'text-slate-600';
  const headingColor = isDarkMode ? 'text-white' : 'text-slate-900';

  return (
    <div className={`min-h-screen pt-28 px-8 pb-12 ${isDarkMode ? 'bg-[#020617]' : 'bg-slate-50'}`}>
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 animate-in fade-in slide-in-from-top-4 duration-500">
          <div>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 ${
              isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-100 text-indigo-600'
            }`}>
              <ShieldCheck size={12} />
              Superadmin Access Protected
            </div>
            <h1 className={`text-4xl md:text-5xl font-black tracking-tighter ${headingColor}`}>
              System Dashboard
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="p-4 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 flex items-center gap-3">
                <TrendingUp size={20} />
                <div className="text-right">
                   <p className="text-[10px] uppercase font-black tracking-widest opacity-60">System Load</p>
                   <p className="text-lg font-black tracking-tighter leading-none text-white">99.8.0% Stable</p>
                </div>
             </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Column: Pending Verifications */}
          <div className="lg:col-span-2 space-y-6">
            <div className={`p-8 rounded-[2.5rem] border ${cardBg}`}>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                    <Building2 size={24} />
                  </div>
                  <div>
                    <h2 className={`text-xl font-black tracking-tighter ${headingColor}`}>Community Management</h2>
                    <p className={`text-xs ${textColor}`}>{pendingCommunities.length} Pending verifications</p>
                  </div>
                </div>
                
                <button className={`p-3 rounded-2xl border transition-colors ${
                  isDarkMode ? 'bg-slate-800 border-white/5 hover:bg-slate-700' : 'bg-slate-50 border-slate-200 hover:bg-white'
                }`}>
                  <Search size={18} className={textColor} />
                </button>
              </div>

              {loading ? (
                <div className="flex justify-center py-20">
                  <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
                </div>
              ) : pendingCommunities.length === 0 ? (
                <div className="py-20 text-center">
                  <p className={`italic ${textColor}`}>Zero pending organizations. All systems clean.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingCommunities.map(comm => (
                    <div key={comm.id} className={`p-6 rounded-3xl border flex items-center justify-between transition-all hover:scale-[1.01] ${
                      isDarkMode ? 'bg-slate-900/80 border-white/5' : 'bg-slate-50/50 border-slate-200'
                    }`}>
                      <div className="flex items-center gap-5">
                         <div className="w-14 h-14 rounded-3xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-black text-2xl">
                           {comm.name.charAt(0)}
                         </div>
                         <div>
                            <h4 className={`text-lg font-black tracking-tighter ${headingColor}`}>{comm.name}</h4>
                            <div className={`flex items-center gap-3 mt-1 text-[11px] font-bold ${textColor}`}>
                              <span className="flex items-center gap-1"><Users size={12}/> Owner ID: {comm.owner_id}</span>
                              <span className="flex items-center gap-1 uppercase tracking-wider text-indigo-400">@{comm.slug}</span>
                            </div>
                         </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => handleVerify(comm.id, 'rejected')}
                          disabled={verifying === comm.id}
                          className={`p-4 rounded-2xl transition-all ${
                            isDarkMode ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20' : 'bg-rose-100 text-rose-600 hover:bg-rose-200'
                          }`}
                        >
                          <XCircle size={20} />
                        </button>
                        <button 
                          onClick={() => handleVerify(comm.id, 'approved')}
                          disabled={verifying === comm.id}
                          className={`px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg ${
                            isDarkMode ? 'bg-emerald-500 text-white shadow-emerald-500/20 hover:bg-emerald-400' : 'bg-emerald-600 text-white shadow-emerald-600/20 hover:bg-emerald-500'
                          }`}
                        >
                          {verifying === comm.id ? 'Loading...' : (
                            <>
                              <CheckCircle size={14} /> Approve
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar: System Stats */}
          <div className="space-y-6">
            <div className={`p-8 rounded-[2.5rem] border ${cardBg}`}>
               <h3 className={`text-lg font-black tracking-tighter mb-6 ${headingColor}`}>Global Activity</h3>
               <div className="space-y-6">
                  {[
                    { label: 'Active Users', count: '14,204', icon: <Users size={18}/>, color: 'text-blue-500' },
                    { label: 'Community Requests', count: pendingCommunities.length, icon: <Building2 size={18}/>, color: 'text-amber-500' },
                    { label: 'Verified Nodes', count: '89,122', icon: <LayoutDashboard size={18}/>, color: 'text-indigo-500' }
                  ].map((stat, i) => (
                    <div key={i} className="flex items-center justify-between">
                       <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-2xl bg-slate-500/10 flex items-center justify-center ${stat.color}`}>
                            {stat.icon}
                          </div>
                          <span className={`text-xs font-black uppercase tracking-widest ${textColor}`}>{stat.label}</span>
                       </div>
                       <span className={`text-lg font-black tracking-tighter ${headingColor}`}>{stat.count}</span>
                    </div>
                  ))}
               </div>
            </div>

            <div className={`p-8 rounded-[2.5rem] border bg-gradient-to-br from-indigo-600 to-purple-600 border-transparent text-white shadow-xl shadow-indigo-600/20`}>
                <h3 className="text-lg font-black tracking-tighter mb-3 leading-tight">Admin<br/>Quick Support</h3>
                <p className="text-xs font-medium text-white/70 mb-6 leading-relaxed">System logs for past 24 hours are healthy. No critical breaches reported.</p>
                <button className="w-full py-4 rounded-2xl bg-white/10 hover:bg-white/20 transition-colors font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-2">
                   <ShieldCheck size={14} /> Audit Full Logs
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
