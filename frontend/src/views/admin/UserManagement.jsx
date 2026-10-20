import React, { useState, useEffect } from 'react';
import { UserPlus, MoreVertical, Shield, Mail, CheckCircle, Clock } from 'lucide-react';
import api from '../../api/axios';
import useAuthStore from '../../store/useAuthStore';

const UserManagement = () => {
  const { createNewAdminAssociate } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/api/admin/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateNewAdmin = async () => {
    setActionLoading(true);
    const dummyPayload = { 
      full_name: "Priya Sharma", 
      email: `priya.${Date.now()}@flownotic.com`, 
      system_role: "admin_associate"
    };

    try {
      const res = await createNewAdminAssociate(dummyPayload);
      if (res.success) {
        await fetchUsers(); // Refresh the list
        setIsModalOpen(false);
      }
    } catch (err) {
      console.error('Create admin failed:', err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Syncing Authority Records...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tighter">Identity Management</h2>
          <p className="text-slate-500 text-sm font-medium">Global authority access control and role management.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 transition-all active:scale-95"
        >
          <UserPlus size={16} strokeWidth={2.5} /> Delegate Authority
        </button>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 bg-slate-800/40 border border-slate-700/40 rounded-3xl">
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Administrative Nodes</p>
           <p className="text-2xl font-black text-white">{users.filter(u => u.system_role !== 'standard').length} Active</p>
        </div>
        <div className="p-6 bg-slate-800/40 border border-slate-700/40 rounded-3xl">
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Verified Identities</p>
           <p className="text-2xl font-black text-white">{users.length} Globally</p>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-3xl overflow-hidden p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[10px] uppercase font-black tracking-widest text-slate-500">
                <th className="px-4 py-4">Node Profile</th>
                <th className="px-4 py-4">Auth Clearance</th>
                <th className="px-4 py-4">Lifecycle</th>
                <th className="px-4 py-4 text-right">Ops</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {users.map((u) => (
                <tr key={u.id} className="group hover:bg-slate-700/20 transition-colors">
                  <td className="px-4 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-extrabold text-sm uppercase">
                        {u.full_name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-black text-white leading-none mb-1">{u.full_name}</p>
                        <p className="text-[10px] font-medium text-slate-500 flex items-center gap-1.5 lowercase">
                          <Mail size={10} /> {u.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-5">
                    <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-indigo-400">
                      <Shield size={10} /> {u.system_role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[8px] font-black uppercase tracking-widest">
                       <CheckCircle size={8} /> Active
                    </span>
                  </td>
                  <td className="px-4 py-5 text-right">
                    <button className="p-2 rounded-xl hover:bg-slate-700 transition-colors text-slate-500 hover:text-white">
                      <MoreVertical size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
           <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl animate-in zoom-in-95 duration-200">
              <h3 className="text-2xl font-black text-white tracking-tighter mb-2">Authority Delegation</h3>
              <p className="text-slate-500 text-sm font-medium mb-8">Deploy a new administrative instance within the Flownotic security cluster.</p>
              
              <div className="space-y-4">
                 <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Assigned Name</p>
                    <p className="text-sm font-bold text-white">Priya Sharma</p>
                 </div>
                 <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Clearance Level</p>
                    <p className="text-sm font-bold text-white">admin_associate</p>
                 </div>
              </div>

              <div className="flex items-center gap-3 mt-10">
                 <button 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 border border-slate-800 text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:bg-slate-800 rounded-2xl transition-all"
                 >
                   Abort
                 </button>
                 <button 
                  onClick={handleCreateNewAdmin}
                  disabled={actionLoading}
                  className="flex-1 py-4 bg-indigo-600 text-white text-[11px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-600/20 active:scale-95 transition-all"
                 >
                   {actionLoading ? 'Initializing...' : 'Commit Path'}
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
