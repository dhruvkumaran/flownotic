import React from 'react';
import { User, CheckCircle, XCircle, Mail, ShieldCheck } from 'lucide-react';

const MemberGovernance = () => {
  const members = [
    { id: 1, name: 'Palankarta', email: 'palan@flownotic.io', status: 'Approved', role: 'Maintainer' },
    { id: 2, name: 'Rahul Sharma', email: 'rahul.s@physicswallah.com', status: 'Pending', role: 'Student' },
    { id: 3, name: 'Ananya Gupta', email: 'ananya@google.com', status: 'Pending', role: 'Developer' },
    { id: 4, name: 'Karthik N', email: 'k.nayak@flownotic.io', status: 'Approved', role: 'Staff' }
  ];

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-3xl p-8 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight">Access Control & Governance</h2>
          <p className="text-xs text-slate-500 font-medium">Verify and manage organization memberships.</p>
        </div>
        <button className="px-5 py-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500/20 transition-all">
          Bulk Operations
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-4">
          <thead className="text-[10px] font-black uppercase tracking-widest text-slate-500">
            <tr>
              <th className="text-left pl-6 pb-2">Identity</th>
              <th className="text-left pb-2">Status</th>
              <th className="text-right pr-6 pb-2">Operations</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id} className="group hover:-translate-y-0.5 transition-all duration-300">
                <td className="bg-slate-900/40 border-y border-l border-slate-700/40 rounded-l-3xl pl-6 py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-black">
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white leading-none mb-1 group-hover:text-indigo-400 transition-colors">
                        {member.name}
                      </h4>
                      <p className="text-[10px] font-medium text-slate-500 flex items-center gap-1.5 lowercase">
                         <Mail size={10} /> {member.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="bg-slate-900/40 border-y border-slate-700/40 py-5">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                    member.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {member.status === 'Approved' ? <CheckCircle size={10} /> : <ShieldCheck size={10} />}
                    {member.status}
                  </span>
                </td>
                <td className="bg-slate-900/40 border-y border-r border-slate-700/40 rounded-r-3xl pr-6 py-5 text-right">
                  {member.status === 'Pending' ? (
                    <div className="flex items-center justify-end gap-2">
                       <button className="w-9 h-9 flex items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all">
                         <CheckCircle size={18} strokeWidth={2.5} />
                       </button>
                       <button className="w-9 h-9 flex items-center justify-center rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all">
                         <XCircle size={18} strokeWidth={2.5} />
                       </button>
                    </div>
                  ) : (
                    <button className="text-[10px] font-extrabold uppercase tracking-widest text-slate-600 hover:text-rose-500 transition-colors">
                      Revoke Key
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MemberGovernance;
