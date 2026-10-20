import React, { useState, useEffect } from 'react';
import { Building2, CheckCircle, XCircle, Users, ExternalLink, Mail, MapPin } from 'lucide-react';
import api from '../../api/axios';

const CommunityApprovals = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await api.get('/api/admin/communities/pending');
      setRequests(res.data);
    } catch (err) {
      console.error('Failed to fetch pending communities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleVerify = async (id, status) => {
    try {
      await api.post(`/api/admin/communities/${id}/verify?status=${status}`);
      setRequests(prev => prev.filter(req => req.id !== id));
    } catch (err) {
      console.error('Verification failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Scanning B2B Inbound Requests...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <header>
        <h2 className="text-3xl font-black text-white tracking-tighter">B2B Onboarding Queue</h2>
        <p className="text-slate-500 text-sm font-medium">Verify and authenticate organizational access to the learning engine.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 bg-slate-800/40 border border-slate-700/40 rounded-3xl">
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Incoming Proposals</p>
           <p className="text-2xl font-black text-white">{requests.length} Pending Actions</p>
        </div>
        <div className="p-6 bg-slate-800/40 border border-slate-700/40 rounded-3xl">
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Global Scale</p>
           <p className="text-2xl font-black text-white">100% Stability</p>
        </div>
      </div>

      <div className="space-y-4">
        {requests.length === 0 ? (
          <div className="p-20 text-center bg-slate-800/20 border border-slate-800 border-dashed rounded-[2.5rem]">
             <p className="text-slate-500 font-medium italic">All organizational requests have been processed.</p>
          </div>
        ) : requests.map((request) => (
          <div key={request.id} className="p-8 bg-slate-800/50 border border-slate-700/50 rounded-[2.5rem] flex flex-col lg:flex-row lg:items-center justify-between gap-8 group backdrop-blur-sm transition-all hover:bg-slate-800/70 hover:border-indigo-500/30">
            <div className="flex items-start gap-6">
               <div className="w-16 h-16 rounded-[2rem] bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-black text-3xl uppercase">
                 {request.name.charAt(0)}
               </div>
               <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="text-2xl font-black text-white tracking-tighter group-hover:text-indigo-400 transition-colors truncate">
                      {request.name}
                    </h3>
                    <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-amber-500/10 text-amber-500">
                      Pending Records
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-bold text-slate-500">
                    <span className="flex items-center gap-2"><Users size={14}/> @{request.slug}</span>
                    <span className="flex items-center gap-2 uppercase tracking-widest"><MapPin size={14}/> ID: {request.id}</span>
                  </div>
                  {request.description && (
                    <p className="text-[11px] text-slate-600 mt-2 font-medium line-clamp-1">{request.description}</p>
                  )}
               </div>
            </div>

            <div className="flex flex-wrap lg:flex-nowrap items-center gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-700/50 pr-4">
              <button 
                onClick={() => handleVerify(request.id, 'approved')}
                className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-emerald-600/20 active:scale-95 transition-all"
              >
                <CheckCircle size={14} strokeWidth={3} /> Approve
              </button>
              <button 
                onClick={() => handleVerify(request.id, 'rejected')}
                className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-rose-600/20 active:scale-95 transition-all"
              >
                <XCircle size={14} strokeWidth={3} /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommunityApprovals;
