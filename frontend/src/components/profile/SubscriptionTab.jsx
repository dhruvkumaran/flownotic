import React, { useEffect, useState } from 'react';
import useAuthStore from '../../store/useAuthStore';
import api from '../../api/axios';
import { Download, AlertCircle, RefreshCw, Zap, TrendingUp, Grid, AlignLeft, LayoutDashboard, Crown } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import useRazorpayCheckout from '../../hooks/useRazorpayCheckout';
import { toast } from 'react-hot-toast';

const TIER_LIMITS = {
    free: { skill_trees: 3, roadmaps: 5 },
    basic: { skill_trees: 5, roadmaps: 8 },
    premium: { skill_trees: Infinity, roadmaps: Infinity }
};

const SubscriptionTab = () => {
    const user = useAuthStore((state) => state.user);
    const [billingStatus, setBillingStatus] = useState(null);
    const [invoices, setInvoices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const { checkout, isLoading: checkoutLoading } = useRazorpayCheckout();

    const fetchBillingData = async () => {
        try {
            setIsLoading(true);
            const [statusRes, invoicesRes] = await Promise.all([
                api.get('/api/billing/status'),
                api.get('/api/billing/invoices')
            ]);
            setBillingStatus(statusRes.data);
            setInvoices(invoicesRes.data.invoices);
        } catch (error) {
            console.error('Failed to fetch billing data', error);
            // Non-critical if it fails momentarily
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchBillingData();
        // eslint-disable-next-line
    }, []);

    const handleRenew = () => {
        checkout(billingStatus?.plan_tier || 'basic');
    };

    if (isLoading) {
        return (
            <div className="animate-pulse space-y-6 max-w-5xl mx-auto w-full">
                <div className="h-48 bg-slate-800 rounded-2xl w-full"></div>
                <div className="h-48 bg-slate-800 rounded-2xl w-full"></div>
            </div>
        );
    }

    const currentTier = billingStatus?.plan_tier || 'free';
    const isPremiumActive = currentTier !== 'free';
    const expireDate = billingStatus?.current_term_end ? new Date(billingStatus.current_term_end) : null;
    const daysUntilExpiry = expireDate ? differenceInDays(expireDate, new Date()) : null;
    const isExpiringSoon = daysUntilExpiry !== null && daysUntilExpiry <= 5 && daysUntilExpiry >= 0;

    // Usage limits
    const usage = billingStatus?.usage || { skill_trees: 0, roadmaps: 0 };
    const maxTree = TIER_LIMITS[currentTier].skill_trees;
    const maxRoadmap = TIER_LIMITS[currentTier].roadmaps;

    const getProgressColor = (current, max) => {
        if (max === Infinity) return 'bg-purple-500';
        const ratio = current / max;
        if (ratio >= 1) return 'bg-red-500';
        if (ratio >= 0.8) return 'bg-yellow-500';
        return 'bg-emerald-500';
    };

    return (
        <div className="space-y-8 max-w-5xl mx-auto pb-20 w-full animate-fade-in">
            {/* Status Card */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-3xl p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Crown className="w-32 h-32" />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center">
                    <div>
                        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Current Plan</h2>
                        <div className="mt-2 flex items-center">
                            <h3 className="text-3xl font-extrabold text-white capitalize">{currentTier}</h3>
                            {isPremiumActive && (
                                <span className="ml-3 px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/30">
                                    ACTIVE
                                </span>
                            )}
                        </div>
                        
                        {isPremiumActive && expireDate ? (
                            <p className="mt-3 text-slate-300 flex items-center">
                                <AlertCircle className="w-4 h-4 mr-2 text-indigo-400" />
                                Your pass expires on {format(expireDate, 'MMM do, yyyy')}.
                            </p>
                        ) : (
                            <p className="mt-3 text-slate-400">
                                Enjoying the essentials. Upgrade for limitless creation.
                            </p>
                        )}
                    </div>
                    
                    <div className="mt-6 md:mt-0 flex flex-col sm:flex-row gap-3">
                        {isExpiringSoon && (
                            <button
                                onClick={handleRenew}
                                disabled={checkoutLoading}
                                className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-500/25 flex items-center"
                            >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Renew Now
                            </button>
                        )}
                        {!isPremiumActive && (
                            <a
                                href="/pricing"
                                className="px-6 py-3 bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] hover:from-[#7C3AED] hover:to-[#2563EB] text-white font-bold rounded-xl transition shadow-lg flex items-center"
                            >
                                <Zap className="w-4 h-4 mr-2" />
                                Upgrade Plan
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* Limits Tracker */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl">
                    <div className="flex justify-between items-end mb-4">
                        <div className="flex items-center text-slate-300 font-bold">
                            <Grid className="w-5 h-5 mr-2 text-indigo-400" /> Skill Trees
                        </div>
                        <div className="text-sm font-medium text-slate-400">
                            {usage.skill_trees} / {maxTree === Infinity ? '∞' : maxTree} Used
                        </div>
                    </div>
                    <div className="w-full bg-slate-700/50 rounded-full h-3 mb-1 overflow-hidden">
                        <div 
                            className={`h-3 rounded-full transition-all duration-500 ${getProgressColor(usage.skill_trees, maxTree)}`}
                            style={{ width: `${maxTree === Infinity ? 100 : Math.min((usage.skill_trees / maxTree) * 100, 100)}%` }}
                        ></div>
                    </div>
                    {usage.skill_trees >= maxTree && maxTree !== Infinity && (
                        <p className="text-xs text-red-400 mt-2">Limit reached. Upgrade for more.</p>
                    )}
                </div>

                <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl">
                    <div className="flex justify-between items-end mb-4">
                        <div className="flex items-center text-slate-300 font-bold">
                            <LayoutDashboard className="w-5 h-5 mr-2 text-emerald-400" /> Roadmaps
                        </div>
                        <div className="text-sm font-medium text-slate-400">
                            {usage.roadmaps} / {maxRoadmap === Infinity ? '∞' : maxRoadmap} Used
                        </div>
                    </div>
                    <div className="w-full bg-slate-700/50 rounded-full h-3 mb-1 overflow-hidden">
                        <div 
                            className={`h-3 rounded-full transition-all duration-500 ${getProgressColor(usage.roadmaps, maxRoadmap)}`}
                            style={{ width: `${maxRoadmap === Infinity ? 100 : Math.min((usage.roadmaps / maxRoadmap) * 100, 100)}%` }}
                        ></div>
                    </div>
                    {usage.roadmaps >= maxRoadmap && maxRoadmap !== Infinity && (
                        <p className="text-xs text-red-400 mt-2">Limit reached. Upgrade for more.</p>
                    )}
                </div>
            </div>

            {/* Transaction History Table */}
            <div className="bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden shadow-xl">
                <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/80">
                    <h3 className="text-lg font-bold text-white flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2 text-slate-400" />
                        Transaction History
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    {invoices.length === 0 ? (
                        <div className="p-12 text-center text-slate-500">
                            <span className="text-4xl mb-3 block">🧾</span>
                            <p>No payments yet</p>
                        </div>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-900/40 text-slate-400 text-sm uppercase tracking-wider">
                                    <th className="p-4 font-semibold w-1/4">Date</th>
                                    <th className="p-4 font-semibold w-1/4">Amount</th>
                                    <th className="p-4 font-semibold w-1/4">Status</th>
                                    <th className="p-4 font-semibold w-1/4 text-center">Receipt</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700/50">
                                {invoices.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-700/20 transition-colors">
                                        <td className="p-4 text-slate-300 font-medium">
                                            {format(new Date(inv.date), 'MMM do, yyyy')}
                                        </td>
                                        <td className="p-4 text-white font-bold">
                                            ₹{inv.amount}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                                                inv.status === 'successful' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                                                inv.status === 'failed' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                                                'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                            }`}>
                                                {inv.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <button 
                                                className="p-2 text-slate-400 hover:text-white bg-slate-700/30 hover:bg-slate-600 rounded-lg transition"
                                                title="Download Receipt (Placeholder)"
                                                onClick={() => toast('Invoice download coming soon!')}
                                                disabled={inv.status !== 'successful'}
                                            >
                                                <Download className="w-4 h-4 mx-auto" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SubscriptionTab;
