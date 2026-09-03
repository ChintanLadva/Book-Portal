import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    Package,
    Calendar,
    MapPin,
    CreditCard,
    Copy,
    Check,
    Truck,
    ShoppingBag,
    Loader2,
    AlertTriangle,
    Printer,
    HelpCircle,
    CheckCircle2,
    Clock,
    User,
    Phone
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Swal from "sweetalert2";

const OrderTracking = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [copiedTrack, setCopiedTrack] = useState(false);
    const [copiedOrder, setCopiedOrder] = useState(false);

    const fetchOrderDetails = async () => {
        setLoading(true);
        try {
            const res = await fetch(`http://localhost:5000/api/orders/${id}`, {
                headers: {
                    Authorization: `Bearer ${user?.token}`
                }
            });

            if (res.ok) {
                const data = await res.json();
                setOrder(data);
                setError(null);
            } else {
                const errData = await res.json();
                setError(errData.message || "Failed to retrieve order details");
            }
        } catch (err) {
            console.error("Error fetching order:", err);
            setError("Unable to connect to the server. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user?.token && id) {
            fetchOrderDetails();
        }
    }, [user, id]);

    const handleCopy = (text, type) => {
        navigator.clipboard.writeText(text);
        if (type === "track") {
            setCopiedTrack(true);
            setTimeout(() => setCopiedTrack(false), 2000);
        } else {
            setCopiedOrder(true);
            setTimeout(() => setCopiedOrder(false), 2000);
        }
    };

    const handleCancelOrder = async () => {
        Swal.fire({
            title: "Cancel Order?",
            text: "Are you sure you want to cancel this order? This action cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#9ca3af",
            confirmButtonText: "Yes, cancel it!"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const res = await fetch(`http://localhost:5000/api/orders/${id}/cancel`, {
                        method: "PUT",
                        headers: {
                            Authorization: `Bearer ${user?.token}`
                        }
                    });

                    if (res.ok) {
                        Swal.fire({
                            icon: "success",
                            title: "Order Cancelled",
                            text: "Your order has been cancelled successfully.",
                            timer: 1800,
                            showConfirmButton: false
                        });
                        fetchOrderDetails();
                    } else {
                        const data = await res.json();
                        Swal.fire({
                            icon: "error",
                            title: "Failed",
                            text: data.message || "Could not cancel this order.",
                            confirmButtonColor: "#10B981"
                        });
                    }
                } catch (err) {
                    Swal.fire({
                        icon: "error",
                        title: "Network Error",
                        text: "Could not connect to the server.",
                        confirmButtonColor: "#10B981"
                    });
                }
            }
        });
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    const formatTime = (dateString) => {
        if (!dateString) return "";
        return new Date(dateString).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const steps = [
        { status: "placed", label: "Order Placed", desc: "Your order has been logged." },
        { status: "processing", label: "Processing", desc: "Order is being packed." },
        { status: "ready_to_ship", label: "Ready to Ship", desc: "Package ready for pickup." },
        { status: "shipped", label: "Shipped", desc: "In transit to carrier facility." },
        { status: "out_for_delivery", label: "Out For Delivery", desc: "Out for delivery with courier." },
        { status: "delivered", label: "Delivered", desc: "Package reached destination." }
    ];

    const getStatusIndex = (currentStatus) => {
        const orderOfStatus = ["placed", "processing", "ready_to_ship", "shipped", "out_for_delivery", "delivered"];
        return orderOfStatus.indexOf(currentStatus);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 font-sans">
                <div className="flex flex-col items-center">
                    <Loader2 className="w-12 h-12 animate-spin text-emerald-500 mb-4" />
                    <p className="text-gray-500 font-medium">Loading tracking status...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 font-sans">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-3xl p-8 max-w-md w-full shadow-sm border border-gray-100 text-center"
                >
                    <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <AlertTriangle size={36} className="text-rose-500" />
                    </div>
                    <h2 className="text-xl font-bold text-[#2A3B4C] mb-3">Error Loading Order</h2>
                    <p className="text-gray-500 mb-8">{error}</p>
                    <div className="flex gap-4">
                        <button
                            onClick={() => navigate("/store/orders")}
                            className="flex-1 px-4 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                        >
                            Back to Orders
                        </button>
                        <button
                            onClick={fetchOrderDetails}
                            className="flex-1 px-4 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    if (!order) return null;

    const currentStatusIndex = getStatusIndex(order.orderStatus);
    const isCancelled = order.orderStatus === "cancelled";
    const isCancellable = ["placed", "processing", "ready_to_ship"].includes(order.orderStatus);

    return (
        <div className="min-h-screen bg-gray-50/50 py-10 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-7xl mx-auto">

                {/* Navigation Back */}
                <div className="mb-6 flex items-center justify-between">
                    <button
                        onClick={() => navigate("/store/orders")}
                        className="inline-flex items-center gap-2 text-gray-500 hover:text-emerald-600 font-bold text-sm transition-colors group"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        Back to Orders
                    </button>
                    <div className="flex gap-2">
                        <button
                            onClick={() => window.print()}
                            className="p-2.5 bg-white border border-gray-200 rounded-xl text-gray-500 hover:text-emerald-600 hover:border-emerald-100 shadow-sm transition-all"
                            title="Print Invoice"
                        >
                            <Printer size={16} />
                        </button>
                    </div>
                </div>

                {/* Main Grid Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column: Progress, Timeline, & Details */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Order Identity & Dates Card */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
                                <div>
                                    <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${order.orderStatus === "delivered"
                                        ? "text-blue-600 bg-blue-50"
                                        : order.orderStatus === "cancelled"
                                            ? "text-rose-600 bg-rose-50"
                                            : "text-emerald-600 bg-emerald-50"
                                        }`}>
                                        {order.orderStatus === "delivered"
                                            ? "Order Delivered"
                                            : order.orderStatus === "cancelled"
                                                ? "Order Cancelled"
                                                : "Active Tracking"}
                                    </span>
                                    <h1 className="text-2xl font-black text-[#2A3B4C] mt-2 flex items-center gap-2">
                                        Order #{order.orderNumber || order._id.slice(-8).toUpperCase()}
                                        <button
                                            onClick={() => handleCopy(order.orderNumber?.toString() || order._id, "order")}
                                            className="text-gray-400 hover:text-emerald-600 p-1 transition-colors"
                                            title="Copy Order ID"
                                        >
                                            {copiedOrder ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                                        </button>
                                    </h1>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row justify-between pt-6 text-sm gap-6 sm:gap-4">
                                <div>
                                    <p className="text-gray-400 font-medium">Tracking Number</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <p className="font-bold text-gray-700 font-mono">{order.trackingId || "Generating..."}</p>
                                        {order.trackingId && (
                                            <button
                                                onClick={() => handleCopy(order.trackingId, "track")}
                                                className="text-gray-400 hover:text-emerald-600 p-1 transition-colors"
                                                title="Copy Tracking ID"
                                            >
                                                {copiedTrack ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-10 sm:gap-15">
                                    <div className="text-left">
                                        <p className="text-gray-400 font-medium">Order Date</p>
                                        <p className="font-bold text-gray-700 mt-1">{formatDate(order.createdAt)}</p>
                                    </div>
                                    <div className="text-left">
                                        <p className="text-gray-400 font-medium">
                                            {order.orderStatus === "delivered" ? "Delivered On" : "Estimated Delivery"}
                                        </p>
                                        <p className="font-bold text-gray-700 mt-1">
                                            {isCancelled
                                                ? "Cancelled"
                                                : order.orderStatus === "delivered"
                                                    ? formatDate(order.statusHistory?.find(h => h.status === "delivered")?.timestamp || order.updatedAt)
                                                    : formatDate(order.estimatedDelivery || new Date(new Date(order.createdAt).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString())
                                            }
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Visual Progress Stepper */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm overflow-hidden">
                            <h2 className="text-lg font-bold text-[#2A3B4C] mb-6">Delivery Progress</h2>

                            {isCancelled ? (
                                <div className="bg-rose-50 border border-rose-100 rounded-xl p-5 flex items-center gap-4">
                                    <div className="p-3 bg-rose-500 rounded-xl text-white shrink-0">
                                        <AlertTriangle size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-rose-800">This order has been cancelled</h3>
                                        <p className="text-sm text-rose-600 mt-0.5">
                                            Refund has been processed if payment was done online.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="relative pt-4 pb-2">
                                    {/* Line connecting the dots (Horizontal on desktop, vertical on mobile) */}
                                    <div className="absolute top-[38px] left-[26px] right-[26px] h-1 bg-gray-100 hidden md:block z-0">
                                        <div
                                            className="h-full bg-emerald-500 transition-all duration-700 ease-in-out"
                                            style={{ width: `${(Math.max(0, currentStatusIndex) / (steps.length - 1)) * 100}%` }}
                                        />
                                    </div>

                                    {/* Mobile Vertical line */}
                                    <div className="absolute top-[28px] bottom-[28px] left-[22px] w-1 bg-gray-100 md:hidden z-0">
                                        <div
                                            className="w-full bg-emerald-500 transition-all duration-700 ease-in-out"
                                            style={{ height: `${(Math.max(0, currentStatusIndex) / (steps.length - 1)) * 100}%` }}
                                        />
                                    </div>

                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-start relative z-10 gap-6 md:gap-0">
                                        {steps.map((step, index) => {
                                            const isCompleted = index <= currentStatusIndex;
                                            const isActive = index === currentStatusIndex;

                                            return (
                                                <div
                                                    key={step.status}
                                                    className="flex md:flex-col items-center md:text-center flex-1 w-full md:w-auto gap-4 md:gap-2"
                                                >
                                                    {/* Node icon / dot */}
                                                    <div
                                                        className={`w-12 h-12 rounded-full flex items-center justify-center border-4 transition-all duration-300 z-10 ${isCompleted
                                                            ? "bg-emerald-500 border-emerald-100 text-white shadow-lg shadow-emerald-500/20"
                                                            : "bg-white border-gray-100 text-gray-400"
                                                            } ${isActive ? "ring-2 ring-emerald-500 ring-offset-2 scale-110" : ""}`}
                                                    >
                                                            <>
                                                                {index === 0 && <Clock size={18} />}
                                                                {index === 1 && <Package size={18} />}
                                                                {index === 2 && <CheckCircle2 size={18} />}
                                                                {index === 3 && <Truck size={18} />}
                                                                {index === 4 && <MapPin size={18} />}
                                                                {index === 5 && <ShoppingBag size={18} />}
                                                            </>
                                                    </div>

                                                    {/* Labels */}
                                                    <div className="text-left md:text-center">
                                                        <p className={`text-sm font-bold ${isCompleted ? "text-[#2A3B4C]" : "text-gray-400"
                                                            }`}>
                                                            {step.label}
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-0.5 max-w-[150px] hidden md:block mx-auto">
                                                            {step.desc}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Status Updates Timeline / Logs */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                            <h2 className="text-lg font-bold text-[#2A3B4C] mb-6">Status History</h2>

                            <div className="relative border-l border-gray-100 ml-4 pl-6 space-y-8">
                                {(() => {
                                    if (!order.statusHistory || order.statusHistory.length === 0) {
                                        return (
                                            <div className="relative">
                                                <span className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-emerald-500 border-emerald-200 ring-4 ring-emerald-50" />
                                                <div>
                                                    <h3 className="text-sm font-bold text-[#2A3B4C]">Order Pending</h3>
                                                    <p className="text-xs text-gray-400 mt-1">Order registered successfully.</p>
                                                </div>
                                            </div>
                                        );
                                    }

                                    // Filter out duplicates, keeping only the latest occurrence of each status
                                    const cleanHistory = [];
                                    const seenStatuses = new Set();
                                    const reversedHistory = order.statusHistory.slice().reverse();

                                    for (const history of reversedHistory) {
                                        if (!seenStatuses.has(history.status)) {
                                            cleanHistory.push(history);
                                            seenStatuses.add(history.status);
                                        }
                                    }

                                    // Reverse again to show oldest at top, newest at bottom
                                    cleanHistory.reverse();

                                    return cleanHistory.map((history, idx) => {
                                        const isLatest = idx === cleanHistory.length - 1;

                                        return (
                                            <div key={idx} className="relative">
                                                {/* Node indicator */}
                                                <span className={`absolute -left-[33px] top-1 bg-white text-emerald-500 rounded-full flex items-center justify-center ${isLatest ? 'ring-4 ring-emerald-50' : ''}`}>
                                                    <Check size={16} strokeWidth={3} />
                                                </span>

                                                <div>
                                                    <div className="flex items-center gap-3">
                                                        <h3 className={`text-sm font-bold capitalize ${isLatest ? "text-[#2A3B4C]" : "text-gray-500"
                                                            }`}>
                                                            {history.status.replace(/_/g, " ")}
                                                        </h3>
                                                        <span className="text-xs text-gray-400 font-medium">
                                                            {formatDate(history.timestamp)} at {formatTime(history.timestamp)}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-400 mt-1 italic font-medium">
                                                        {history.note || `Order marked as ${history.status}`}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    });
                                })()}
                            </div>
                        </div>

                    </div>

                    {/* Right Column: Address, Items, summary */}
                    <div className="space-y-6">

                        {/* Delivery Address & Customer Info */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
                                Shipping & Contact
                            </h3>

                            <div className="space-y-4">
                                <div className="flex gap-3">
                                    <User size={16} className="text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-bold text-gray-800">{order.shippingAddress?.fullName}</p>
                                        <p className="text-xs text-gray-400">{order.user?.email}</p>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <Phone size={16} className="text-gray-400 mt-0.5" />
                                    <span className="text-sm text-gray-700 font-medium">{order.shippingAddress?.phone}</span>
                                </div>
                                <div className="flex gap-3 pt-2 border-t border-gray-50">
                                    <MapPin size={16} className="text-gray-400 mt-0.5" />
                                    <div>
                                        <p className="text-sm text-gray-700 leading-relaxed">
                                            {order.shippingAddress?.address}
                                        </p>
                                        <p className="text-sm text-gray-500 mt-0.5">
                                            {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment & Receipt Summary */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
                                Payment Details
                            </h3>

                            <div className="space-y-3 text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500">Method</span>
                                    <span className="font-bold text-[#2A3B4C] uppercase">
                                        {order.paymentMethod === "online" ? "Online Payment" : "Cash On Delivery (COD)"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500">Status</span>
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${order.paymentStatus === "paid"
                                        ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                        : "bg-amber-50 text-amber-600 border border-amber-100"
                                        }`}>
                                        {order.paymentStatus === "paid" ? "Paid" : "Pending"}
                                    </span>
                                </div>

                                <div className="pt-3 border-t border-gray-100 space-y-2">
                                    <div className="flex items-center justify-between text-xs text-gray-500">
                                        <span>Subtotal</span>
                                        <span>₹{(order.totalAmount - (order.totalAmount > 499 ? 0 : 40)).toFixed(2)}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-gray-500">
                                        <span>Shipping</span>
                                        <span>{order.totalAmount > 499 ? "FREE" : "₹40.00"}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-base font-black text-[#2A3B4C] pt-2">
                                        <span>Total Amount</span>
                                        <span>₹{order.totalAmount?.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Items List */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
                                Order Items ({order.items?.length || 0})
                            </h3>

                            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                                {order.items?.map((item, idx) => {
                                    const book = item.book;
                                    const coverUrl = book?.coverImage
                                        ? `http://localhost:5000${book.coverImage}`
                                        : null;

                                    return (
                                        <div key={idx} className="flex gap-3 items-start">
                                            <div className="w-12 h-16 bg-gray-50 rounded-lg overflow-hidden border border-gray-100 shrink-0">
                                                {coverUrl ? (
                                                    <img
                                                        src={coverUrl}
                                                        alt={book?.title || "Book Cover"}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Package size={16} className="text-gray-300" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-xs font-bold text-gray-800 truncate" title={book?.title}>
                                                    {book?.title || "Book details unavailable"}
                                                </h4>
                                                <p className="text-[10px] text-gray-400 font-medium truncate">
                                                    {book?.author || "Unknown Author"}
                                                </p>
                                                <div className="flex items-center justify-between mt-1">
                                                    <span className="text-[11px] text-gray-500 font-medium">
                                                        Qty: <span className="font-bold text-gray-700">{item.quantity}</span>
                                                    </span>
                                                    <span className="text-xs font-bold text-gray-800">
                                                        ₹{(item.price * item.quantity).toFixed(2)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Customer Support & Cancel actions */}
                        <div className="flex flex-col gap-3">
                            {isCancellable && (
                                <button
                                    onClick={handleCancelOrder}
                                    className="w-full py-3.5 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-500 font-bold rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
                                >
                                    Cancel Order
                                </button>
                            )}
                            <a
                                href="/store#support"
                                className="w-full py-3.5 bg-white border border-gray-200 text-gray-500 hover:text-[#2A3B4C] hover:border-gray-300 font-bold rounded-xl transition-all text-sm flex items-center justify-center gap-2 text-center shadow-sm"
                            >
                                <HelpCircle size={16} /> Needs Help? Contact Us
                            </a>
                        </div>

                    </div>

                </div>

            </div>
        </div>
    );
};

export default OrderTracking;
