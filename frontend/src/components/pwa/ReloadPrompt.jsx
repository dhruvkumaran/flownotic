import React from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { toast } from 'react-hot-toast';
import { RefreshCw, X } from 'lucide-react';

function ReloadPrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered: ' + r);
    },
    onRegisterError(error) {
      console.log('SW registration error', error);
    },
  });

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  if (!offlineReady && !needRefresh) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] animate-in slide-in-from-bottom duration-300">
      <div className="bg-slate-900 border border-indigo-500/30 p-4 rounded-2xl shadow-2xl backdrop-blur-xl flex flex-col gap-3 min-w-[300px]">
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white">
              {offlineReady ? 'App ready to work offline' : 'New version available!'}
            </span>
            <span className="text-xs text-slate-400 mt-1">
              {offlineReady ? 'You can now use Flownotic without internet.' : 'Click reload to get the latest updates.'}
            </span>
          </div>
          <button 
            onClick={close}
            className="p-1 hover:bg-white/10 rounded-lg transition-colors text-slate-500"
          >
            <X size={16} />
          </button>
        </div>
        
        {needRefresh && (
          <button
            onClick={() => updateServiceWorker(true)}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw size={14} />
            Reload Now
          </button>
        )}
      </div>
    </div>
  );
}

export default ReloadPrompt;
