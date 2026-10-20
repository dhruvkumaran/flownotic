import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrainCircuit, Menu, X, ArrowRight, Sun, Moon, Globe, User, LayoutDashboard, Crown, Settings, LogOut } from 'lucide-react';

/**
 * Navbar Component
 */
export default function Navbar({ onEnterApp, onLoginClick, onLogout, isWorkspace, isDarkMode, toggleDarkMode, isAuthenticated, user }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isGlobalOpen, setIsGlobalOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [brandText, setBrandText] = useState("");
  const fullText = "Flownotic";
  
  useEffect(() => {
    let timer;
    if (brandText.length < fullText.length) {
      timer = setTimeout(() => {
        setBrandText(fullText.slice(0, brandText.length + 1));
      }, Math.random() * 50 + 100); // Randomize slight jitter like real typing
    }
    return () => clearTimeout(timer);
  }, [brandText]);

  useEffect(() => {
    const loop = setInterval(() => {
        setBrandText(""); // Refreshes the typewriter effect every 10 seconds
    }, 10000);
    return () => clearInterval(loop);
  }, []);

  const getInitialLanguage = () => {
    if (typeof document !== 'undefined') {
        const match = document.cookie.match(/googtrans=\/en\/([^;]+)/);
        return match ? match[1] : 'en';
    }
    return 'en';
  };
  const [selectedLanguage, setSelectedLanguage] = useState(getInitialLanguage());

  const handleLanguageSelect = (code) => {
    if (code === selectedLanguage) return;
    setIsGlobalOpen(false);
    
    // Set google translate cookie and reload
    if (code === 'en') {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname};`;
    } else {
      document.cookie = `googtrans=/en/${code}; path=/;`;
      document.cookie = `googtrans=/en/${code}; path=/; domain=${window.location.hostname};`;
    }
    window.location.reload();
  };

  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'hi', name: 'Hindi (हिंदी)', flag: '🇮🇳' },
    { code: 'bn', name: 'Bengali (বাংলা)', flag: '🇮🇳' },
    { code: 'te', name: 'Telugu (తెలుగు)', flag: '🇮🇳' },
    { code: 'mr', name: 'Marathi (मराठी)', flag: '🇮🇳' },
    { code: 'ta', name: 'Tamil (தமிழ்)', flag: '🇮🇳' },
    { code: 'ur', name: 'Urdu (اردو)', flag: '🇮🇳' },
    { code: 'gu', name: 'Gujarati (ગુજરાતી)', flag: '🇮🇳' },
    { code: 'kn', name: 'Kannada (ಕನ್ನಡ)', flag: '🇮🇳' },
    { code: 'ml', name: 'Malayalam (മലയാളം)', flag: '🇮🇳' },
    { code: 'pa', name: 'Punjabi (ਪੰਜਾਬੀ)', flag: '🇮🇳' },
    { code: 'or', name: 'Odia (ଓଡ଼ିଆ)', flag: '🇮🇳' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'zh-CN', name: 'Mandarin', flag: '🇨🇳' },
    { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
    { code: 'ru', name: 'Russian', flag: '🇷🇺' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
        setIsGlobalOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Ecosystem', href: '/features' },
    { name: 'Skill Trees', href: '/roadmap' },
    { name: 'Job Market', href: '/jobs' },
    { name: 'Docs', href: '/docs' },
    { name: 'Pricing', href: '/pricing' },
  ];

  const bgColor = isDarkMode 
    ? (isScrolled ? 'bg-[#020617]/80 backdrop-blur-xl border-white/5' : 'bg-transparent')
    : (isScrolled ? 'bg-[#F7F7FF]/80 backdrop-blur-xl border-[#27187E]/10' : 'bg-transparent');

  const textColor = isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-[#27187E]';

  return (
    <nav className={`fixed w-full z-[100] transition-all duration-500 px-6 md:px-12 py-4 border-b ${bgColor} ${isScrolled ? 'py-3' : 'py-5 border-transparent'}`}>
      <style>{`
        @keyframes customSpark {
          0%, 100% { filter: brightness(1) drop-shadow(0 0 0px transparent); }
          5% { filter: brightness(1.7) drop-shadow(0 0 15px rgba(255,255,255,0.8)); transform: scale(1.05) rotate(-3deg); }
          10% { filter: brightness(1); transform: scale(1) rotate(0); }
          15% { filter: brightness(2) drop-shadow(0 0 25px rgba(255,255,255,1)); transform: scale(1.1) rotate(5deg); }
          20% { filter: brightness(1); transform: scale(1) rotate(0); }
          80% { filter: brightness(1.1) drop-shadow(0 0 5px rgba(255,255,255,0.2)); }
        }
        .electric-spark {
          animation: customSpark 1.5s ease-in-out forwards;
        }
      `}</style>
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        
        {/* Logo Section */}
        <Link to="/" className="flex items-center gap-3 group cursor-pointer">
          <div className={`p-2.5 flex items-center justify-center rounded-xl group-hover:-rotate-6 transition-all shadow-lg shadow-indigo-600/30 ${brandText.length < fullText.length ? 'electric-spark' : ''} bg-gradient-to-tr ${isDarkMode ? 'from-indigo-500 to-purple-600' : 'from-[#27187E] to-[#2872A1]'}`}>
            <BrainCircuit className="text-white w-5 h-5 relative z-10" strokeWidth={2.5} />
          </div>
          <div className="relative text-3xl pr-2 pb-1 font-bold tracking-normal" style={{ fontFamily: "'Mercusuar', 'Dancing Script', cursive" }}>
            <span className="invisible select-none" aria-hidden="true">Flownotic|</span>
            <span className={`absolute left-0 top-0 whitespace-nowrap transition-colors ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>
              {brandText}{brandText.length < fullText.length && <span className="animate-pulse opacity-60">|</span>}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        {!isWorkspace && (
          <div className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.href} 
                className={`text-[13px] font-extrabold tracking-[0.15em] uppercase transition-all hover:translate-y-[-1px] ${textColor}`}
              >
                {link.name}
              </Link>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div ref={dropdownRef} className="hidden md:flex items-center gap-4">
          <div className="relative">
            <button 
              onClick={() => { setIsGlobalOpen(!isGlobalOpen); setIsProfileOpen(false); }}
              className={`p-2.5 rounded-xl transition-all ${isDarkMode ? 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10' : 'bg-[#27187E]/5 text-slate-500 hover:text-[#27187E] hover:bg-[#27187E]/10'}`}
              title="Global"
            >
              <Globe size={18} />
            </button>
            {isGlobalOpen && (
              <div className={`absolute top-full right-0 mt-3 w-56 p-2 rounded-2xl shadow-2xl border backdrop-blur-xl z-50 max-h-80 overflow-y-auto custom-scrollbar ${isDarkMode ? 'bg-[#0f172a]/95 border-white/10' : 'bg-white/95 border-[#27187E]/10'}`}>
                 <div className={`px-4 py-3 mb-2 border-b ${isDarkMode ? 'border-white/5' : 'border-[#27187E]/5'}`}>
                    <p className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Select Language</p>
                 </div>
                 <div className="flex flex-col gap-1">
                 {languages.map(lang => (
                   <button 
                     key={lang.code}
                     onClick={() => handleLanguageSelect(lang.code)} 
                     className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-colors ${
                        selectedLanguage === lang.code 
                        ? (isDarkMode ? 'bg-indigo-500/20 text-indigo-400' : 'bg-[#27187E]/10 text-[#27187E]')
                        : (isDarkMode ? 'text-slate-300 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-[#27187E] hover:bg-slate-50')
                     }`}
                   >
                     <span>{lang.flag} {lang.name}</span>
                     {selectedLanguage === lang.code && <div className={`w-1.5 h-1.5 rounded-full ${isDarkMode ? 'bg-indigo-400' : 'bg-[#27187E]'}`}></div>}
                   </button>
                 ))}
                 </div>
              </div>
            )}
          </div>

          <button 
            onClick={toggleDarkMode}
            className={`p-2.5 rounded-xl transition-all ${isDarkMode ? 'bg-white/5 text-yellow-400 hover:bg-white/10' : 'bg-[#27187E]/5 text-[#27187E] hover:bg-[#27187E]/10'}`}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          
          {!isAuthenticated && (
            <button 
              onClick={onLoginClick}
              className={`text-[13px] font-black uppercase tracking-[0.15em] transition-colors px-4 py-2 ${textColor}`}
            >
              Log In
            </button>
          )}

          {isAuthenticated && (
            <div className="relative">
              <div 
                onClick={() => { setIsProfileOpen(!isProfileOpen); setIsGlobalOpen(false); }}
                className={`w-9 h-9 flex items-center justify-center rounded-full border transition-all cursor-pointer shadow-md ${
                  isDarkMode ? 'bg-slate-800 border-white/10 text-white hover:border-indigo-400' : 'bg-white border-[#27187E]/10 text-[#27187E] hover:border-[#27187E]'
                }`}
                title="Profile"
              >
                {user?.avatar_url ? (
                  <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={18} />
                )}
              </div>
              {isProfileOpen && (
                <div className={`absolute top-full right-0 mt-3 w-56 p-2 rounded-2xl shadow-2xl border backdrop-blur-xl z-50 ${isDarkMode ? 'bg-[#0f172a]/95 border-white/10' : 'bg-white/95 border-[#27187E]/10'}`}>
                  
                  <div className={`px-4 py-3 mb-2 border-b ${isDarkMode ? 'border-white/5' : 'border-[#27187E]/5'}`}>
                    <p className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Signed In</p>
                    <p className={`text-sm font-bold truncate mt-0.5 ${isDarkMode ? 'text-white' : 'text-[#27187E]'}`}>Flownotic Builder</p>
                  </div>

                  <div className="flex flex-col gap-1">
                    <button 
                      onClick={() => { setIsProfileOpen(false); onEnterApp(); }} 
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all ${isDarkMode ? 'text-slate-300 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-[#27187E] hover:bg-slate-50' }`}
                    >
                      <LayoutDashboard size={14} />
                      Dashboard
                    </button>

                    <button 
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all ${isDarkMode ? 'text-slate-300 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-[#27187E] hover:bg-slate-50' }`}
                    >
                      <Crown size={14} className={isDarkMode ? "text-yellow-400" : "text-amber-500"} />
                      Membership
                    </button>

                    <button 
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all ${isDarkMode ? 'text-slate-300 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-[#27187E] hover:bg-slate-50' }`}
                    >
                      <Settings size={14} />
                      Settings
                    </button>
                    
                    <div className={`h-px w-full my-1 ${isDarkMode ? 'bg-white/5' : 'bg-[#27187E]/5'}`} />

                    <button 
                      onClick={() => { setIsProfileOpen(false); if(onLogout) onLogout(); }} 
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all text-rose-500 hover:bg-rose-500/10 hover:text-rose-600"
                    >
                      <LogOut size={14} />
                      Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          
          <button 
            onClick={onEnterApp}
            className={`px-6 py-2.5 rounded-full text-[13px] font-black tracking-tight transition-all hover:-translate-y-0.5 active:scale-95 flex items-center gap-2 border-2 ${
              isDarkMode ? 'border-transparent bg-white text-black shadow-md shadow-white/5 hover:shadow-lg' : 'border-[#27187E] text-[#27187E] bg-transparent hover:bg-[#27187E] hover:text-white shadow-md shadow-[#27187E]/10 hover:shadow-lg border-opacity-80 hover:border-opacity-100'
            }`}
          >
            {isWorkspace || isAuthenticated ? 'Dashboard' : (
              <>
                Launch App <ArrowRight size={14} />
              </>
            )}
          </button>
        </div>

        {/* Mobile Toggle Button */}
        <button 
          className={`md:hidden p-2 rounded-lg transition-colors ${isDarkMode ? 'text-white hover:bg-white/5' : 'text-[#27187E] hover:bg-[#27187E]/5'}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <div className={`fixed inset-0 top-[70px] transition-all duration-300 md:hidden z-[-1] ${isDarkMode ? 'bg-[#020617]' : 'bg-[#F7F7FF]'} ${
        isMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'
      }`}>
        <div className="flex flex-col p-10 gap-8 items-center text-center">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href} 
              onClick={() => setIsMenuOpen(false)}
              className={`text-3xl font-black tracking-tighter transition-all active:scale-90 ${isDarkMode ? 'text-slate-300 hover:text-indigo-400' : 'text-slate-600 hover:text-[#27187E]'}`}
            >
              {link.name}
            </a>
          ))}
          <div className={`w-full h-px my-2 ${isDarkMode ? 'bg-white/5' : 'bg-slate-200'}`} />
          <button 
            onClick={() => { setIsMenuOpen(false); onEnterApp(); }}
            className={`w-full py-5 rounded-3xl text-lg font-black tracking-tight shadow-2xl ${
              isDarkMode ? 'bg-indigo-600 text-white shadow-indigo-600/20' : 'bg-[#27187E] text-white shadow-indigo-500/20'
            }`}
          >
            {isAuthenticated ? 'Go to Dashboard' : 'Get Started Now'}
          </button>
        </div>
      </div>
    </nav>
  );
}