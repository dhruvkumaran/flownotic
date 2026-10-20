import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Outlet } from 'react-router-dom';
import { BrainCircuit, ChevronRight, GitBranch, Sun, Moon, LogOut } from 'lucide-react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import api from './api/axios';
import useAuthStore from './store/useAuthStore';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your_google_client_id';

// ── Background effects ────────────────────────────────────────────────────
import CanvasParticles from './components/CanvasParticles';
import { Meteors }     from './components/Meteors';

// ── Shared data & components ──────────────────────────────────────────────
import SkillTree                    from './components/SkillTree';
import { domainTrees }              from './data/domainTrees';

// ── Page components ───────────────────────────────────────────────────────
import Navbar       from './components/Navbar';
import Hero         from './components/Hero';
import Featuredlist from './components/Featuredlist';
import Footer       from './components/Footer';
import AuthPage     from './components/AuthPage';
import Workspace    from './pages/Workspace';
import AboutPage    from './pages/AboutPage';
import CommunityPage from './pages/CommunityPage';
import LegalPage    from './pages/LegalPage';
import RoadmapPage  from './pages/RoadmapPage';
import SupportPage  from './pages/SupportPage';
import { JobsSection, DocsSection } from './components/ExtraSections';
import Pricing      from './pages/Pricing';
import OAuthCallbackPage from './pages/OAuthCallbackPage';
import ProfilePage from './pages/ProfilePage';
import FlownoticEngine from './pages/FlownoticEngine';
import RoadmapGallery from './pages/RoadmapGallery';
import EnginePreviewer from './pages/EnginePreviewer';
import AuthGuard from './components/AuthGuard';
import Onboarding from './pages/Onboarding';
import CommunityRegisterPage from './pages/CommunityRegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminLayout from './layouts/AdminLayout';
import CommunityDashboard from './pages/community/Dashboard';
import ReloadPrompt from './components/pwa/ReloadPrompt';
import LogicMapEditor from './pages/LogicMapEditor';

// ── Public Layout (Navbar + Outlet + Footer) ─────────────────────────────
const PublicLayout = ({ onEnterApp, onLoginClick, onLogout, isDarkMode, toggleDarkMode, isAuthenticated, user }) => (
  <div className={`min-h-screen relative flex flex-col selection:bg-indigo-500/30 ${isDarkMode ? 'bg-[#020617]' : 'bg-[#F7F7FF]'}`}>
    <div className="fixed inset-0 z-0 pointer-events-none">
      <CanvasParticles isDarkMode={isDarkMode} />
      {isDarkMode && <Meteors count={40} />}
    </div>
    <div className="relative z-10 flex flex-col flex-1">
        <Navbar
          onEnterApp={onEnterApp}
          onLoginClick={onLoginClick}
          onLogout={onLogout}
          isWorkspace={false}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
          isAuthenticated={isAuthenticated}
          user={user}
        />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      <Footer isDarkMode={isDarkMode} />
    </div>
  </div>
);

// ── App entry ─────────────────────────────────────────────────────────────
export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const setAuthData = useAuthStore(state => state.setAuthData);
  const clearAuth = useAuthStore(state => state.clearAuth);
  
  const fetchUser = async () => {
    if (!localStorage.getItem('token')) return null;
    try {
      const res = await api.get('/api/auth/me');
      setUser(res.data);
      // Hydrate global store here so public pages can access user state
      if (typeof setAuthData === 'function') {
         setAuthData(res.data, res.data.workspaces || []); // Pass realistic defaults
      }
      return res.data;
    } catch {
      localStorage.removeItem('token');
      setIsAuthenticated(false);
      setUser(null);
      if (typeof clearAuth === 'function') clearAuth();
      return null;
    }
  };

  // Compute actual Dark Mode based on theme
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const computeTheme = () => {
      if (theme === 'dark') return true;
      if (theme === 'light') return false;
      return mediaQuery.matches; // system
    };

    setIsDarkMode(computeTheme());
    localStorage.setItem('theme', theme);

    // Listener for system changes
    const handler = () => {
      if (theme === 'system') setIsDarkMode(mediaQuery.matches);
    };
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [theme]);

  const toggleDarkMode = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  useEffect(() => {
    if (isAuthenticated) fetchUser();
    else setUser(null);
  }, [isAuthenticated]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    setIsAuthenticated(false);
    setUser(null);
    navigate('/');
  };

  const getRedirectPath = (u) => {
    if (!u) return '/workspace';
    if (u.system_role === 'superadmin') return '/admin/dashboard';
    return '/workspace';
  };

  const handleAuthSuccess = async () => {
    setIsAuthenticated(true);
    const userData = await fetchUser();
    navigate(getRedirectPath(userData));
  };

  const handleNavigationAction = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/auth');
      return;
    }
    navigate(getRedirectPath(user));
  };

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
    <div className={`font-sans antialiased transition-colors duration-500 flex flex-col min-h-screen ${isDarkMode ? 'bg-[#020617] text-slate-200' : 'bg-[#F7F7FF] text-slate-900'}`}>
      <ReloadPrompt />
      <Routes>
        {/* Auth & Workspace — no Navbar/Footer */}
        <Route path="/auth"              element={<AuthPage onAuthSuccess={handleAuthSuccess} isDarkMode={isDarkMode} />} />
        <Route path="/auth/register-community" element={<CommunityRegisterPage isDarkMode={isDarkMode} />} />
        <Route path="/auth/callback"     element={<OAuthCallbackPage onAuthSuccess={handleAuthSuccess} isDarkMode={isDarkMode} />} />
        <Route path="/preview/skill-tree/:id" element={<EnginePreviewer isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />

        {/* Protected Routes */}
        <Route element={<AuthGuard />}>
          <Route path="/onboarding"         element={<Onboarding />} />
          <Route path="/workspace"          element={<Workspace onLogout={handleLogout} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} onGoHome={() => navigate('/')} onGoProfile={() => navigate('/profile')} />} />
          <Route path="/profile"            element={<ProfilePage onLogout={handleLogout} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} setTheme={setTheme} onGoBack={() => navigate(getRedirectPath(user))} />} />
          <Route path="/skill-tree/new"     element={<FlownoticEngine isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/skill-tree/:id"     element={<FlownoticEngine isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          {/* URL-param based editor routes (mode-aware, refresh-safe) */}
          <Route path="/editor/zen"          element={<FlownoticEngine isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/editor/:mode/:id"    element={<FlownoticEngine isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          {/* Logic Map Engine Routes — one per engine type */}
          <Route path="/logic-map/:mapType/new" element={<LogicMapEditor isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          <Route path="/logic-map/:mapType/:id"  element={<LogicMapEditor isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
          
          {/* Admin Protected Routes */}
          <Route path="/admin/*" element={<AdminLayout isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />

          {/* Community Owner Protected Routes */}
          <Route path="/community/dashboard" element={<CommunityDashboard />} />
        </Route>

        {/* Public pages — wrapped in Navbar + Footer */}
        <Route element={
          <PublicLayout
            onEnterApp={handleNavigationAction}
            onLoginClick={handleNavigationAction}
            onLogout={handleLogout}
            isDarkMode={isDarkMode}
            toggleDarkMode={toggleDarkMode}
            isAuthenticated={isAuthenticated}
            user={user}
          />
        }>
          <Route path="/"               element={<Hero onEnterApp={handleNavigationAction} isDarkMode={isDarkMode} domainTrees={domainTrees} SkillTree={SkillTree} />} />
          <Route path="/features"       element={<Featuredlist isDarkMode={isDarkMode} />} />
          <Route path="/roadmap"        element={<RoadmapGallery isDarkMode={isDarkMode} />} />
          <Route path="/jobs"           element={<JobsSection isDarkMode={isDarkMode} />} />
          <Route path="/docs"           element={<DocsSection isDarkMode={isDarkMode} />} />
          <Route path="/pricing"        element={<Pricing isDarkMode={isDarkMode} />} />
          <Route path="/about"          element={<AboutPage isDarkMode={isDarkMode} />} />
          <Route path="/community"      element={<CommunityPage isDarkMode={isDarkMode} />} />
          <Route path="/legal"          element={<LegalPage isDarkMode={isDarkMode} />} />
          <Route path="/privacy"        element={<LegalPage isDarkMode={isDarkMode} defaultTab="privacy" />} />
          <Route path="/terms"          element={<LegalPage isDarkMode={isDarkMode} defaultTab="terms" />} />
          <Route path="/product-roadmap" element={<RoadmapPage isDarkMode={isDarkMode} />} />
          <Route path="/support"        element={<SupportPage isDarkMode={isDarkMode} />} />
        </Route>
      </Routes>
    </div>
    </GoogleOAuthProvider>
  );
}