import React, { useState } from 'react';
import { Mail, MessageCircle, BookOpen, ChevronDown, ChevronUp, Send, CheckCircle2 } from 'lucide-react';

const faqs = [
  { q: 'How do I get started with Flownotic?', a: 'Simply create a free account, choose your learning goal or career path, and Flownotic will generate a personalized Skill Tree roadmap for you. You can then track progress, get AI guidance, and explore live job opportunities.' },
  { q: 'Is Flownotic completely free?', a: 'Yes! The core Flownotic platform — including Skill Trees, Live Job Scraper, and Basic AI Advisor — is free forever. We believe guidance should never be gated behind a paywall.' },
  { q: 'Can I use Flownotic for exam preparation (JEE, UPSC, GATE, etc.)?', a: 'Absolutely. Flownotic is designed for all types of learners. Exam-specific roadmaps and structured preparation paths are actively being built and will be available shortly.' },
  { q: 'How does the AI Advisor work?', a: "The AI Advisor is built on a Retrieval-Augmented Generation (RAG) architecture. It has real-time access to your roadmap's current state and the live job market, allowing it to offer high-context, personalized career and learning advice." },
  { q: 'How do I report a bug or suggest a feature?', a: 'You can report bugs and suggest features via our GitHub Discussions page or by emailing support@flownotic.io. We actively read and respond to all submissions.' },
  { q: 'I forgot my password. What should I do?', a: 'We are currently building a password reset flow. In the meantime, please email support@flownotic.io with your registered email address and we will resolve it manually within 24 hours.' },
];

function FaqItem({ q, a, isDarkMode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border rounded-2xl overflow-hidden transition-all ${isDarkMode ? 'border-white/10 bg-slate-900/40' : 'border-[#27187E]/10 bg-white/70'}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between gap-4 px-7 py-5 text-left">
        <span className={`text-sm font-black ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>{q}</span>
        {open ? <ChevronUp size={18} className="shrink-0 text-slate-400" /> : <ChevronDown size={18} className="shrink-0 text-slate-400" />}
      </button>
      {open && (
        <div className={`px-7 pb-6 text-sm font-medium leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{a}</div>
      )}
    </div>
  );
}

export default function SupportPage({ isDarkMode }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const headingColor = isDarkMode ? 'text-white' : 'text-[#27187E]';
  const textColor = isDarkMode ? 'text-slate-400' : 'text-slate-600';
  const inputCls = `w-full px-5 py-3.5 rounded-xl border text-sm font-medium outline-none transition-all focus:ring-2 ${isDarkMode ? 'bg-slate-900/60 border-white/10 text-white placeholder:text-slate-600 focus:ring-indigo-500/30 focus:border-indigo-500/40' : 'bg-white border-[#27187E]/15 text-slate-900 placeholder:text-slate-400 focus:ring-[#27187E]/20 focus:border-[#27187E]/40'}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    // In production this would send to a backend endpoint
    setSubmitted(true);
  };

  return (
    <section className="pt-36 pb-32 px-6 relative bg-transparent min-h-screen">
      <div className="max-w-5xl mx-auto">

        {/* Hero */}
        <div className="text-center mb-20">
          <div className={`font-black text-[10px] uppercase tracking-[0.4em] mb-4 ${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>Support</div>
          <h1 className={`text-5xl md:text-7xl font-black mb-6 tracking-tighter ${headingColor}`}>
            How can we<br/>help you?
          </h1>
          <p className={`text-lg max-w-xl mx-auto font-medium leading-relaxed ${textColor}`}>
            Browse our FAQs or send us a message directly. We read every single one.
          </p>
        </div>

        {/* Quick Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {[
            { icon: <Mail size={24} />, title: 'Email Us', desc: 'Reach us anytime for account or billing queries.', link: 'mailto:support@flownotic.io', cta: 'support@flownotic.io' },
            { icon: <MessageCircle size={24} />, title: 'Community Chat', desc: 'Ask questions and get peer answers in our Discord.', link: '/community', cta: 'Join Discord →' },
            { icon: <BookOpen size={24} />, title: 'Documentation', desc: 'Step-by-step guides and platform walkthroughs.', link: '/docs', cta: 'View Docs →' },
          ].map((card, i) => (
            <a key={i} href={card.link} className={`group p-7 rounded-[1.5rem] border flex flex-col gap-3 transition-all hover:-translate-y-1 ${isDarkMode ? 'bg-slate-900/50 border-white/10 hover:border-indigo-500/30' : 'bg-white/70 border-[#27187E]/10 hover:border-[#27187E]/30'}`}>
              <div className={`${isDarkMode ? 'text-indigo-400' : 'text-[#27187E]'}`}>{card.icon}</div>
              <h3 className={`text-base font-black tracking-tight ${headingColor}`}>{card.title}</h3>
              <p className={`text-sm font-medium leading-snug flex-1 ${textColor}`}>{card.desc}</p>
              <span className={`text-xs font-black uppercase tracking-widest transition-all group-hover:gap-2 ${isDarkMode ? 'text-indigo-400 group-hover:text-white' : 'text-[#27187E] group-hover:text-[#2872A1]'}`}>{card.cta}</span>
            </a>
          ))}
        </div>

        {/* FAQ */}
        <div className="mb-24">
          <h2 className={`text-3xl font-black mb-10 tracking-tighter ${headingColor}`}>Frequently Asked Questions</h2>
          <div className="flex flex-col gap-4">
            {faqs.map((faq, i) => <FaqItem key={i} q={faq.q} a={faq.a} isDarkMode={isDarkMode} />)}
          </div>
        </div>

        {/* Contact Form */}
        <div className={`p-10 md:p-14 rounded-[2.5rem] border ${isDarkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white/80 border-[#27187E]/10 shadow-xl'}`}>
          <h2 className={`text-3xl font-black mb-2 tracking-tighter ${headingColor}`}>Still need help?</h2>
          <p className={`text-sm font-medium mb-10 ${textColor}`}>Fill out the form below and we'll get back to you within 24 hours.</p>

          {submitted ? (
            <div className="flex flex-col items-center gap-4 py-12 text-center">
              <CheckCircle2 size={48} className="text-emerald-500" />
              <p className={`text-xl font-black tracking-tight ${headingColor}`}>Message received!</p>
              <p className={`text-sm font-medium ${textColor}`}>We'll respond to your email within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <input required className={inputCls} placeholder="Your Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                <input required type="email" className={inputCls} placeholder="Email Address" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <input required className={inputCls} placeholder="Subject" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
              <textarea required rows={5} className={`${inputCls} resize-none`} placeholder="Describe your issue or question..." value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
              <button type="submit" className={`self-end flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-xl hover:-translate-y-1 active:scale-95 ${isDarkMode ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30' : 'bg-[#27187E] hover:bg-[#2872A1] text-white shadow-[#27187E]/20'}`}>
                Send Message <Send size={16} />
              </button>
            </form>
          )}
        </div>

      </div>
    </section>
  );
}
