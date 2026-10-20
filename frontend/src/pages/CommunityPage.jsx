import React from 'react';
import { MessageCircle, Github, Twitter, Users, Building2, Plus, Check, Loader2 } from 'lucide-react';
import api from '../api/axios';

const channels = [
  { icon: <Github size={28} />, title: 'GitHub Discussions', desc: 'Report bugs, propose features, and track our development progress directly on our open repository.', link: 'https://github.com', cta: 'View on GitHub' },
  { icon: <Twitter size={28} />, title: 'X / Twitter', desc: 'Follow @Flownotic for product updates, learning tips, and community highlights.', link: 'https://twitter.com', cta: 'Follow Us' },
  { icon: <MessageCircle size={28} />, title: 'Discord Server', desc: 'Join our growing Discord to connect with fellow learners, share your roadmaps, and get peer support.', link: '#', cta: 'Coming Soon' },
];

export default function CommunityPage({ isDarkMode }) {
  const headingColor = isDarkMode ? 'text-white' : 'text-[#27187E]';
  const textColor = isDarkMode ? 'text-slate-400' : 'text-slate-600';
  const cardBg = isDarkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white/80 border-[#27187E]/10';
  
  const [communities, setCommunities] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [joining, setJoining] = React.useState(null);
  const [joinedMsg, setJoinedMsg] = React.useState('');

  React.useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const res = await api.get('/api/communities/');
        setCommunities(res.data);
      } catch (err) {
        console.error('Failed to fetch communities:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCommunities();
  }, []);

  const handleJoin = async (id) => {
    setJoining(id);
    try {
      const res = await api.post(`/api/communities/${id}/join`);
      setJoinedMsg(res.data.message);
      setTimeout(() => setJoinedMsg(''), 3000);
    } catch (err) {
      console.error('Join failed:', err);
    } finally {
      setJoining(null);
    }
  };

  return (
    <section className="pt-36 pb-32 px-6 relative bg-transparent min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-20">
          <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>Community</div>
          <h1 className={`text-5xl md:text-7xl font-black mb-6 tracking-tighter ${headingColor}`}>
            You're not<br/>learning alone.
          </h1>
          <p className={`text-lg max-w-xl mx-auto font-medium leading-relaxed ${textColor}`}>
            Connect with thousands of learners, share your roadmaps, and grow together.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {channels.map((c, i) => (
            <div key={i} className={`p-8 rounded-[2rem] border backdrop-blur-sm flex flex-col gap-4 transition-all hover:-translate-y-1 ${cardBg}`}>
              <div className={isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}>{c.icon}</div>
              <h3 className={`text-xl font-black tracking-tighter ${headingColor}`}>{c.title}</h3>
              <p className={`text-sm font-medium leading-relaxed flex-1 ${textColor}`}>{c.desc}</p>
              <a href={c.link} target="_blank" rel="noopener noreferrer"
                className={`text-xs font-black uppercase tracking-widest transition-all ${isDarkMode ? 'text-indigo-400 hover:text-white' : 'text-[#27187E] hover:text-[#2872A1]'}`}>
                {c.cta} →
              </a>
            </div>
          ))}
        </div>

        <div className={`p-12 rounded-[2.5rem] border text-center mb-20 ${isDarkMode ? 'bg-slate-900/40 border-white/5' : 'bg-[#27187E]/5 border-[#27187E]/10'}`}>
          <Users size={36} className={`mx-auto mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`} />
          <h2 className={`text-4xl font-black mb-6 tracking-tighter ${headingColor}`}>Platform Communities</h2>
          <p className={`font-medium max-w-lg mx-auto mb-10 ${textColor}`}>
            Discover and join organizations building their own learning ecosystems on Flownotic.
          </p>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin text-indigo-500" size={32} />
            </div>
          ) : communities.length === 0 ? (
            <p className={`italic ${textColor}`}>No public communities available yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              {communities.map(comm => (
                <div key={comm.id} className={`p-6 rounded-[2rem] border flex items-center justify-between ${isDarkMode ? 'bg-slate-900/60 border-white/5' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                      <Building2 size={24} />
                    </div>
                    <div>
                      <h4 className={`font-black tracking-tighter ${headingColor}`}>{comm.name}</h4>
                      <p className={`text-xs ${textColor}`}>@{comm.slug}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleJoin(comm.id)}
                    disabled={joining === comm.id}
                    className={`px-6 py-2 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                      joining === comm.id ? 'opacity-50' : 'hover:scale-105 active:scale-95'
                    } ${isDarkMode ? 'bg-indigo-600 text-white' : 'bg-[#27187E] text-white'}`}
                  >
                    {joining === comm.id ? 'Joining...' : (
                      <span className="flex items-center gap-2">Join <Plus size={14} /></span>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
          
          {joinedMsg && (
            <div className="mt-6 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm font-bold flex items-center justify-center gap-2 animate-in fade-in slide-in-from-top-2">
              <Check size={16} /> {joinedMsg}
            </div>
          )}

          <div className="mt-12 pt-8 border-t border-white/5">
            <p className={`text-sm mb-4 ${textColor}`}>Are you an educator or organization owner?</p>
            <a href="/auth/register-community" className="inline-flex items-center gap-2 text-sm font-black text-indigo-500 hover:text-indigo-400 transition-colors">
              Apply to create a Community <ArrowRight size={16} />
            </a>
          </div>
        </div>

        <div className={`p-12 rounded-[2.5rem] border text-center ${isDarkMode ? 'bg-slate-900/40 border-white/5' : 'bg-[#27187E]/5 border-[#27187E]/10'}`}>
          <Users size={36} className={`mx-auto mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`} />
          <h2 className={`text-3xl font-black mb-3 tracking-tighter ${headingColor}`}>Built together, grown together.</h2>
          <p className={`font-medium max-w-lg mx-auto ${textColor}`}>
            Flownotic is shaped by its users. Every feature request, every bug report, every piece of feedback 
            directly influences what we build next.
          </p>
        </div>
      </div>
    </section>
  );
}
