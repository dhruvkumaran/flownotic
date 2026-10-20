import { useState, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import api from '../api/axios';
import useAuthStore from '../store/useAuthStore';

/**
 * Hook to manage Razorpay checkout process.
 */
export const useRazorpayCheckout = () => {
    const [isLoading, setIsLoading] = useState(false);
    const updateUserTier = useAuthStore((state) => state.updateUserTier);

    const loadRazorpayScript = useCallback(() => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    }, []);

    const checkout = useCallback(async (planTier = 'premium') => {
        setIsLoading(true);
        
        // 1. Load Script
        const res = await loadRazorpayScript();
        if (!res) {
            toast.error('Cannot connect to payment gateway');
            setIsLoading(false);
            return;
        }

        try {
            // 2. Create Order on Backend
            const { data } = await api.post('/api/billing/create-order', {
                plan_tier: planTier
            });

            const { order_id, amount, currency, key_id } = data;

            // 3. Setup Razorpay Options
            const options = {
                key: key_id,
                amount: amount.toString(),
                currency: currency,
                name: 'Flownotic',
                description: `Upgrade to ${planTier.charAt(0).toUpperCase() + planTier.slice(1)}`,
                image: '/logo.png', // Adjust path if needed
                order_id: order_id,
                handler: async function (response) {
                    toast.success(`Payment successful! Welcome to ${planTier.charAt(0).toUpperCase() + planTier.slice(1)}.`);
                    // The webhook will handle the backend state immediately, but we can optimistically refresh context
                    if (updateUserTier) {
                        updateUserTier(planTier);
                    }
                    setIsLoading(false);
                },
                prefill: {
                    // prefill with Zustand or user email if needed, but not required
                },
                theme: {
                    color: '#6366f1' // modern vibrant primary
                },
                modal: {
                    ondismiss: function () {
                        toast.error('Checkout cancelled by user.', {
                            icon: 'ℹ️'
                        });
                        setIsLoading(false);
                    }
                }
            };

            // 4. Open Razorpay Widget
            const paymentObject = new window.Razorpay(options);
            
            // Handle failures passed back directly from Razorpay widget (like network issues inside)
            paymentObject.on('payment.failed', function (response) {
                toast.error(`Payment failed: ${response.error.description}`);
                setIsLoading(false);
            });
            
            paymentObject.open();

        } catch (error) {
            console.error('Checkout error:', error);
            if (!error.response || error.code === 'ERR_NETWORK') {
                toast.error('Cannot connect to payment gateway');
            } else if (error.response?.status === 503) {
                toast.error('Payment gateway is currently unavailable.');
            } else if (error.response?.status === 500) {
                toast.error(error.response.data?.detail || 'Server error configuring payment gateway.');
            } else {
                toast.error(error.response?.data?.detail || 'Could not initiate checkout. Please try again.');
            }
            setIsLoading(false);
        }
    }, [loadRazorpayScript, updateUserTier]);

    return {
        checkout,
        isLoading
    };
};

export default useRazorpayCheckout;
