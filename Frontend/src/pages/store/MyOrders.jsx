import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Loader2, ArrowRight, Package, Calendar, ChevronRight, XCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Swal from "sweetalert2";

const MyOrders = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState("all"); // 'all', 'placed', 'shipped', 'delivered', 'cancelled'

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await fetch("http://localhost:5000/api/orders", {
                headers: {
                    Authorization: `Bearer ${user?.token}`
                }
            });

            if (res.ok) {
                const data = await res.json();
                setOrders(data);
            } else {
                console.error("Failed to fetch orders");
            }
        } catch (error) {
            console.error("Fetch orders error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user?.token) {
            fetchOrders();
        }
    }, [user]);

    const handleCancelOrder = async (orderId, e) => {
        e.stopPropagation(); // Avoid triggering parent navigation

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
                    const res = await fetch(`http://localhost:5000/api/orders/${orderId}/cancel`, {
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
                        fetchOrders();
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

    const filters = [
        { id: "all", label: "All Orders" },
        { id: "placed", label: "Placed" },
        { id: "processing", label: "Processing" },
        { id: "ready_to_ship", label: "Ready to Ship" },
        { id: "shipped", label: "Shipped" },
        { id: "out_for_delivery", label: "Out For Delivery" },
        { id: "delivered", label: "Delivered" },
        { id: "cancelled", label: "Cancelled" }
    ];

    const filteredOrders = activeFilter === "all"
        ? orders
        : orders.filter(o => o.orderStatus === activeFilter);

    const getStatusBadge = (status) => {
        switch (status) {
            case "placed": return { bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-100", label: "Placed" };
            case "processing": return { bg: "bg-purple-50", text: "text-purple-600", border: "border-purple-100", label: "Processing" };
            case "ready_to_ship": return { bg: "bg-indigo-50", text: "text-indigo-600", border: "border-indigo-100", label: "Ready to Ship" };
            case "shipped": return { bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-100", label: "Shipped" };
            case "out_for_delivery": return { bg: "bg-orange-50", text: "text-orange-600", border: "border-orange-100", label: "Out For Delivery" };
            case "delivered": return { bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-100", label: "Delivered" };
            case "cancelled": return { bg: "bg-rose-50", text: "text-rose-600", border: "border-rose-100", label: "Cancelled" };
            default: return { bg: "bg-gray-50", text: "text-gray-600", border: "border-gray-100", label: status };
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center p-6 lg:p-12 font-sans">
                <div className="flex flex-col items-center">
                    <Loader2 className="w-12 h-12 animate-spin text-emerald-500 mb-4" />
                    <p className="text-gray-500 font-medium">Retrieving your orders...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white p-6 lg:p-12 font-sans">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                        <h1 className="text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding">
                            My Orders
                        </h1>
                        <p className="text-gray-500 mt-1 font-medium text-sm">
                            Manage and track your store orders
                        </p>
                    </motion.div>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
                    {filters.map((filter) => {
                        const count = filter.id === "all" ? orders.length : orders.filter(o => o.orderStatus === filter.id).length;
                        return (
                            <button
                                key={filter.id}
                                onClick={() => setActiveFilter(filter.id)}
                                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${activeFilter === filter.id
                                        ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                                        : "bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700"
                                    }`}
                            >
                                {filter.label}
                                {count > 0 && (
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${activeFilter === filter.id ? "bg-white/20 text-white" : "bg-gray-200 text-gray-500"
                                        }`}>
                                        {count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {filteredOrders.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-3xl p-12 shadow-sm border border-gray-100 text-center max-w-2xl mx-auto mt-12"
                    >
                        <div className="w-32 h-32 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <ShoppingBag size={48} className="text-emerald-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-[#2A3B4C] mb-3">No orders placed yet</h2>
                        <p className="text-gray-500 mb-8 max-w-md mx-auto">Start exploring our book collection and place your first order!</p>
                        <Link
                            to="/store/books"
                            className="inline-flex items-center gap-2 bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20"
                        >
                            <ShoppingBag size={20} />
                            Explore Books
                        </Link>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {filteredOrders.map((order, idx) => {
                            const status = getStatusBadge(order.orderStatus);
                            const isCancellable = ["placed", "processing", "ready_to_ship"].includes(order.orderStatus);

                            return (
                                <motion.div
                                    key={order._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    onClick={() => navigate(`/store/orders/${order._id}`)}
                                    className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 hover:shadow-lg hover:border-emerald-100 transition-all cursor-pointer group"
                                >
                                    {/* Order Header */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2.5 bg-emerald-50 rounded-xl">
                                                <Package className="w-5 h-5 text-emerald-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-800">Order #{order._id?.slice(-8).toUpperCase()}</p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <Calendar size={12} className="text-gray-400" />
                                                    <span className="text-xs text-gray-400 font-medium">{formatDate(order.createdAt)}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <span className={`${status.bg} ${status.text} ${status.border} border text-xs px-3 py-1 rounded-full font-bold`}>
                                                {status.label}
                                            </span>
                                            {isCancellable && (
                                                <button
                                                    onClick={(e) => handleCancelOrder(order._id, e)}
                                                    className="text-xs font-bold text-rose-500 hover:text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-1 rounded-full transition-all flex items-center gap-1"
                                                >
                                                    <XCircle size={12} /> Cancel
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Order Items Preview */}
                                    <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
                                        {order.items?.slice(0, 4).map((item, i) => (
                                            <div key={i} className="w-14 h-20 rounded-lg overflow-hidden border border-gray-100 shrink-0 bg-gray-50">
                                                {item.book?.coverImage ? (
                                                    <img
                                                        src={`http://localhost:5000${item.book.coverImage}`}
                                                        alt={item.book.title}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Package size={16} className="text-gray-300" />
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        {order.items?.length > 4 && (
                                            <div className="w-14 h-20 rounded-lg border border-gray-100 shrink-0 bg-gray-50 flex items-center justify-center text-xs font-bold text-gray-400">
                                                +{order.items.length - 4}
                                            </div>
                                        )}
                                    </div>

                                    {/* Order Footer */}
                                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                                        <div className="flex items-center gap-4">
                                            <span className="text-xs text-gray-400 font-medium">{order.items?.length || 0} item(s)</span>
                                            <span className="text-sm font-black text-gray-800">₹{order.totalAmount?.toFixed(2)}</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-sm font-bold text-emerald-500 group-hover:text-emerald-600 transition-colors">
                                            {order.orderStatus === "delivered" || order.orderStatus === "cancelled" 
                                                ? "View Details" 
                                                : "Track Order"} 
                                            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default MyOrders;
