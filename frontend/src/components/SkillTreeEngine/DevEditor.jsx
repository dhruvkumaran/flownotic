import React from 'react';
import { Code2 } from 'lucide-react';

const DevEditor = ({ isDarkMode }) => {
  const panelBg = isDarkMode ? 'bg-[#0a0f1e]' : 'bg-white';
  const borderColor = isDarkMode ? 'border-slate-800' : 'border-slate-200';

  return (
    <div className={`flex w-full h-full ${isDarkMode ? 'bg-[#020617] text-slate-200' : 'bg-[#FAFBFF] text-slate-900'}`}>
      <div className={`w-[400px] h-full border-r flex flex-col p-5 shadow-2xl ${panelBg} ${borderColor}`}>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-sky-500/10 rounded-lg border border-sky-500/20 text-sky-400">
            <Code2 size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-200">FlowScript</h3>
            <p className="text-[10px] font-mono text-slate-500">v1.0.0-beta</p>
          </div>
        </div>
        <div className="flex-1 relative rounded-xl border border-slate-800/80 bg-[#020617] overflow-hidden focus-within:border-sky-500/50 focus-within:ring-1 focus-within:ring-sky-500/50 transition-all">
          <div className="absolute top-0 left-0 w-8 h-full bg-slate-900/50 border-r border-slate-800 flex flex-col items-center py-4 font-mono text-[10px] text-slate-600 select-none">
            <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span>
          </div>
          <textarea 
            className="w-full h-full bg-transparent pl-12 pr-4 py-4 text-slate-300 font-mono text-sm leading-relaxed resize-none focus:outline-none"
            defaultValue={"node Auth {\n  type: 'Process'\n  color: 'indigo'\n}\n\nnode DB {\n  type: 'Database'\n}\n\nAuth -> DB"}
            spellCheck={false}
          />
        </div>
        <div className="mt-4 flex justify-end">
          <button className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white text-sm font-bold rounded-lg shadow-lg shadow-sky-500/20 transition-colors">
            Compile to Canvas
          </button>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center">
        <span className="text-slate-500 text-sm">Canvas Preview Placeholder</span>
      </div>
    </div>
  );
};

export default DevEditor;
