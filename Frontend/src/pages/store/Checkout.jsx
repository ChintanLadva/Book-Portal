import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, ShieldCheck, MapPin, CreditCard, Truck, Package, Check, Banknote, Smartphone, QrCode } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import Swal from "sweetalert2";

const API_URL = "http://localhost:5000/api/orders";

const INDIAN_STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
    "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Delhi", "Jammu and Kashmir", "Ladakh"
];

const Checkout = () => {
    const { cart, cartItemCount, cartTotal, fetchCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState("online");
    const [address, setAddress] = useState({
        fullName: user?.fullName || "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
    });

    const shipping = cartTotal > 499 ? 0 : cartTotal > 0 ? 40 : 0;
    const finalTotal = cartTotal + shipping;

    const handleChange = (e) => {
        setAddress({ ...address, [e.target.name]: e.target.value });
    };

    const validateForm = () => {
        const { fullName, phone, address: addr, city, state, pincode } = address;
        if (!fullName || !phone || !addr || !city || !state || !pincode) {
            Swal.fire({ icon: "warning", title: "Incomplete Address", text: "Please fill all shipping fields.", confirmButtonColor: "#10B981" });
            return false;
        }
        if (!/^\d{10}$/.test(phone)) {
            Swal.fire({ icon: "warning", title: "Invalid Phone", text: "Enter a valid 10-digit phone number.", confirmButtonColor: "#10B981" });
            return false;
        }
        if (!/^\d{6}$/.test(pincode)) {
            Swal.fire({ icon: "warning", title: "Invalid Pincode", text: "Enter a valid 6-digit pincode.", confirmButtonColor: "#10B981" });
            return false;
        }
        return true;
    };

    // COD Order
    const placeCodOrder = async () => {
        setLoading(true);
        try {
            const res = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
                body: JSON.stringify({ shippingAddress: address, paymentMethod: "cod" }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to place order");

            await fetchCart();
            Swal.fire({ icon: "success", title: "Order Placed! 🎉", text: `Your order #${data.trackingId} has been placed successfully.`, confirmButtonColor: "#10B981" })
                .then(() => navigate(`/store/orders/${data._id}`));
        } catch (err) {
            console.error('COD order error:', err);
            Swal.fire({ icon: "error", title: "Order Failed", text: err.message || "Something went wrong. Please try again.", confirmButtonColor: "#10B981" });
        } finally {
            setLoading(false);
        }
    };

    // Online Payment via Razorpay
    const placeOnlineOrder = async () => {
        // Guard: check if Razorpay SDK is loaded
        if (typeof window.Razorpay === 'undefined') {
            Swal.fire({ icon: "error", title: "Payment Error", text: "Payment service not loaded. Please refresh the page and try again.", confirmButtonColor: "#10B981" });
            return;
        }

        setLoading(true);
        try {
            // Step 1: Create Razorpay order
            const orderRes = await fetch(`${API_URL}/create-razorpay-order`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
            });
            const orderData = await orderRes.json();
            if (!orderRes.ok) throw new Error(orderData.message || "Failed to create payment order");

            // Step 2: Open Razorpay checkout with all payment methods enabled
            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: orderData.currency,
                name: "BookPortal Store",
                description: `Order - ${cartItemCount} item(s)`,
                order_id: orderData.orderId,
                handler: async function (response) {
                    try {
                        // Step 3: Verify payment & place order
                        const verifyRes = await fetch(`${API_URL}/verify-payment`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                shippingAddress: address,
                            }),
                        });
                        const verifyData = await verifyRes.json();
                        if (!verifyRes.ok) throw new Error(verifyData.message || "Verification failed");

                        await fetchCart();
                        Swal.fire({ icon: "success", title: "Payment Successful! 🎉", text: `Order #${verifyData.trackingId} placed successfully.`, confirmButtonColor: "#10B981" })
                            .then(() => navigate(`/store/orders/${verifyData._id}`));
                    } catch (err) {
                        Swal.fire({ icon: "error", title: "Verification Failed", text: err.message, confirmButtonColor: "#10B981" });
                    }
                },
                prefill: { name: user.fullName || "", email: user.email || "", contact: address.phone },
                theme: { color: "#059669" },
                modal: { ondismiss: () => setLoading(false) },
                config: {
                    display: {
                        blocks: {
                            upi: {
                                name: "UPI Payment",
                                instruments: [
                                    { method: "upi", flows: ["collect", "intent", "qr"] }
                                ]
                            },
                            cards: {
                                name: "Card Payment",
                                instruments: [
                                    { method: "card" }
                                ]
                            },
                            netbanking: {
                                name: "Net Banking",
                                instruments: [
                                    { method: "netbanking" }
                                ]
                            },
                            wallet: {
                                name: "Wallet",
                                instruments: [
                                    { method: "wallet" }
                                ]
                            }
                        },
                        sequence: ["block.upi", "block.cards", "block.netbanking", "block.wallet"],
                        preferences: {
                            show_default_blocks: true
                        }
                    }
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.on("payment.failed", function (response) {
                setLoading(false);
                Swal.fire({ icon: "error", title: "Payment Failed", text: response.error.description || "Something went wrong.", confirmButtonColor: "#10B981" });
            });
            rzp.open();
            setLoading(false);
        } catch (error) {
            setLoading(false);
            console.error('Online payment error:', error);
            Swal.fire({ icon: "error", title: "Error", text: error.message || "Something went wrong. Please try again.", confirmButtonColor: "#10B981" });
        }
    };

    const handlePlaceOrder = () => {
        if (!validateForm()) return;
        if (cartItemCount === 0) {
            Swal.fire({ icon: "warning", title: "Cart Empty", text: "Add items to cart first.", confirmButtonColor: "#10B981" });
            return;
        }
        if (paymentMethod === "cod") placeCodOrder();
        else placeOnlineOrder();
    };

    if (cartItemCount === 0) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
                <Package size={64} className="text-gray-300 mb-4" />
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
                <p className="text-gray-500 mb-6">Add some books before checking out.</p>
                <Link to="/store" className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors">
                    Browse Store
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white py-8 px-4 sm:px-6 lg:px-12 font-sans">
            <div className="max-w-6xl mx-auto">
                {/* Back */}
                <Link to="/store/cart" className="inline-flex items-center gap-2 text-gray-400 hover:text-emerald-600 transition-colors mb-8 text-sm font-medium">
                    <ArrowLeft className="w-4 h-4" /> Back to Cart
                </Link>

                <h1 className="text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-8">Checkout</h1>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left — Form */}
                    <div className="lg:col-span-7 space-y-6">
                        {/* Shipping Address */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                                    <MapPin size={20} className="text-emerald-600" />
                                </div>
                                <h2 className="text-lg font-bold text-gray-900">Shipping Address</h2>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Full Name</label>
                                    <input name="fullName" value={address.fullName} onChange={handleChange} placeholder="John Doe"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Phone Number</label>
                                    <input name="phone" value={address.phone} onChange={handleChange} placeholder="9876543210" maxLength={10}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Pincode</label>
                                    <input name="pincode" value={address.pincode} onChange={handleChange} placeholder="380001" maxLength={6}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm" />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Address</label>
                                    <textarea name="address" value={address.address} onChange={handleChange} placeholder="House no., Street, Area, Landmark" rows={2}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm resize-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">City</label>
                                    <input name="city" value={address.city} onChange={handleChange} placeholder="Ahmedabad"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">State</label>
                                    <select name="state" value={address.state} onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm bg-white">
                                        <option value="">Select State</option>
                                        {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>
                        </motion.div>

                        {/* Payment Method */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                                    <CreditCard size={20} className="text-emerald-600" />
                                </div>
                                <h2 className="text-lg font-bold text-gray-900">Payment Method</h2>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {/* Online */}
                                <button onClick={() => setPaymentMethod("online")}
                                    className={`relative p-5 rounded-xl border-2 transition-all text-left cursor-pointer ${paymentMethod === "online" ? "border-emerald-500 bg-emerald-50/50 shadow-sm" : "border-gray-200 hover:border-gray-300"}`}>
                                    {paymentMethod === "online" && (
                                        <div className="absolute top-3 right-3 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                                            <Check size={12} className="text-white" strokeWidth={3} />
                                        </div>
                                    )}
                                    <CreditCard size={24} className={paymentMethod === "online" ? "text-emerald-600 mb-2" : "text-gray-400 mb-2"} />
                                    <p className="font-bold text-sm text-gray-900">Pay Online</p>
                                    <p className="text-xs text-gray-500 mt-0.5">UPI, Cards, QR Code, Net Banking</p>
                                    <div className="flex items-center gap-2 mt-3">
                                        <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-md">
                                            <CreditCard size={12} className="text-gray-500" />
                                            <span className="text-[10px] font-semibold text-gray-500">Card</span>
                                        </div>
                                        <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-md">
                                            <Smartphone size={12} className="text-gray-500" />
                                            <span className="text-[10px] font-semibold text-gray-500">UPI</span>
                                        </div>
                                        <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-md">
                                            <QrCode size={12} className="text-gray-500" />
                                            <span className="text-[10px] font-semibold text-gray-500">QR</span>
                                        </div>
                                    </div>
                                </button>

                                {/* COD */}
                                <button onClick={() => setPaymentMethod("cod")}
                                    className={`relative p-5 rounded-xl border-2 transition-all text-left cursor-pointer ${paymentMethod === "cod" ? "border-emerald-500 bg-emerald-50/50 shadow-sm" : "border-gray-200 hover:border-gray-300"}`}>
                                    {paymentMethod === "cod" && (
                                        <div className="absolute top-3 right-3 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                                            <Check size={12} className="text-white" strokeWidth={3} />
                                        </div>
                                    )}
                                    <Banknote size={24} className={paymentMethod === "cod" ? "text-emerald-600 mb-2" : "text-gray-400 mb-2"} />
                                    <p className="font-bold text-sm text-gray-900">Cash on Delivery</p>
                                    <p className="text-xs text-gray-500 mt-0.5">Pay when delivered</p>
                                    <div className="flex items-center gap-2 mt-3">
                                        <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-md">
                                            <Banknote size={12} className="text-gray-500" />
                                            <span className="text-[10px] font-semibold text-gray-500">Cash</span>
                                        </div>
                                        <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-md">
                                            <Package size={12} className="text-gray-500" />
                                            <span className="text-[10px] font-semibold text-gray-500">On Delivery</span>
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </motion.div>
                    </div>

                    {/* Right — Order Summary */}
                    <div className="lg:col-span-5">
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-28">
                            <h2 className="text-lg font-bold text-gray-900 mb-5">Order Summary</h2>

                            {/* Items */}
                            <div className="space-y-3 max-h-60 overflow-y-auto mb-5 pr-1" style={{ scrollbarWidth: 'thin' }}>
                                {cart?.items?.map((item) => {
                                    const book = item.book;
                                    if (!book) return null;
                                    const coverImg = book.coverImage ? (book.coverImage.startsWith('http') ? book.coverImage : `http://localhost:5000${book.coverImage}`) : null;
                                    return (
                                        <div key={book._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                            <div className="w-12 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                                                {coverImg ? (
                                                    <img src={coverImg} alt={book.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center"><Package size={16} className="text-gray-300" /></div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-gray-900 truncate">{book.title}</p>
                                                <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                                            </div>
                                            <span className="text-sm font-bold text-gray-900 shrink-0">₹{book.price * item.quantity}</span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Totals */}
                            <div className="border-t border-gray-100 pt-4 space-y-3 text-sm">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal ({cartItemCount} items)</span>
                                    <span className="font-semibold text-gray-900">₹{cartTotal}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span className="flex items-center gap-1.5"><Truck size={14} /> Shipping</span>
                                    {shipping === 0 ? (
                                        <span className="font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-xs uppercase tracking-wider">Free</span>
                                    ) : (
                                        <span className="font-semibold text-gray-900">₹{shipping}</span>
                                    )}
                                </div>
                                <div className="border-t border-gray-100 pt-3 flex justify-between items-end">
                                    <span className="font-bold text-gray-900">Total</span>
                                    <span className="text-2xl font-black text-gray-900">₹{finalTotal}</span>
                                </div>
                            </div>

                            {/* Place Order Button */}
                            <motion.button
                                whileHover={{ y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handlePlaceOrder}
                                disabled={loading}
                                className="w-full mt-6 py-4 bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 hover:shadow-emerald-500/30 transition-all flex justify-center items-center gap-2 text-base cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : paymentMethod === "online" ? (
                                    `Pay ₹${finalTotal}`
                                ) : (
                                    `Place Order — ₹${finalTotal}`
                                )}
                            </motion.button>

                            {/* Trust */}
                            <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-400">
                                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                                {paymentMethod === "online" ? "Secured by Razorpay • 100% Safe" : "Pay securely on delivery"}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
