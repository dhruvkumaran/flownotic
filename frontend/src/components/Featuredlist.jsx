import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GitBranch, Briefcase, MessageSquare, BrainCircuit,
  Search, CalendarCheck, ClipboardList, BookOpen,
  ArrowRight, ChevronRight, Zap
} from 'lucide-react';

const services = [
  {
    icon: GitBranch,
    color: 'indigo',
    tag: 'Core Feature',
    title: 'Skill Tree Engine',
    tagline: 'Your journey, visualized.',
    desc: 'Interactive, node-based roadmaps that visually map your learning path from fundamentals to mastery. Mark nodes as completed, in-progress, or locked — and watch your path unfold in real time.',
    bullets: ['Custom roadmaps for any domain', 'Progress tracking at every node', 'Visual dependency mapping', 'Shareable skill profiles'],
    to: '/roadmap',
    cta: 'Explore Skill Trees',
  },
  {
    icon: Search,
    color: 'emerald',
    tag: 'Automation',
    title: 'Live Job Scraper',
    tagline: 'Opportunities, filtered for you.',
    desc: 'Our automated engine continuously scans thousands of job listings across top platforms and surfaces only the ones that match your current skill set — so you apply with confidence, never guesswork.',
    bullets: ['Real-time role aggregation', 'Skill-matched filtering', 'Role descriptions & company data', 'Daily refresh cycle'],
    to: '/jobs',
    cta: 'Browse Open Roles',
  },
  {
    icon: MessageSquare,
    color: 'blue',
    tag: 'AI Powered',
    title: 'AI Career Advisor',
    tagline: 'Your personal mentor, always on.',
    desc: 'A context-aware AI advisor trained to understand your progress, your gaps, and the live market simultaneously. Ask it anything — from what to study next to how to prepare for a specific role.',
    bullets: ['RAG-powered contextual advice', 'Aware of your Skill Tree state', 'Integrates live job insights', 'Natural language chat interface'],
    to: '/',
    cta: 'Launch Advisor',
  },
  {
    icon: CalendarCheck,
    color: 'amber',
    tag: 'Coming Soon',
    title: 'Task Scheduler',
    tagline: 'Turn plans into daily action.',
    desc: 'Break down your roadmap into daily, weekly, and monthly tasks with intelligent scheduling. Your goals become structured, time-bound commitments — not distant dreams.',
    bullets: ['Smart daily task generation', 'Calendar sync integration', 'Study streak tracking', 'Deadline reminders'],
    to: '/product-roadmap',
    cta: 'See Roadmap',
  },
  {
    icon: ClipboardList,
    color: 'rose',
    tag: 'Coming Soon',
    title: 'Task Logger',
    tagline: 'Track what you actually did.',
    desc: 'Log your day, capture what you learned, and maintain an ongoing record of your growth. Every entry maps back to a node in your Skill Tree, building your proof of progress.',
    bullets: ['Daily learning journal', 'Auto-tagged to Skill Tree nodes', 'Reflection prompts', 'Export progress summary'],
    to: '/product-roadmap',
    cta: 'See Roadmap',
  },
  {
    icon: BookOpen,
    color: 'violet',
    tag: 'Coming Soon',
    title: 'Exam Prep Paths',
    tagline: 'Structured paths for every exam.',
    desc: 'Dedicated roadmaps for entrance exams like JEE, UPSC, GATE, NEET, and more. Each path is curated by subject experts and aligned to official syllabi — so you never miss a topic.',
    bullets: ['JEE, UPSC, GATE, NEET & more', 'Syllabus-aligned topic trees', 'Practice resource links', 'Exam countdown tracking'],
    to: '/product-roadmap',
    cta: 'See Roadmap',
  },
];

const colorMap = {
  indigo: {
    glow: 'bg-indigo-500',
    tag: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    icon: 'text-indigo-500',
    iconBg: 'bg-indigo-500/10',
    border: 'hover:border-indigo-500/40',
    cta: 'text-indigo-500 hover:text-indigo-400 group-hover:text-indigo-400',
    ctaDark: 'text-indigo-400',
  },
  emerald: {
    glow: 'bg-emerald-500',
    tag: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    icon: 'text-emerald-600',
    iconBg: 'bg-emerald-500/10',
    border: 'hover:border-emerald-500/40',
    cta: 'text-emerald-600 hover:text-emerald-500',
    ctaDark: 'text-emerald-400',
  },
  blue: {
    glow: 'bg-blue-500',
    tag: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    icon: 'text-blue-600',
    iconBg: 'bg-blue-500/10',
    border: 'hover:border-blue-500/40',
    cta: 'text-blue-600 hover:text-blue-500',
    ctaDark: 'text-blue-400',
  },
  amber: {
    glow: 'bg-amber-500',
    tag: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    icon: 'text-amber-600',
    iconBg: 'bg-amber-500/10',
    border: 'hover:border-amber-500/40',
    cta: 'text-amber-600 hover:text-amber-500',
    ctaDark: 'text-amber-400',
  },
  rose: {
    glow: 'bg-rose-500',
    tag: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    icon: 'text-rose-600',
    iconBg: 'bg-rose-500/10',
    border: 'hover:border-rose-500/40',
    cta: 'text-rose-600 hover:text-rose-500',
    ctaDark: 'text-rose-400',
  },
  violet: {
    glow: 'bg-violet-500',
    tag: 'bg-violet-500/10 text-violet-600 border-violet-500/20',
    icon: 'text-violet-600',
    iconBg: 'bg-violet-500/10',
    border: 'hover:border-violet-500/40',
    cta: 'text-violet-600 hover:text-violet-500',
    ctaDark: 'text-violet-400',
  },
};

const ServiceCard = ({ service, isDarkMode }) => {
  const c = colorMap[service.color];
  const Icon = service.icon;
  return (
    <div className={`group relative flex flex-col p-8 rounded-[2rem] border overflow-hidden transition-all duration-500 hover:-translate-y-1 ${
      isDarkMode
        ? `bg-slate-900/50 border-white/5 ${c.border}`
        : `bg-white/70 border-[#27187E]/10 ${c.border} shadow-lg`
    }`}>
      {/* Glow blob */}
      <div className={`absolute -top-10 -right-10 w-32 h-32 blur-[70px] opacity-0 group-hover:opacity-20 transition-opacity duration-500 ${c.glow}`} />

      {/* Tag */}
      <div className={`mb-6 flex items-center gap-3`}>
        <span className={`text-[9px] font-black uppercase tracking-[0.3em] px-3 py-1 rounded-full border ${c.tag}`}>{service.tag}</span>
      </div>

      {/* Icon */}
      <div className={`mb-5 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 ${c.iconBg}`}>
        <Icon size={26} className={isDarkMode ? c.ctaDark : c.icon} strokeWidth={2} />
      </div>

      {/* Text */}
      <h3 className={`text-xl font-black mb-1 tracking-tight ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>{service.title}</h3>
      <p className={`text-xs font-black uppercase tracking-widest mb-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{service.tagline}</p>
      <p className={`text-sm font-medium leading-relaxed mb-6 flex-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{service.desc}</p>

      {/* Bullets */}
      <ul className="flex flex-col gap-2 mb-8">
        {service.bullets.map((b, i) => (
          <li key={i} className={`flex items-center gap-2 text-xs font-bold ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
            <Zap size={12} className={isDarkMode ? c.ctaDark : c.icon} />
            {b}
          </li>
        ))}
      </ul>

      {/* CTA */}
      <Link to={service.to} className={`flex items-center gap-1.5 text-xs font-black uppercase tracking-widest transition-all group-hover:gap-3 ${isDarkMode ? c.ctaDark : c.cta}`}>
        {service.cta} <ChevronRight size={14} />
      </Link>
    </div>
  );
};

export default function Featuredlist({ isDarkMode }) {
  const live = services.filter(s => s.tag !== 'Coming Soon');
  const coming = services.filter(s => s.tag === 'Coming Soon');

  return (
    <section id="features" className="py-32 px-6 relative bg-transparent">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center mb-20">
          <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>Our Ecosystem</div>
          <h2 className={`text-4xl md:text-6xl font-black mb-6 tracking-tighter ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>
            Everything you need<br className="hidden md:block" /> to reach your goals.
          </h2>
          <p className={`max-w-2xl mx-auto font-medium text-base leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Flownotic combines intelligent roadmapping, live job market data, and AI mentorship 
            into one unified platform — built for every type of learner and goal.
          </p>
        </div>

        {/* Live Services */}
        <div className={`text-[9px] font-black uppercase tracking-[0.4em] mb-6 flex items-center gap-3 ${isDarkMode ? 'text-emerald-500' : 'text-emerald-600'}`}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          Live & Available Now
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {live.map((s, i) => <ServiceCard key={i} service={s} isDarkMode={isDarkMode} />)}
        </div>

        {/* Coming Soon */}
        <div className={`text-[9px] font-black uppercase tracking-[0.4em] mb-6 flex items-center gap-3 ${isDarkMode ? 'text-amber-500' : 'text-amber-600'}`}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          Shipping Soon
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {coming.map((s, i) => <ServiceCard key={i} service={s} isDarkMode={isDarkMode} />)}
        </div>

      </div>
    </section>
  );
}
