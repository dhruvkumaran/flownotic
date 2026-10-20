import React, { useState, useEffect } from 'react';
import { Activity, TrendingUp, Users } from 'lucide-react';
import api from '../../api/axios';

const AdminAnalytics = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/api/admin/analytics');
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
     return (
       <div className="py-20 text-center">
         <div className="w-12 h-12 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
         <p className="text-slate-500 font-black uppercase tracking-widest text-[9px]">Analyzing Global Trends...</p>
       </div>
     );
  }

  const maxCount = Math.max(...data.map(d => d.count), 1);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <header>
        <h2 className="text-3xl font-black text-white tracking-tighter">System Analytics</h2>
        <p className="text-slate-500 text-sm font-medium">Global usage patterns and platform growth metrics.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Activity Chart */}
        <div className="md:col-span-2 p-10 bg-slate-800/50 border border-slate-700/50 rounded-[2.5rem]">
           <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                    <Activity size={20} />
                 </div>
                 <h3 className="text-xl font-black text-white tracking-tight">Active Session Log</h3>
              </div>
              <div className="flex items-center gap-2 p-1 bg-slate-900 rounded-lg">
                 <button className="px-3 py-1 text-[9px] font-black uppercase text-indigo-400 bg-indigo-500/10 rounded">7 Days</button>
                 <button className="px-3 py-1 text-[9px] font-black uppercase text-slate-500 hover:text-white">30 Days</button>
              </div>
           </div>

           <div className="flex items-end justify-between h-48 gap-4 px-2">
              {data.map((item, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-3 group">
                   <div 
                    className="w-full bg-indigo-500/20 hover:bg-indigo-500 transition-all duration-700 relative"
                    style={{ height: `${(item.count / maxCount) * 100}%` }}
                   >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[9px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
                        {item.count.toLocaleString()}
                      </div>
                   </div>
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{item.day}</span>
                </div>
              ))}
           </div>
        </div>

        {/* Growth Stats */}
        <div className="p-8 bg-slate-800/40 border border-slate-700/40 rounded-[2rem] flex items-center justify-between">
           <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Growth Engine</p>
              <h4 className="text-2xl font-black text-white tracking-tighter shadow-indigo-500/10">+24.5%</h4>
              <p className="text-[10px] font-bold text-emerald-400 mt-1 uppercase tracking-widest shadow-lg">W-o-W Expansion</p>
           </div>
           <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <TrendingUp size={24} />
           </div>
        </div>

        <div className="p-8 bg-slate-800/40 border border-slate-700/40 rounded-[2rem] flex items-center justify-between">
           <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Retention Index</p>
              <h4 className="text-2xl font-black text-white tracking-tighter">82.1%</h4>
              <p className="text-[10px] font-bold text-indigo-400 mt-1 uppercase tracking-widest shadow-lg">Active Stickiness</p>
           </div>
           <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/10">
              <Users size={24} />
           </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
