import React from 'react';
import { CheckCircle2, ArrowRight, Briefcase } from 'lucide-react';

export const JobsSection = ({ isDarkMode }) => (
  <section id="jobs" className="py-24 px-6 relative bg-transparent">
    <div className={`max-w-6xl mx-auto rounded-[2.5rem] border p-12 md:p-20 text-center transition-all ${isDarkMode ? 'bg-slate-900/40 border-emerald-500/20' : 'bg-emerald-50 border-emerald-500/20'}`}>
      <Briefcase size={48} className={`mx-auto mb-6 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`} />
      <h2 className={`text-4xl md:text-5xl font-black mb-6 tracking-tighter ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>Live Job Market.</h2>
      <p className={`font-medium max-w-2xl mx-auto mb-8 leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
        Our automated scraping engine continuously monitors the world's top tech boards. 
        It filters and aggregates target opportunities that actively match the precise nodes you've completed in your Skill Tree.
      </p>
      <button className={`inline-flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all hover:-translate-y-1 ${isDarkMode ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-[#27187E]/10 text-[#27187E] hover:bg-[#27187E]/20'}`}>
        View Open Roles <ArrowRight size={16} />
      </button>
    </div>
  </section>
);

export const DocsSection = ({ isDarkMode }) => (
  <section id="docs" className="py-32 px-6 relative bg-transparent">
    <div className="max-w-3xl mx-auto text-center">
      <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>Documentation</div>
      <h2 className={`text-5xl md:text-7xl font-black mb-6 tracking-tighter ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>Docs are<br/>on the way.</h2>
      <p className={`font-medium max-w-xl mx-auto mb-12 leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
        Comprehensive guides, how-to tutorials, and platform walkthroughs for Flownotic are actively being written. 
        Be the first to know when they drop.
      </p>
      <div className={`inline-flex items-center gap-3 px-8 py-4 rounded-2xl border font-bold text-sm transition-all ${isDarkMode ? 'bg-white/5 border-white/10 text-slate-300' : 'bg-[#27187E]/5 border-[#27187E]/20 text-[#27187E]'}`}>
        <span className="relative flex h-2.5 w-2.5">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isDarkMode ? 'bg-indigo-400' : 'bg-[#27187E]'}`}></span>
          <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isDarkMode ? 'bg-indigo-500' : 'bg-[#27187E]'}`}></span>
        </span>
        Actively being written — check back soon
      </div>
    </div>
  </section>
);

export const PricingSection = ({ isDarkMode }) => (
  <section id="pricing" className="py-32 px-6 relative bg-transparent">
    <div className="max-w-3xl mx-auto text-center">
      <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>Pricing</div>
      <h2 className={`text-5xl md:text-7xl font-black mb-16 tracking-tighter ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>Built for Everyone.</h2>
      
      <div className={`p-10 rounded-[2.5rem] border relative overflow-hidden backdrop-blur-md text-center transition-all hover:-translate-y-2 ${isDarkMode ? 'bg-slate-900/50 border-indigo-500/30 shadow-[0_0_50px_-12px_rgba(99,102,241,0.2)] hover:border-indigo-500/60' : 'bg-white/80 border-[#27187E]/20 shadow-xl hover:border-[#27187E]/50'}`}>
        <div className={`absolute top-0 right-0 px-5 py-2 rounded-bl-2xl text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'bg-indigo-500 text-white' : 'bg-[#27187E] text-white'}`}>Most Popular</div>
        <h3 className={`text-2xl font-black mb-2 tracking-tighter ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>Community Edition</h3>
        <div className="flex justify-center items-end gap-1 mb-10">
          <span className={`text-7xl font-black tracking-tighter ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>$0</span>
          <span className={`text-sm font-bold mb-3 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>/ forever</span>
        </div>
        
        <div className="flex flex-col gap-5 mb-12 items-center">
          <div className={`flex items-center gap-3 text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}><CheckCircle2 size={18} className={isDarkMode ? 'text-indigo-400' : 'text-indigo-600'} /> Full Access to Skill Trees</div>
          <div className={`flex items-center gap-3 text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}><CheckCircle2 size={18} className={isDarkMode ? 'text-indigo-400' : 'text-indigo-600'} /> Live Job Market Scraper</div>
          <div className={`flex items-center gap-3 text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}><CheckCircle2 size={18} className={isDarkMode ? 'text-indigo-400' : 'text-indigo-600'} /> Basic AI Advisory</div>
        </div>
        
        <button className={`w-full py-5 rounded-2xl font-black text-lg transition-all shadow-lg active:scale-95 hover:-translate-y-1 ${isDarkMode ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-[#27187E] hover:bg-[#2872A1] text-white'}`}>
          Get Started Free
        </button>
      </div>
    </div>
  </section>
);
