import React, { useState, useEffect, useRef } from 'react';
import useAuthStore from '../../store/useAuthStore';
import useRazorpayCheckout from '../../hooks/useRazorpayCheckout';
import { Monitor, Heart } from 'lucide-react';

export default function AdBanner() {
  const showAds = useAuthStore((state) => state.showAds);
  const { checkout, isLoading } = useRazorpayCheckout();
  
  const [adBlocked, setAdBlocked] = useState(false);
  const adContainerRef = useRef(null);

  useEffect(() => {
    if (!showAds) return;

    // REAL ADBLOCKER DETECTION LOGIC
    // Wait ~2 seconds for the ad script to inject elements
    const timer = setTimeout(() => {
      // If the container height evaluates to 0, an extension blocked the script
      if (adContainerRef.current && adContainerRef.current.offsetHeight === 0) {
        setAdBlocked(true);
      }
    }, 2000);
    return () => clearTimeout(timer);

  }, [showAds]);

  // Logic Guard: If the user is a paying customer, render nothing.
  if (!showAds) return null;

  return (
    <div className="px-3 mt-6 pb-2 hidden md:flex w-full justify-center">
      {adBlocked ? (
        /* --- HOUSE AD (Adblocker Fallback) --- */
        <div className="w-full max-w-[300px] h-[250px] bg-gradient-to-br from-slate-800 to-slate-900 border border-purple-500/30 rounded-xl overflow-hidden flex flex-col items-center justify-center p-5 shadow-lg relative">
          <Heart className="w-8 h-8 text-purple-400 mb-3" fill="currentColor" />
          <h4 className="text-sm font-semibold text-slate-200">Support Flownotic</h4>
          <p className="text-xs text-slate-400 text-center mt-2 leading-relaxed">
            Using an adblocker? No problem! Consider supporting a solo developer by upgrading to Basic.
          </p>
          <button 
            disabled={isLoading}
            onClick={() => checkout('basic')}
            className={`mt-5 px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
              isLoading 
                ? 'bg-purple-900 text-purple-300 cursor-not-allowed border border-purple-700' 
                : 'text-white bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-600/30 active:scale-95'
            }`}
          >
            {isLoading ? 'Loading...' : 'Upgrade for ₹79'}
          </button>
        </div>
      ) : (
        /* --- PRIMARY AD PLACEHOLDER --- */
        <div 
          ref={adContainerRef}
          className="w-full max-w-[300px] h-[250px] bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden flex flex-col items-center justify-center text-center p-4 shadow-inner"
        >
          <Monitor className="w-6 h-6 text-slate-500 mb-2 opacity-50" />
          <p className="text-slate-400 text-xs font-medium leading-relaxed">
            Advertisement. <br/> Upgrade to Basic or Premium to remove.
          </p>
        </div>
      )}
    </div>
  );
}
