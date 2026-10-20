import React, { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import useRazorpayCheckout from '../hooks/useRazorpayCheckout';
import { Check, Zap, Crown, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TIER_FEATURES = {
    free: [
        '3 Skill Trees',
        '5 Roadmaps',
        '2 Projects',
        '2 Timelines',
        'Ad-Supported Platform'
    ],
    basic: [
        '5 Skill Trees',
        '8 Roadmaps',
        '4 Projects',
        '4 Timelines',
        'No Ads (Distraction-free)'
    ],
    premium: [
        'Unlimited Skill Trees',
        'Unlimited Roadmaps',
        'Unlimited Projects',
        'Unlimited Timelines',
        'No Ads + Premium Badge',
        'Priority AI Access'
    ]
};

const Pricing = () => {
    const user = useAuthStore((state) => state.user);
    const { checkout, isLoading } = useRazorpayCheckout();
    const currentTier = user?.plan_tier || 'free';
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const navigate = useNavigate();

    const handleCheckout = (tier) => {
        if (!isAuthenticated) {
            return navigate('/auth');
        }
        if (currentTier === tier) return;
        checkout(tier);
    };

    return (
        <div className="min-h-screen bg-slate-900 py-20 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto text-center mb-16">
                <h1 className="text-4xl font-extrabold text-white sm:text-5xl sm:tracking-tight lg:text-6xl">
                    Plot Your Path <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6]">Without Limits</span>
                </h1>
                <p className="mt-5 max-w-xl mx-auto text-xl text-slate-400">
                    Choose the perfect 30-day access pass to accelerate your technical career journey. 
                </p>
            </div>

            <div className="max-w-7xl mx-auto grid grid-cols-1 gap-8 lg:grid-cols-3 items-stretch">
                {/* Free Tier */}
                <div className="relative p-8 bg-slate-800 rounded-3xl border border-slate-700 hover:border-slate-500 transition-colors flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between">
                            <h3 className="text-2xl font-bold text-white">Free</h3>
                        </div>
                        <p className="mt-4 flex items-baseline text-white">
                            <span className="text-5xl font-extrabold tracking-tight">₹0</span>
                            <span className="ml-1 text-xl font-semibold text-slate-400">/30 Days</span>
                        </p>
                        <p className="mt-4 text-slate-400">Essential tools to get standard workflows mapped out.</p>
                        <ul className="mt-8 space-y-4">
                            {TIER_FEATURES.free.map((feature, i) => (
                                <li key={i} className="flex items-center">
                                    <Check className="h-5 w-5 text-indigo-400 mr-3" />
                                    <span className="text-slate-300">{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <button
                        onClick={() => handleCheckout('free')}
                        disabled={currentTier === 'free'}
                        className={`mt-8 w-full py-3 px-6 rounded-xl font-bold transition-all ${
                            currentTier === 'free'
                                ? 'bg-slate-700 text-slate-300 cursor-not-allowed'
                                : 'bg-slate-700 hover:bg-slate-600 text-white'
                        }`}
                    >
                        {currentTier === 'free' ? 'Current Plan' : 'Downgrade to Free'}
                    </button>
                </div>

                {/* Basic Tier */}
                <div className="relative p-8 bg-slate-800 rounded-3xl border-2 border-indigo-500 transform scale-105 shadow-2xl flex flex-col justify-between z-10">
                    <div className="absolute top-0 inset-x-0 transform -translate-y-1/2 flex justify-center">
                        <span className="bg-indigo-500 text-white px-4 py-1 rounded-full text-sm font-bold tracking-wide uppercase flex items-center shadow-lg">
                            <Zap className="w-4 h-4 mr-1" /> Most Popular
                        </span>
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-white">Basic</h3>
                        <p className="mt-4 flex items-baseline text-white">
                            <span className="text-5xl font-extrabold tracking-tight">₹79</span>
                            <span className="ml-1 text-xl font-semibold text-slate-400">/30 Days</span>
                        </p>
                        <p className="mt-4 text-slate-400">Perfect for students heavily plotting specific milestones.</p>
                        <ul className="mt-8 space-y-4">
                            {TIER_FEATURES.basic.map((feature, i) => (
                                <li key={i} className="flex items-center">
                                    <Check className="h-5 w-5 text-indigo-400 mr-3" />
                                    <span className="text-slate-300">{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <button
                        onClick={() => handleCheckout('basic')}
                        disabled={currentTier === 'basic' || isLoading}
                        className={`mt-8 w-full py-3 px-6 rounded-xl font-bold transition-all ${
                            currentTier === 'basic'
                                ? 'bg-indigo-900 text-indigo-200 cursor-not-allowed border border-indigo-700'
                                : 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg hover:shadow-indigo-500/25'
                        }`}
                    >
                        {currentTier === 'basic' ? 'Current Plan' : isLoading ? 'Loading...' : 'Upgrade to Basic'}
                    </button>
                </div>

                {/* Premium Tier */}
                <div className="relative p-8 bg-slate-800 rounded-3xl border border-slate-700 hover:border-slate-500 transition-colors flex flex-col justify-between">
                    <div>
                        <h3 className="text-2xl font-bold text-white flex items-center">
                            Premium <Crown className="w-5 h-5 ml-2 text-yellow-500" />
                        </h3>
                        <p className="mt-4 flex items-baseline text-white">
                            <span className="text-5xl font-extrabold tracking-tight">₹159</span>
                            <span className="ml-1 text-xl font-semibold text-slate-400">/30 Days</span>
                        </p>
                        <p className="mt-4 text-slate-400">Limitless creation potential. For professional architects.</p>
                        <ul className="mt-8 space-y-4">
                            {TIER_FEATURES.premium.map((feature, i) => (
                                <li key={i} className="flex items-center">
                                    <Check className="h-5 w-5 text-indigo-400 mr-3" />
                                    <span className="text-slate-300">{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <button
                        onClick={() => handleCheckout('premium')}
                        disabled={currentTier === 'premium' || isLoading}
                        className={`mt-8 w-full py-3 px-6 rounded-xl font-bold transition-all ${
                            currentTier === 'premium'
                                ? 'bg-slate-700 text-slate-300 cursor-not-allowed'
                                : 'bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-purple-500/25'
                        }`}
                    >
                        {currentTier === 'premium' ? 'Current Plan' : isLoading ? 'Loading...' : 'Upgrade to Premium'}
                    </button>
                </div>
            </div>
            
            <div className="max-w-7xl mx-auto mt-16 p-6 border border-slate-800 bg-slate-800/50 rounded-2xl flex flex-col sm:flex-row items-center justify-between">
                <div className="flex items-center text-slate-300 mb-4 sm:mb-0">
                    <Shield className="w-8 h-8 text-[#8B5CF6] mr-4" />
                    <div>
                        <h4 className="font-bold text-white text-lg">Secure Razorpay Integration</h4>
                        <p className="text-sm">Bank-grade encryption for all payments. No hidden auto-renewals.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Pricing;
