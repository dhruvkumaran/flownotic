import React, { useState } from 'react';
import useAuthStore from '../../store/useAuthStore';
import RoleGuard from '../../components/RoleGuard';
import { LayoutDashboard, Users, Activity, Target, ChevronRight, Settings, BarChart } from 'lucide-react';

// Sub-components
import AnalyticsView from './AnalyticsView';
import MemberGovernance from './MemberGovernance';
import ChannelSettings from './ChannelSettings';

const Dashboard = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('analytics');

  const communityName = user?.joined_communities?.[0]?.name || 'Organization X';

  const stats = [
    { label: 'Total Members', value: '1,280', icon: <Users size={18}/>, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Active Today', value: '452', icon: <Activity size={18}/>, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Avg Completion Rate', value: '72.4%', icon: <Target size={18}/>, color: 'text-amber-400', bg: 'bg-amber-500/10' }
  ];

  const tabs = [
    { id: 'analytics', label: 'Analytics', icon: <BarChart size={14}/> },
    { id: 'governance', label: 'Governance', icon: <Users size={14}/> },
    { id: 'channels', label: 'Channels', icon: <Settings size={14}/> }
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 pt-24 px-6 md:px-12 pb-20 selection:bg-indigo-500/30">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 mb-4 shadow-lg shadow-indigo-500/5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              Community Authority Hub
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-none">
              {communityName}
            </h1>
            <p className="text-slate-500 font-medium mt-2 max-w-lg">
              Manage your organization's learning ecosystem, track student progress, and govern community membership from one centralized cockpit.
            </p>
          </div>
          <div className="flex items-center gap-4">
             <button className="px-6 py-4 rounded-2xl bg-slate-800/80 border border-slate-700/50 hover:bg-slate-700 hover:border-slate-600 transition-all text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-white active:scale-95">
               Export Data
             </button>
             <button className="px-6 py-4 rounded-2xl bg-indigo-600 border border-indigo-500 shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 transition-all text-[11px] font-black uppercase tracking-widest text-white active:scale-95">
               Global Settings
             </button>
          </div>
        </header>

        {/* Top Level Stats */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-700 delay-100">
          {stats.map((stat, i) => (
            <div key={i} className="group p-8 bg-slate-800/40 border border-slate-700/40 rounded-[2.5rem] hover:bg-slate-800/60 hover:border-indigo-500/30 transition-all duration-500 hover:-translate-y-1 overflow-hidden relative">
              <div className={`absolute top-0 right-0 w-32 h-32 ${stat.bg} filter blur-3xl opacity-20 -translate-y-12 translate-x-12 transition-all duration-700 group-hover:scale-150`} />
              
              <div className="flex items-center justify-between mb-6">
                <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shadow-inner`}>
                   {stat.icon}
                </div>
                <ChevronRight className="text-slate-700 group-hover:text-indigo-400 transition-colors" size={16} />
              </div>

              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1 group-hover:text-slate-400 transition-colors">
                  {stat.label}
                </p>
                <h3 className="text-4xl font-black text-white tracking-tighter group-hover:scale-105 origin-left transition-transform duration-500">
                  {stat.value}
                </h3>
              </div>
            </div>
          ))}
        </section>

        {/* View Navigation & Tab Content */}
        <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
          <div className="flex items-center gap-1 p-1 bg-slate-800/50 border border-slate-700/50 rounded-2xl w-fit backdrop-blur-md">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all duration-300 ${
                  activeTab === tab.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/80'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="min-h-[500px]">
            {activeTab === 'analytics' && <AnalyticsView />}
            {activeTab === 'governance' && <MemberGovernance />}
            {activeTab === 'channels' && <ChannelSettings />}
          </div>
        </section>
      </div>
    </div>
  );
};

// Security Wrap
const DashboardWrapper = () => (
  <RoleGuard allowedRoles={['community_owner', 'superadmin']}>
    <Dashboard />
  </RoleGuard>
);

export default DashboardWrapper;
