import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, ShieldCheck, FileText, 
  Moon, Sun, LogOut, ArrowLeft, BrainCircuit, Menu, X, ChevronRight,
  BarChart, Settings
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import RoleGuard from '../components/RoleGuard';
import api from '../api/axios';

// Views
import UserManagement from '../views/admin/UserManagement';
import CommunityApprovals from '../views/admin/CommunityApprovals';
import AdminAnalytics from '../views/admin/AdminAnalytics';
import AuditLogs from '../views/admin/AuditLogs';

const AdminLayout = ({ isDarkMode, toggleDarkMode }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [stats, setStats] = useState({
    active_users: 0,
    community_requests: 0,
    verified_nodes: 0,
    system_load: '99.8% Stable'
  });
  const [pendingVerifications, setPendingVerifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [statsRes, communitiesRes] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/admin/communities/pending')
      ]);
      setStats(statsRes.data);
      setPendingVerifications(communitiesRes.data.slice(0, 3));
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart size={20} /> },
    { id: 'users', label: 'User Management', icon: <Users size={20} />, roles: ['superadmin'] },
    { id: 'communities', label: 'Community Approvals', icon: <ShieldCheck size={20} /> },
    { id: 'audit', label: 'System Audit Logs', icon: <FileText size={20} />, roles: ['superadmin'] }
  ];

  const filteredMenu = menuItems.filter(item => 
    !item.roles || item.roles.includes(user?.system_role)
  );

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderView = () => {
    switch(activeView) {
      case 'analytics': return <AdminAnalytics />;
      case 'users': return <UserManagement />;
      case 'communities': return <CommunityApprovals />;
      case 'audit': return <AuditLogs />;
      case 'settings': return (
        <div className="py-20 text-center opacity-40">
           <Settings size={64} className="mx-auto mb-4" />
           <p className="text-xl font-black uppercase tracking-[0.2em]">Global Configurations Locked</p>
        </div>
      );
      default: return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
           <header>
             <h2 className="text-4xl font-black text-white tracking-tighter">Command Center</h2>
             <p className="text-slate-500 font-medium">Welcome back, {user?.full_name}. Here is the global state of the learning engine.</p>
           </header>

           {/* Metrics Grid */}
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Active Users', value: stats.active_users.toLocaleString(), sub: '+12% from yesterday', color: 'text-indigo-400' },
                { label: 'Community Requests', value: stats.community_requests, sub: 'Action required', color: 'text-amber-400' },
                { label: 'Verified Nodes', value: stats.verified_nodes.toLocaleString(), sub: 'Across 1,204 trees', color: 'text-emerald-400' },
                { label: 'System Load', value: stats.system_load, sub: 'Healthy cluster', color: 'text-blue-400' }
              ].map((m, i) => (
                <div key={i} className="p-8 bg-slate-800/40 border border-slate-700/40 rounded-[2rem] hover:bg-slate-800/60 transition-all duration-300">
                   <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{m.label}</p>
                   <p className={`text-3xl font-black ${m.color} tracking-tighter leading-none mb-2`}>{m.value}</p>
                   <p className="text-[10px] font-bold text-slate-600 uppercase italic opacity-60">{m.sub}</p>
                </div>
              ))}
           </div>

           {/* Recent Verifications Card */}
           <div className="bg-slate-800/50 border border-slate-700/50 rounded-[2.5rem] p-10 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-8">
                <div>
                   <h3 className="text-2xl font-black text-white tracking-tighter">Pending Authority Verifications</h3>
                   <p className="text-slate-500 text-sm font-medium">Top {pendingVerifications.length} requests awaiting credentials validation.</p>
                </div>
                <button 
                  onClick={() => setActiveView('communities')}
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  View All Queue <ChevronRight size={14} />
                </button>
              </div>

              {loading ? (
                <div className="py-20 text-center">
                  <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                </div>
              ) : pendingVerifications.length === 0 ? (
                <div className="py-20 text-center text-slate-500 font-medium italic">
                  No pending verifications at this time.
                </div>
              ) : (
                <div className="space-y-4">
                   {pendingVerifications.map((org, i) => (
                     <div key={i} className="p-6 bg-slate-900/60 border border-slate-800/60 rounded-3xl flex items-center justify-between group hover:border-indigo-500/30 transition-all">
                        <div className="flex items-center gap-5">
                           <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-black text-2xl uppercase">
                              {org.name.charAt(0)}
                           </div>
                           <div>
                              <h4 className="text-lg font-black text-white tracking-tighter group-hover:text-indigo-400 transition-colors">{org.name}</h4>
                              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">@{org.slug} &middot; ID: {org.id}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button className="px-5 py-3 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all">Approve</button>
                          <button className="px-5 py-3 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all">Reject</button>
                        </div>
                     </div>
                   ))}
                </div>
              )}
           </div>
        </div>
      );
    }
  };

  return (
    <div className={`min-h-screen flex flex-col bg-[#020617] text-slate-200 selection:bg-indigo-500/30`}>
      {/* Top Navbar */}
      <nav className="h-20 bg-slate-900 border-b border-slate-800 px-8 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <BrainCircuit size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tighter leading-none">FLOWNOTIC</h1>
            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-500">Authority</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/workspace')}
            className="px-6 py-2.5 bg-slate-800/80 border border-slate-700 hover:border-indigo-500/50 hover:bg-slate-700 rounded-xl text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-400 transition-all flex items-center gap-2 pr-4 pl-5 border-l-4 border-l-indigo-600 shadow-xl"
          >
            <ArrowLeft size={14} /> Go to Workspace
          </button>
          
          <div className="h-6 w-px bg-slate-800" />
          
          <button 
            onClick={toggleDarkMode}
            className="p-3 bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-700 transition-colors text-slate-400 hover:text-white"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <button 
            onClick={handleLogout}
            className="p-3 bg-slate-800 border border-slate-700 rounded-xl hover:bg-rose-500/20 hover:text-rose-400 transition-colors text-slate-500"
          >
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <div className="flex flex-1 relative">
        {/* Sidebar */}
        <aside 
          className={`bg-slate-900 border-r border-slate-800 transition-all duration-300 relative z-40 ${
            isSidebarOpen ? 'w-80' : 'w-20'
          }`}
        >
          <div className="p-6 h-full flex flex-col justify-between">
            <div className="space-y-2">
              {filteredMenu.map((item) => (
                <button 
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 group ${
                    activeView === item.id 
                      ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/10 translate-x-2' 
                      : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
                  }`}
                >
                  <div className={`${activeView === item.id ? 'scale-110' : 'group-hover:scale-110'} transition-transform`}>
                    {item.icon}
                  </div>
                  {isSidebarOpen && <span className="text-[11px] font-black uppercase tracking-widest">{item.label}</span>}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <button 
                onClick={() => setActiveView('settings')}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 group ${
                  activeView === 'settings' 
                    ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/10 translate-x-2' 
                    : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
                }`}
              >
                <div className={activeView === 'settings' ? 'scale-110' : 'group-hover:scale-110'}>
                  <Settings size={20} />
                </div>
                {isSidebarOpen && <span className="text-[11px] font-black uppercase tracking-widest">Global Settings</span>}
              </button>

              {isSidebarOpen && (
                <div className="p-6 bg-slate-800/40 border border-slate-700/50 rounded-3xl">
                  <div className="flex items-center gap-4 mb-4">
                     <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-black text-white uppercase">
                       {user?.full_name?.charAt(0)}
                     </div>
                     <div>
                        <p className="text-[11px] font-black text-white tracking-widest leading-none">{user?.system_role?.replace('_', ' ')}</p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase mt-1">Authorized Node</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-black text-emerald-400/80 uppercase tracking-widest">Connection Active</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="absolute -right-3 top-10 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white border border-slate-900 shadow-xl"
          >
            {isSidebarOpen ? <X size={14} /> : <Menu size={14} />}
          </button>
        </aside>

        {/* Viewport */}
        <main className="flex-1 p-12 overflow-auto max-w-7xl mx-auto scrollbar-hide">
           {renderView()}
        </main>
      </div>
    </div>
  );
};

const AdminLayoutWrapper = (props) => (
  <RoleGuard allowedRoles={['superadmin', 'admin_associate']}>
    <AdminLayout {...props} />
  </RoleGuard>
);

export default AdminLayoutWrapper;
