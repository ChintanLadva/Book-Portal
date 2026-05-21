import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowLeft, Loader2, Check, Receipt } from 'lucide-react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';

const API_URL = "http://localhost:5000/api/payment";
const PLANS_API = "http://localhost:5000/api/plans";

const Payment = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const { user, updateUser } = useAuth();
    const [loading, setLoading] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [planLoading, setPlanLoading] = useState(true);

    // If navigated directly without a plan, back to premium
    useEffect(() => {
        if (!state?.planId) {
            navigate('/premium');
            return;
        }

        const fetchPlan = async () => {
            try {
                const res = await fetch(PLANS_API);
                if (res.ok) {
                    const plans = await res.json();
                    const found = plans.find(p => p.planId === state.planId);
                    if (found) {
                        setSelectedPlan(found);
                    } else {
                        navigate('/premium');
                    }
                }
            } catch (error) {
                console.error('Failed to load plan:', error);
                navigate('/premium');
            } finally {
                setPlanLoading(false);
            }
        };
        fetchPlan();
    }, [state, navigate]);

    const handlePayment = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        setLoading(true);

        try {
            const orderRes = await fetch(`${API_URL}/create-order`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${user.token}`,
                },
                body: JSON.stringify({
                    planId: state.planId,
                    planName: selectedPlan.title,
                    amount: selectedPlan.price,
                }),
            });

            const orderData = await orderRes.json();

            if (!orderRes.ok) {
                throw new Error(orderData.message || "Failed to create order");
            }

            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: orderData.currency,
                name: "BookPortal",
                description: `Premium - ${selectedPlan.title}`,
                order_id: orderData.orderId,
                handler: async function (response) {
                    try {
                        const verifyRes = await fetch(`${API_URL}/verify`, {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${user.token}`,
                            },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                planId: state.planId,
                            }),
                        });

                        const verifyData = await verifyRes.json();

                        if (verifyRes.ok) {
                            // Update user premium status in context
                            updateUser({
                                isPremium: true,
                                premiumPlan: state.planId,
                                premiumExpiry: verifyData.user?.premiumExpiry,
                            });

                            Swal.fire({
                                title: 'Payment Successful! 🎉',
                                text: `Welcome to Premium! Your ${selectedPlan.title} plan is now active.`,
                                icon: 'success',
                                confirmButtonColor: '#d4a843'
                            }).then(() => {
                                navigate('/');
                            });
                        } else {
                            throw new Error(verifyData.message || "Verification failed");
                        }
                    } catch (err) {
                        Swal.fire({ icon: "error", title: "Verification Failed", text: err.message, confirmButtonColor: "#d4a843" });
                    }
                },
                prefill: {
                    name: user.fullName || "",
                    email: user.email || "",
                },
                theme: { color: "#CA8A04" },
                modal: {
                    ondismiss: function () {
                        setLoading(false);
                    },
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.on("payment.failed", function (response) {
                setLoading(false);
                Swal.fire({ icon: "error", title: "Payment Failed", text: response.error.description || "Something went wrong.", confirmButtonColor: "#d4a843" });
            });
            rzp.open();
            setLoading(false);
        } catch (error) {
            setLoading(false);
            Swal.fire({ icon: "error", title: "Error", text: error.message || "Something went wrong.", confirmButtonColor: "#d4a843" });
        }
    };

    if (planLoading || !selectedPlan) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-golden" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white py-12 px-6">
            <div className="max-w-2xl mx-auto">
                {/* Back Button */}
                <Link to="/premium" className="inline-flex items-center gap-2 text-gray-400 hover:text-golden-dark transition-colors mb-8 text-sm font-medium">
                    <ArrowLeft className="w-4 h-4" /> Back to Plans
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl border border-golden/20 shadow-lg overflow-hidden"
                >
                    {/* Plan Header */}
                    <div className="bg-gradient-to-br from-golden-light/20 via-golden/10 to-golden-dark/15 p-8">
                        <h2 className="text-2xl font-bold text-[#2A3B4C] libre-baskerville-branding">{selectedPlan.title}</h2>
                        <p className="text-gray-500 text-sm mt-1">Premium Subscription • {selectedPlan.duration}</p>
                        <div className="mt-4">
                            <span className="text-4xl font-black text-[#2A3B4C]">₹{selectedPlan.price}</span>
                            <span className="text-sm text-gray-500 ml-1">/ {selectedPlan.duration.toLowerCase()}</span>
                        </div>
                    </div>

                    {/* Features */}
                    <div className="px-8 py-6 border-b border-gray-100">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">What's included</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {selectedPlan.features.map((feature, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <div className="bg-golden/10 p-1 rounded-full shrink-0">
                                        <Check className="w-3 h-3 text-golden-dark" strokeWidth={3} />
                                    </div>
                                    <span className="text-sm text-gray-600 font-medium">{feature}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Price Breakdown */}
                    <div className="px-8 py-6 border-b border-gray-100">
                        <div className="flex items-center gap-2 mb-4">
                            <Receipt className="w-4 h-4 text-gray-400" />
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Price Details</p>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">{selectedPlan.title}</span>
                                <span className="text-gray-700 font-semibold">₹{selectedPlan.price}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">GST & Taxes</span>
                                <span className="text-golden-dark font-semibold">Included</span>
                            </div>
                            <div className="h-px bg-gray-100"></div>
                            <div className="flex justify-between items-center">
                                <span className="text-[#2A3B4C] font-bold text-base">Total Amount</span>
                                <span className="text-2xl font-black text-golden-dark">₹{selectedPlan.price}</span>
                            </div>
                        </div>
                    </div>

                    {/* Paying As */}
                    {user && (
                        <div className="px-8 py-4 border-b border-gray-100 bg-gray-50/50">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-golden/10 flex items-center justify-center text-golden-dark font-bold text-sm">
                                    {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-[#2A3B4C]">{user.fullName}</p>
                                    <p className="text-xs text-gray-400">{user.email}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Pay Button */}
                    <div className="p-8">
                        <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handlePayment}
                            disabled={loading}
                            className="w-full py-4 bg-gradient-to-r from-golden-dark via-golden to-golden-dark text-white font-bold rounded-2xl shadow-lg shadow-golden/20 hover:shadow-golden/40 transition-all flex justify-center items-center gap-2 text-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                `Pay ₹${selectedPlan.price}`
                            )}
                        </motion.button>

                        <div className="flex items-center justify-center gap-2 mt-5 text-xs text-gray-400">
                            <ShieldCheck className="w-4 h-4 text-golden-dark" />
                            Secured by Razorpay • 100% Safe & Encrypted
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Payment;
