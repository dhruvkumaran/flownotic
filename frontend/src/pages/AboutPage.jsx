import React from 'react';
import { BrainCircuit, Target, Users, Zap } from 'lucide-react';

export default function AboutPage({ isDarkMode }) {
  const headingColor = isDarkMode ? 'text-white' : 'text-[#27187E]';
  const textColor = isDarkMode ? 'text-slate-400' : 'text-slate-600';
  const cardBg = isDarkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white/80 border-[#27187E]/10';

  return (
    <section className="pt-36 pb-32 px-6 relative bg-transparent min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-24">
          <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>About Us</div>
          <h1 className={`text-5xl md:text-7xl font-black mb-6 tracking-tighter ${headingColor}`}>
            We're building<br/>the future of learning.
          </h1>
          <p className={`text-lg max-w-2xl mx-auto font-medium leading-relaxed ${textColor}`}>
            Flownotic was born from a simple belief — that every person deserves a clear, structured, and visual pathway to their goals. 
            Whether you are a student preparing for exams, a professional switching careers, or an aspirant navigating entrance tests, 
            we built Flownotic to be your intelligent guide.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {[
            { icon: <Target size={28} />, title: 'Our Mission', desc: 'To democratize structured learning and career planning for every type of learner — regardless of background, field, or geography.' },
            { icon: <BrainCircuit size={28} />, title: 'Our Vision', desc: 'A world where no one feels lost on their journey. Where every learner has an intelligent co-pilot helping them navigate toward success.' },
            { icon: <Users size={28} />, title: 'Who We Serve', desc: 'School students, entrance exam aspirants, undergraduates, job seekers, and working professionals. Flownotic is built for everyone.' },
          ].map((item, i) => (
            <div key={i} className={`p-8 rounded-[2rem] border backdrop-blur-sm transition-all hover:-translate-y-1 ${cardBg}`}>
              <div className={`mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>{item.icon}</div>
              <h3 className={`text-xl font-black mb-3 tracking-tighter ${headingColor}`}>{item.title}</h3>
              <p className={`text-sm leading-relaxed font-medium ${textColor}`}>{item.desc}</p>
            </div>
          ))}
        </div>

        <div className={`p-12 rounded-[2.5rem] border text-center ${isDarkMode ? 'bg-indigo-900/20 border-indigo-500/20' : 'bg-[#27187E]/5 border-[#27187E]/15'}`}>
          <Zap size={36} className={`mx-auto mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`} />
          <h2 className={`text-3xl font-black mb-4 tracking-tighter ${headingColor}`}>Built with purpose, not profit.</h2>
          <p className={`font-medium max-w-xl mx-auto ${textColor}`}>
            Flownotic started as a passion project and remains driven by a commitment to accessibility. 
            Our core platform is free, forever — because great guidance should never be gated.
          </p>
        </div>
      </div>
    </section>
  );
}
