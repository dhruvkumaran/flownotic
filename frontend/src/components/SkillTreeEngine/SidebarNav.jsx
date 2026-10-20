import React from 'react';
import { LayoutTemplate, Shapes, Settings } from 'lucide-react';

const SidebarNav = ({ activeTab, setActiveTab, isDarkMode }) => {
  const tabs = [
    { id: 'templates', icon: LayoutTemplate, label: 'Templates' },
    { id: 'elements', icon: Shapes, label: 'Elements' },
    { id: 'settings', icon: Settings, label: 'Settings' }
  ];

  return (
    <div className={`w-16 h-full flex flex-col items-center py-6 gap-6 backdrop-blur-xl border-r transition-colors z-50 relative ${
      isDarkMode 
        ? 'bg-[#020617]/80 border-slate-800' 
        : 'bg-white/80 border-slate-200'
    }`}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(isActive ? null : tab.id)}
            title={tab.label}
            className={`p-3 rounded-2xl transition-all duration-300 ${
              isActive 
                ? 'bg-indigo-500 text-white shadow-[0_0_20px_-5px_rgba(99,102,241,0.5)]' 
                : isDarkMode 
                  ? 'text-slate-400 hover:text-indigo-400 hover:bg-slate-800/80' 
                  : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50'
            }`}
          >
            <Icon size={24} />
          </button>
        );
      })}
    </div>
  );
};

export default SidebarNav;
