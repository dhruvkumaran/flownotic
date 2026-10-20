import React from 'react';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

const roadmapItems = [
  { status: 'done', label: 'Shipped', items: ['Interactive Skill Tree Engine', 'AI Advisor (RAG Model)', 'Live Job Scraper', 'Dark / Light Mode', 'Multi-language Support', 'User Authentication & Profiles'] },
  { status: 'progress', label: 'In Progress', items: ['Task Scheduler & Daily Planner', 'Progress Analytics Dashboard', 'Exam Prep Roadmaps (JEE, UPSC, GATE)', 'Mobile Responsive Polish', 'Community Forum Beta'] },
  { status: 'planned', label: 'Planned', items: ['iOS & Android App', 'Peer Study Groups', 'Mentor Matchmaking', 'Integrated Practice Tests', 'Resume Builder Integration', 'Public API'] },
];

const statusConfig = {
  done: { icon: <CheckCircle2 size={16} />, color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  progress: { icon: <Clock size={16} />, color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/20' },
  planned: { icon: <Circle size={16} />, color: 'text-slate-400', bg: 'bg-slate-500/10 border-slate-500/20' },
};

export default function RoadmapPage({ isDarkMode }) {
  const headingColor = isDarkMode ? 'text-white' : 'text-[#27187E]';
  const textColor = isDarkMode ? 'text-slate-400' : 'text-slate-600';
  const cardBg = isDarkMode ? 'bg-slate-900/50 border-white/5' : 'bg-white/80 border-[#27187E]/10';

  return (
    <section className="pt-36 pb-32 px-6 relative bg-transparent min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-20">
          <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>Product Roadmap</div>
          <h1 className={`text-5xl md:text-7xl font-black mb-6 tracking-tighter ${headingColor}`}>
            What we're<br/>building next.
          </h1>
          <p className={`text-lg max-w-xl mx-auto font-medium leading-relaxed ${textColor}`}>
            We build in the open. Here's a live view of what has shipped, what's in progress, and what's coming soon.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {roadmapItems.map((col, i) => {
            const cfg = statusConfig[col.status];
            return (
              <div key={i} className={`p-8 rounded-[2rem] border flex flex-col gap-5 ${cardBg}`}>
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border w-fit text-xs font-black uppercase tracking-widest ${cfg.color} ${cfg.bg}`}>
                  {cfg.icon}{col.label}
                </div>
                <ul className="flex flex-col gap-4">
                  {col.items.map((item, j) => (
                    <li key={j} className={`flex items-start gap-3 text-sm font-medium ${textColor}`}>
                      <span className={`mt-0.5 shrink-0 ${cfg.color}`}>{cfg.icon}</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
