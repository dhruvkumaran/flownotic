import React from 'react';
import { Link } from 'react-router-dom';
import { BrainCircuit, Github, Twitter, Linkedin, Mail } from 'lucide-react';

/**
 * Footer Component - Elegant bottom section
 */
export default function Footer({ isDarkMode }) {
  const textColor = isDarkMode ? 'text-slate-500' : 'text-slate-600';

  return (
    <footer className={`pt-24 pb-12 px-8 border-t transition-colors duration-500 relative overflow-hidden bg-transparent ${
      isDarkMode ? 'border-white/5' : 'border-[#27187E]/10'
    }`}>
      {/* Background glow */}
      <div className={`absolute bottom-0 right-0 w-[500px] h-[300px] blur-[120px] -z-10 ${
        isDarkMode ? 'bg-indigo-500/5' : 'bg-[#27187E]/5'
      }`}></div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
          {/* Brand Column */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-6 group cursor-pointer">
              <div className={`p-2.5 flex items-center justify-center rounded-xl group-hover:-rotate-6 transition-all shadow-lg shadow-indigo-600/30 bg-gradient-to-tr ${isDarkMode ? 'from-indigo-500 to-purple-600' : 'from-[#27187E] to-[#2872A1]'}`}>
                <BrainCircuit className="text-white w-5 h-5" strokeWidth={2.5} />
              </div>
              <span style={{ fontFamily: "'Mercusuar', 'Dancing Script', cursive" }} className={`text-3xl pr-2 pb-1 font-bold tracking-normal transition-colors ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>Flownotic</span>
            </Link>
            <p className={`${textColor} text-sm leading-relaxed mb-8 font-medium`}>
              The ultimate career launchpad for students, exam aspirants, and professionals. Plot your path, 
              master your skills, and own your future.
            </p>
            <div className="flex gap-4">
              <SocialIcon href="https://github.com" icon={<Github size={18} />} isDarkMode={isDarkMode} />
              <SocialIcon href="https://twitter.com" icon={<Twitter size={18} />} isDarkMode={isDarkMode} />
              <SocialIcon href="https://linkedin.com" icon={<Linkedin size={18} />} isDarkMode={isDarkMode} />
            </div>
          </div>

          {/* Links Columns */}
          <FooterSection 
            title="Product" 
            links={[
              { label: 'Ecosystem', to: '/features' },
              { label: 'Skill Trees', to: '/roadmap' },
              { label: 'Job Market', to: '/jobs' },
              { label: 'Pricing', to: '/pricing' },
            ]} 
            isDarkMode={isDarkMode}
          />
          <FooterSection 
            title="Resources" 
            links={[
              { label: 'Documentation', to: '/docs' },
              { label: 'Community', to: '/community' },
              { label: 'Support', to: '/support' },
              { label: 'Product Roadmap', to: '/product-roadmap' },
            ]} 
            isDarkMode={isDarkMode}
          />
          <FooterSection 
            title="Company" 
            links={[
              { label: 'About Us', to: '/about' },
              { label: 'Privacy Policy', to: '/legal' },
              { label: 'Terms of Service', to: '/legal' },
            ]} 
            isDarkMode={isDarkMode}
          />
        </div>

        {/* Bottom bar */}
        <div className={`pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-6 ${
          isDarkMode ? 'border-white/5' : 'border-[#27187E]/10'
        }`}>
          <p className="text-slate-500 text-[10px] font-black tracking-[0.2em] uppercase">
            © 2026 Flownotic Inc. All Rights Reserved.
          </p>
          <a href="mailto:support@flownotic.io" className={`flex items-center gap-2 text-xs font-bold px-5 py-2.5 rounded-full border transition-all hover:scale-105 ${
            isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-[#27187E]/5 border-[#27187E]/10 text-[#27187E]'
          }`}>
            <Mail size={14} className={isDarkMode ? "text-indigo-400" : "text-[#2872A1]"} />
            <span>support@flownotic.io</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

const FooterSection = ({ title, links, isDarkMode }) => {
  const headingColor = isDarkMode ? 'text-white' : 'text-[#27187E]';
  const linkColor = isDarkMode ? 'text-slate-500 hover:text-white' : 'text-slate-500 hover:text-[#27187E]';

  return (
    <div className="flex flex-col gap-6">
      <h4 className={`${headingColor} font-black text-[10px] uppercase tracking-[0.2em]`}>{title}</h4>
      <ul className="flex flex-col gap-4">
        {links.map((link, i) => (
          <li key={i}>
            <Link to={link.to} className={`${linkColor} transition-colors text-[13px] font-bold`}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

const SocialIcon = ({ href, icon, isDarkMode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
    isDarkMode ? 'bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-slate-800' : 'bg-white border border-[#27187E]/10 shadow-sm text-slate-500 hover:text-[#27187E] hover:border-[#27187E]/30'
  }`}>
    {icon}
  </a>
);
