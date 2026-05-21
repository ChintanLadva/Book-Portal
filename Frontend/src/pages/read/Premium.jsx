import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Swal from 'sweetalert2';

const API_URL = 'http://localhost:5000/api/plans';

const Premium = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const res = await fetch(API_URL);
                if (res.ok) {
                    const data = await res.json();
                    setPlans(data);
                }
            } catch (error) {
                console.error('Failed to load plans:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPlans();
    }, []);

    const handleSubscribe = (planId) => {
        if (!user) {
            Swal.fire({
                title: 'Authentication Required',
                text: 'Please login to subscribe to a premium plan.',
                icon: 'info',
                confirmButtonColor: '#d4a843'
            });
            navigate('/login');
            return;
        }

        // Navigate to payment page with selected plan details
        navigate('/payment', { state: { planId } });
    };

    return (
        <div className="min-h-screen bg-white py-20 px-6 font-sans">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16">

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-5xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-6"
                    >
                        Unlock Your Reading Potential
                    </motion.h1>

                </div>

                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="w-10 h-10 border-4 border-golden border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : plans.length === 0 ? (
                    <div className="text-center text-gray-400 py-10">No premium plans available right now.</div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
                    {plans.map((plan, index) => (
                        <motion.div
                            key={plan.planId}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="relative bg-white rounded-3xl p-8 border border-golden/20 shadow-lg h-full flex flex-col hover:shadow-xl hover:border-golden/40 transition-all"
                        >
                            <div className="p-5 rounded-2xl bg-gradient-to-br from-golden-light/20 via-golden/10 to-golden-dark/15 mb-6">
                                <h3 className="text-xl font-bold text-[#2A3B4C] mb-2">{plan.title}</h3>
                                <div className="flex items-end gap-1">
                                    <span className="text-3xl font-black text-gray-900">₹{plan.price}</span>
                                    <span className="text-sm font-medium text-gray-600 mb-1">/ {plan.duration}</span>
                                </div>
                            </div>

                            <p className="text-sm text-gray-500 mb-6 h-10">{plan.description}</p>

                            <ul className="space-y-4 mb-8 flex-1">
                                {plan.features.map((feature, i) => (
                                    <li key={i} className="flex items-start gap-3">
                                        <div className="mt-0.5 bg-golden/10 p-1 rounded-full shrink-0">
                                            <Check className="w-3 h-3 text-golden-dark" strokeWidth={3} />
                                        </div>
                                        <span className="text-sm font-medium text-gray-700 leading-tight">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            {user?.isPremium && user?.premiumPlan === plan.planId ? (
                                <button
                                    disabled
                                    className="w-full py-3.5 rounded-xl text-gray-500 font-bold tracking-wide flex justify-center items-center gap-2 bg-gray-100 border border-gray-200 cursor-not-allowed mt-4"
                                >
                                    Your Current Plan
                                </button>
                            ) : (
                                <button
                                    onClick={() => handleSubscribe(plan.planId)}
                                    className="w-full py-3.5 rounded-xl text-white font-bold tracking-wide transition-all active:scale-95 flex justify-center items-center gap-2 bg-gradient-to-r from-golden-dark via-golden to-golden-dark hover:shadow-lg hover:shadow-golden/25 cursor-pointer mt-4"
                                >
                                    {user?.isPremium ? `Upgrade to ${plan.title}` : 'Subscribe Now'}
                                </button>
                            )}
                        </motion.div>
                    ))}
                </div>
                )}
            </div>
        </div>
    );
};

export default Premium;
