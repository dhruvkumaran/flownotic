import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, Database, PlayCircle, ChevronLeft, ChevronRight,
  TrendingUp, Zap, ArrowRight, Brain, BookOpen, Target
} from 'lucide-react';
import SkillTree from './SkillTree';
import { domainTrees } from '../data/domainTrees';

// ─── Domain Carousel ───────────────────────────────────────────────────────
function DomainCarousel({ isDarkMode }) {
  const [active, setActive] = useState(0);
  const [animating, setAnimating] = useState(false);

  const go = (dir) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setActive((prev) => (prev + dir + domainTrees.length) % domainTrees.length);
      setAnimating(false);
    }, 220);
  };

  useEffect(() => {
    const t = setInterval(() => go(1), 6000);
    return () => clearInterval(t);
  }, []);

  const domain = domainTrees[active];

  return (
    <div className="w-full">
      {/* Section Heading */}
      <div className="text-center mb-8">
        <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-3 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>
          Interactive Skill Trees
        </div>
        <h2 className={`text-3xl md:text-4xl font-black tracking-tighter mb-2 ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>
          Your path, for every goal.
        </h2>
        <p className={`text-sm font-medium mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
          Flownotic builds structured visual roadmaps for every domain — not just tech.
        </p>
        <p className={`text-xs font-bold italic ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
          ✦ These are sample roadmaps — you can build, customize and track your own inside the workspace.
        </p>
      </div>

      {/* Domain Tabs */}
      <div className="flex flex-wrap justify-center gap-2 mb-6">
        {domainTrees.map((d, i) => (
          <button
            key={i}
            onClick={() => { setAnimating(true); setTimeout(() => { setActive(i); setAnimating(false); }, 200); }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              i === active
                ? (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-[#27187E] text-white')
                : (isDarkMode ? 'bg-white/5 text-slate-400 hover:text-white' : 'bg-[#27187E]/5 text-slate-500 hover:text-[#27187E]')
            }`}
          >
            {d.emoji} {d.label}
          </button>
        ))}
      </div>

      {/* Skill Tree Preview Box */}
      <div className={`relative mx-4 md:mx-0 p-2 border rounded-[2.5rem] backdrop-blur-sm transition-all duration-700 ${
        isDarkMode
          ? 'bg-white/5 border-white/10 shadow-[0_0_50px_-12px_rgba(99,102,241,0.2)] hover:border-indigo-500/40'
          : 'bg-[#CBDDE9]/50 border-[#27187E]/20 shadow-[-10px_30px_70px_-15px_rgba(39,24,126,0.25)] hover:border-[#27187E]/40'
      }`}>
        {/* Nav arrows */}
        <button onClick={() => go(-1)} className={`absolute left-4 top-1/2 -translate-y-1/2 z-40 p-2 rounded-full backdrop-blur-md transition-all hover:scale-110 ${isDarkMode ? 'bg-white/10 text-white' : 'bg-white/80 text-[#27187E] shadow'}`}>
          <ChevronLeft size={20} />
        </button>
        <button onClick={() => go(1)} className={`absolute right-4 top-1/2 -translate-y-1/2 z-40 p-2 rounded-full backdrop-blur-md transition-all hover:scale-110 ${isDarkMode ? 'bg-white/10 text-white' : 'bg-white/80 text-[#27187E] shadow'}`}>
          <ChevronRight size={20} />
        </button>

        <div className={`h-[460px] w-full rounded-[2rem] overflow-hidden relative shadow-inner transition-opacity duration-300 ${animating ? 'opacity-0' : 'opacity-100'}`}>
          <SkillTree nodes={domain.nodes} edges={domain.edges} isDarkMode={isDarkMode} />

          {/* Bottom fade */}
          <div className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent opacity-30 pointer-events-none ${isDarkMode ? 'from-[#020617]' : 'from-[#F7F7FF]'}`} />

          {/* AI Advisor pill — top right */}
          <div className={`absolute right-4 top-4 px-5 py-3 backdrop-blur-md border rounded-2xl shadow-2xl z-30 ${isDarkMode ? 'bg-slate-900/90 border-white/10' : 'bg-white/95 border-[#27187E]/20'}`}>
            <div className="flex items-center gap-3">
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </div>
              <div>
                <div className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>AI Advisor</div>
                <div className={`text-xs font-bold mt-0.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Online & Analyzing</div>
              </div>
            </div>
          </div>

          {/* Live Market pill — bottom right */}
          <div className={`absolute right-4 bottom-4 px-5 py-3 backdrop-blur-md border rounded-2xl shadow-2xl z-30 ${isDarkMode ? 'bg-indigo-900/90 border-indigo-500/30' : 'bg-[#27187E]/90 border-[#27187E]'}`}>
            <div className="text-[10px] font-black uppercase tracking-widest text-[#CBDDE9]/80">Live Market</div>
            <div className="text-xs font-bold mt-0.5 text-white flex items-center gap-2">
              Syncing Roles... <Database size={12} className="animate-bounce" />
            </div>
          </div>
        </div>

        {/* Dot indicators */}
        <div className="flex justify-center gap-2 mt-4 mb-1">
          {domainTrees.map((_, i) => (
            <button key={i} onClick={() => setActive(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? (isDarkMode ? 'bg-indigo-400 w-6' : 'bg-[#27187E] w-6') : (isDarkMode ? 'bg-white/20 w-1.5' : 'bg-[#27187E]/20 w-1.5')}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Why Flownotic ────────────────────────────────────────────────────────
function WhyFlownotic({ isDarkMode }) {
  const pillars = [
    {
      icon: <Target size={26} />,
      color: 'indigo',
      title: 'Goal-First Design',
      desc: 'Everything starts with where you want to go. Set your destination, and Flownotic builds the map backward from there.'
    },
    {
      icon: <Brain size={26} />,
      color: 'violet',
      title: 'AI That Understands You',
      desc: 'Our advisor reads your actual roadmap state and the live job market together — not generic advice, but real-time context-aware guidance.'
    },
    {
      icon: <BookOpen size={26} />,
      color: 'emerald',
      title: 'For Every Learner',
      desc: 'School student, exam aspirant, undergrad, or working professional — Flownotic builds paths for every kind of goal, not just tech careers.'
    },
    {
      icon: <Zap size={26} />,
      color: 'amber',
      title: 'Free, Forever.',
      desc: 'Great guidance should never be locked behind a paywall. Our core platform is completely free — no trials, no hidden fees, no limits.'
    },
  ];

  const colorMap = {
    indigo: { bg: 'bg-indigo-500/10', text: isDarkMode ? 'text-indigo-400' : 'text-indigo-600', border: 'border-indigo-500/20' },
    violet: { bg: 'bg-violet-500/10', text: isDarkMode ? 'text-violet-400' : 'text-violet-600', border: 'border-violet-500/20' },
    emerald: { bg: 'bg-emerald-500/10', text: isDarkMode ? 'text-emerald-400' : 'text-emerald-600', border: 'border-emerald-500/20' },
    amber:  { bg: 'bg-amber-500/10',  text: isDarkMode ? 'text-amber-400'  : 'text-amber-600',  border: 'border-amber-500/20'  },
  };

  return (
    <section className="py-24 px-6 bg-transparent">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>Why Flownotic</div>
          <h2 className={`text-4xl md:text-5xl font-black tracking-tighter ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>
            Built different.<br className="hidden md:block" /> Purposefully so.
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((p, i) => {
            const c = colorMap[p.color];
            return (
              <div key={i} className={`flex gap-5 p-8 rounded-[2rem] border transition-all hover:-translate-y-1 ${
                isDarkMode ? 'bg-slate-900/50 border-white/5 hover:border-white/10' : 'bg-white/70 border-[#27187E]/10 shadow-md hover:shadow-xl'
              }`}>
                <div className={`shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center border ${c.bg} ${c.border}`}>
                  <span className={c.text}>{p.icon}</span>
                </div>
                <div>
                  <h3 className={`text-lg font-black mb-2 tracking-tight ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>{p.title}</h3>
                  <p className={`text-sm font-medium leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── How It Works ──────────────────────────────────────────────────────────
function HowItWorks({ isDarkMode }) {
  const steps = [
    { num: '01', icon: <Target size={28} />, title: 'Set your goal', desc: 'Choose your target — a career, an exam, or a skill. Flownotic builds a structured visual tree tailored to your specific destination.' },
    { num: '02', icon: <Brain size={28} />, title: 'Follow your tree', desc: 'Navigate through nodes at your own pace. Mark topics as completed, track your in-progress work, and watch your path unfold.' },
    { num: '03', icon: <TrendingUp size={28} />, title: 'Get matched to roles', desc: 'As you complete nodes, our live job engine continuously surfaces roles that match exactly where you are in your roadmap today.' },
  ];
  return (
    <section className="py-24 px-6 bg-transparent">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>How it Works</div>
          <h2 className={`text-4xl md:text-5xl font-black tracking-tighter ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>Three steps to clarity.</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((s, i) => (
            <div key={i} className={`relative p-8 rounded-[2rem] border group transition-all hover:-translate-y-1 ${isDarkMode ? 'bg-slate-900/50 border-white/5 hover:border-indigo-500/30' : 'bg-white/70 border-[#27187E]/10 shadow-lg hover:border-[#27187E]/30'}`}>
              <div className={`text-7xl font-black tracking-tighter leading-none mb-6 select-none ${isDarkMode ? 'text-white/5' : 'text-[#27187E]/5'}`}>{s.num}</div>
              <div className={`mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>{s.icon}</div>
              <h3 className={`text-xl font-black mb-3 tracking-tight ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>{s.title}</h3>
              <p className={`text-sm font-medium leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA Banner ────────────────────────────────────────────────────────────
function CtaBanner({ onEnterApp, isDarkMode }) {
  return (
    <section className="py-24 px-6 bg-transparent">
      <div className={`max-w-4xl mx-auto text-center p-16 rounded-[3rem] border relative overflow-hidden ${
        isDarkMode
          ? 'bg-indigo-900/20 border-indigo-500/20 shadow-[0_0_80px_-20px_rgba(99,102,241,0.3)]'
          : 'bg-[#27187E]/5 border-[#27187E]/15 shadow-2xl'
      }`}>
        <div className={`absolute inset-0 rounded-[3rem] opacity-5 pointer-events-none ${isDarkMode ? 'bg-indigo-500' : 'bg-[#27187E]'}`} />
        <Sparkles size={40} className={`mx-auto mb-6 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`} />
        <h2 className={`text-4xl md:text-6xl font-black mb-6 tracking-tighter ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>
          Your path starts here.<br/>Right now.
        </h2>
        <p className={`text-base font-medium mb-10 max-w-md mx-auto leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
          Free to start. No credit card. No clutter. Just a clear, structured, intelligent map to your next milestone.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={onEnterApp} className={`px-10 py-4 font-black rounded-2xl text-lg transition-all shadow-xl hover:-translate-y-1 active:scale-95 ${isDarkMode ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-[#27187E] hover:bg-[#2872A1] text-white'}`}>
            Launch Workspace
          </button>
          <Link to="/features" className={`px-10 py-4 font-black border rounded-2xl text-lg transition-all flex items-center justify-center gap-2 hover:-translate-y-1 ${isDarkMode ? 'border-white/10 text-white hover:bg-white/5' : 'border-[#27187E]/20 text-[#27187E] hover:bg-[#27187E]/5'}`}>
            Explore Features <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── Hero (default export) ─────────────────────────────────────────────────
export default function Hero({ onEnterApp, isDarkMode, domainTrees, SkillTree }) {
  const [textIndex, setTextIndex] = useState(0);
  const cycleTexts = ['Optimize your tasks.', 'Automated roadmaps.', 'Live job crawlers.', 'Task scheduling.', 'Log your progress.'];

  useEffect(() => {
    const interval = setInterval(() => setTextIndex((p) => (p + 1) % cycleTexts.length), 2800);
    return () => clearInterval(interval);
  }, []);

  const badgeColor = isDarkMode ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300' : 'bg-[#27187E]/10 border-[#27187E]/20 text-[#27187E]';
  const headingColor = isDarkMode ? 'text-white' : 'text-[#27187E]';
  const subtextColor = isDarkMode ? 'text-slate-400' : 'text-slate-600';
  const btnColor = isDarkMode ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30' : 'bg-[#27187E] hover:bg-[#2872A1] text-white shadow-[#27187E]/20';
  const secondaryBtnColor = isDarkMode ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white' : 'bg-[#27187E]/5 border-[#27187E]/20 hover:bg-[#27187E]/10 text-[#27187E]';

  return (
    <>
      {/* ── Hero Intro ── */}
      <section className="pt-28 pb-12 px-6 relative overflow-hidden bg-transparent">
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] blur-[150px] rounded-full -z-10 animate-pulse ${isDarkMode ? 'bg-indigo-500/10' : 'bg-[#27187E]/5'}`} />
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <div className={`inline-flex items-center gap-2 border px-4 py-1.5 rounded-full text-[10px] font-black mb-10 tracking-[0.2em] uppercase ${badgeColor}`}>
            <Sparkles size={14} className="animate-pulse" /> Built for the Next Generation
          </div>
          <h1 className={`text-6xl md:text-8xl font-black mb-8 tracking-tighter leading-[0.95] ${headingColor}`}>
            Master your path. <br className="hidden md:block" />
            <span className={`text-transparent bg-clip-text transition-opacity duration-500 bg-gradient-to-r ${isDarkMode ? 'from-indigo-400 via-purple-400 to-blue-400' : 'from-[#27187E] via-indigo-800 to-purple-800'}`} key={textIndex}>
              {cycleTexts[textIndex]}
            </span>
          </h1>
          <p className={`text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed font-medium ${subtextColor}`}>
            The visual career launchpad for students, aspirants, and professionals. From interactive skill trees to real-time job scraping and AI mentorship.
          </p>
          <div className="flex flex-col sm:flex-row gap-5 justify-center">
            <button onClick={onEnterApp} className={`px-10 py-5 font-black rounded-2xl text-lg transition-all flex items-center justify-center shadow-xl hover:-translate-y-1 hover:shadow-2xl active:scale-95 z-20 ${btnColor}`}>
              Launch Workspace
            </button>
            <button className={`px-10 py-5 font-black border rounded-2xl text-lg transition-all flex items-center justify-center gap-3 backdrop-blur-sm shadow-lg hover:-translate-y-1 hover:shadow-xl active:scale-95 z-20 ${secondaryBtnColor}`}>
              <PlayCircle size={20} /> Watch Demo
            </button>
          </div>
        </div>
      </section>

      {/* ── Domain Carousel ── */}
      <section className="pb-20 px-6 bg-transparent">
        <div className="max-w-5xl mx-auto">
          <DomainCarousel isDarkMode={isDarkMode} />
        </div>
      </section>

      {/* ── Why Flownotic ── */}
      <WhyFlownotic isDarkMode={isDarkMode} />

      {/* ── How It Works ── */}
      <HowItWorks isDarkMode={isDarkMode} />

      {/* ── CTA Banner ── */}
      <CtaBanner onEnterApp={onEnterApp} isDarkMode={isDarkMode} />
    </>
  );
}
