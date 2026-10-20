import React from 'react';

const AnalyticsView = () => {
  const data = [
    { day: 'Mon', active: 65 },
    { day: 'Tue', active: 85 },
    { day: 'Wed', active: 75 },
    { day: 'Thu', active: 95 },
    { day: 'Fri', active: 80 },
    { day: 'Sat', active: 45 },
    { day: 'Sun', active: 55 }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-3xl p-8 backdrop-blur-xl">
        <h3 className="text-xl font-black text-white tracking-tight mb-8">7-Day Activity Audit</h3>
        
        <div className="flex items-end justify-between h-64 gap-2 md:gap-4 px-2">
          {data.map((item, index) => (
            <div key={item.day} className="flex-1 flex flex-col items-center gap-4 group">
              <div 
                className="w-full bg-indigo-500/20 group-hover:bg-indigo-500/30 border border-indigo-500/30 rounded-t-xl transition-all duration-500 relative"
                style={{ 
                  height: `${item.active}%`,
                  transitionDelay: `${index * 50}ms`
                }}
              >
                <div className="absolute top-0 left-0 right-0 h-1 bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)] rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-indigo-400 transition-colors">
                {item.day}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-3xl p-6">
          <p className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1">Peak Hour</p>
          <p className="text-2xl font-black text-white tracking-tight">14:00 - 16:30 <span className="text-indigo-400 text-sm ml-2">IST</span></p>
        </div>
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-3xl p-6">
          <p className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1">Top Module</p>
          <p className="text-2xl font-black text-white tracking-tight">System Architecture <span className="text-indigo-400 text-sm ml-2">Node #4</span></p>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsView;
