import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Package, Truck, CheckCircle, Loader2, Edit2, ShieldCheck, TrendingUp, BookOpen, MessageSquare, Trash2, Star, ClipboardList, Eye, X, MapPin, CreditCard, User, Phone, Hash } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Swal from "sweetalert2";

const API_URL = "http://localhost:5000/api";

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

const StatCard = ({ icon: Icon, label, value, highlight }) => (
    <motion.div
        variants={item}
        whileHover={{ y: -4, scale: 1.02 }}
        className={`relative overflow-hidden p-6 rounded-2xl border flex items-center gap-5 transition-all shadow-sm ${highlight
                ? "bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 border-emerald-400 shadow-emerald-500/20"
                : "bg-white border-gray-100"
            }`}
    >
        {/* Background decoration */}
        <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 ${highlight ? "bg-white" : "bg-emerald-500"}`} />

        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${highlight ? "bg-white/30" : "bg-emerald-50"
            }`}>
            <Icon size={28} className={highlight ? "text-white" : "text-emerald-600"} />
        </div>
        <div>
            <p className={`text-sm font-medium ${highlight ? "text-emerald-50" : "text-gray-400"}`}>{label}</p>
            <h3 className={`text-3xl font-extrabold mt-0.5 ${highlight ? "text-white" : "text-[#2A3B4C]"}`}>{value}</h3>
        </div>
    </motion.div>
);

const StoreAdminPanel = () => {
    const { user } = useAuth();
    
    // State
    const [activeTab, setActiveTab] = useState("orders");
    const [orders, setOrders] = useState([]);
    const [books, setBooks] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalRevenue: 0, pendingOrders: 0, completedOrders: 0, totalBooks: 0 });
    const [selectedOrder, setSelectedOrder] = useState(null);

    // Pagination
    const [orderPage, setOrderPage] = useState(1);
    const [bookPage, setBookPage] = useState(1);
    const [contactPage, setContactPage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const headers = { Authorization: `Bearer ${user.token}` };
                const [ordersRes, booksRes, contactsRes] = await Promise.all([
                    fetch(`${API_URL}/orders/all`, { headers }),
                    fetch(`${API_URL}/admin/books?mode=store`, { headers }),
                    fetch(`${API_URL}/admin/contacts?mode=store`, { headers })
                ]);

                if (ordersRes.ok) {
                    const data = await ordersRes.json();
                    setOrders(data);
                    
                    let revenue = 0, pending = 0, completed = 0;
                    data.forEach(order => {
                        if (order.orderStatus !== 'cancelled') revenue += order.totalAmount;
                        if (['placed', 'processing'].includes(order.orderStatus)) pending++;
                        if (order.orderStatus === 'delivered') completed++;
                    });
                    
                    setStats(s => ({ ...s, totalRevenue: revenue, pendingOrders: pending, completedOrders: completed }));
                }

                if (booksRes.ok) {
                    const booksData = await booksRes.json();
                    setBooks(booksData);
                    setStats(s => ({ ...s, totalBooks: booksData.length }));
                }

                if (contactsRes.ok) {
                    const contactsData = await contactsRes.json();
                    setContacts(contactsData);
                }

            } catch (error) {
                console.error("Failed to fetch store admin data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    // Handlers
    const handleUpdateStatus = async (orderId, currentStatus) => {
        const { value: status } = await Swal.fire({
            title: 'Update Order Status',
            input: 'select',
            inputOptions: {
                'placed': 'Placed',
                'processing': 'Processing',
                'ready_to_ship': 'Ready to Ship',
                'shipped': 'Shipped',
                'out_for_delivery': 'Out for Delivery',
                'delivered': 'Delivered',
                'cancelled': 'Cancelled'
            },
            inputPlaceholder: 'Select a status',
            inputValue: currentStatus,
            showCancelButton: true,
            confirmButtonColor: '#10B981'
        });

        if (status) {
            try {
                const res = await fetch(`${API_URL}/orders/${orderId}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
                    body: JSON.stringify({ status })
                });

                if (res.ok) {
                    const updatedOrder = await res.json();
                    setOrders(orders.map(o => o._id === orderId ? updatedOrder : o));
                    if (selectedOrder && selectedOrder._id === orderId) setSelectedOrder(updatedOrder);
                    Swal.fire({ title: 'Updated!', icon: 'success', timer: 1500, showConfirmButton: false });
                } else {
                    throw new Error('Failed to update status');
                }
            } catch (err) {
                Swal.fire('Error', err.message, 'error');
            }
        }
    };

    const statusLabel = (s) => {
        const map = { placed: 'Placed', processing: 'Processing', ready_to_ship: 'Ready to Ship', shipped: 'Shipped', out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled' };
        return map[s] || s;
    };

    const statusColor = (s) => {
        const map = { delivered: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-red-100 text-red-700', shipped: 'bg-amber-100 text-amber-700', out_for_delivery: 'bg-orange-100 text-orange-700', ready_to_ship: 'bg-indigo-100 text-indigo-700', processing: 'bg-purple-100 text-purple-700', placed: 'bg-blue-100 text-blue-700' };
        return map[s] || 'bg-gray-100 text-gray-700';
    };

    const handleDeleteContact = async (contactId) => {
        const result = await Swal.fire({
            title: "Delete this message?",
            text: "This action cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#10B981",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Yes, delete it!"
        });

        if (!result.isConfirmed) return;

        try {
            const res = await fetch(`${API_URL}/admin/contacts/${contactId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${user.token}` },
            });

            if (!res.ok) throw new Error("Failed to delete message");

            setContacts(contacts.filter((c) => c._id !== contactId));
            Swal.fire({ title: "Deleted!", text: "Message has been deleted.", icon: "success", timer: 2000, showConfirmButton: false });
        } catch (err) {
            Swal.fire({ title: "Error!", text: err.message, icon: "error" });
        }
    };

    // Pagination Derived State
    const displayedOrders = orders.slice((orderPage - 1) * ITEMS_PER_PAGE, orderPage * ITEMS_PER_PAGE);
    const totalOrderPages = Math.ceil(orders.length / ITEMS_PER_PAGE);

    const displayedBooks = books.slice((bookPage - 1) * ITEMS_PER_PAGE, bookPage * ITEMS_PER_PAGE);
    const totalBookPages = Math.ceil(books.length / ITEMS_PER_PAGE);

    const displayedContacts = contacts.slice((contactPage - 1) * ITEMS_PER_PAGE, contactPage * ITEMS_PER_PAGE);
    const totalContactPages = Math.ceil(contacts.length / ITEMS_PER_PAGE);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
                    <p className="text-gray-400 font-medium">Loading Store Admin...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 p-6 lg:p-12">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="mb-10">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="text-emerald-600 w-8 h-8" />
                        <h1 className="text-3xl font-bold text-[#2A3B4C] libre-baskerville-branding">Store Admin</h1>
                    </div>
                    <p className="text-gray-400 mt-2">Manage orders, books inventory, and customer messages.</p>
                </motion.div>

                {/* Stats Cards */}
                <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-6 mb-10">
                    <StatCard icon={TrendingUp} label="Total Revenue" value={`₹${stats.totalRevenue}`} highlight={true} />
                    <StatCard icon={Package} label="Pending Orders" value={stats.pendingOrders} highlight={false} />
                    <StatCard icon={CheckCircle} label="Completed Orders" value={stats.completedOrders} highlight={false} />
                    <StatCard icon={BookOpen} label="Total Books" value={stats.totalBooks} highlight={false} />
                </motion.div>

                {/* Tabs */}
                <div className="flex gap-2 mb-6">
                    <button
                        onClick={() => { setActiveTab("orders"); setOrderPage(1); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "orders"
                                ? "bg-gradient-to-r from-emerald-400 to-emerald-600 text-white shadow-md shadow-emerald-500/20"
                                : "bg-white text-gray-500 border border-gray-200 hover:border-emerald-400 hover:text-emerald-600"
                            }`}
                    >
                        <ClipboardList size={15} />
                        Orders ({orders.length})
                    </button>
                    <button
                        onClick={() => { setActiveTab("books"); setBookPage(1); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "books"
                                ? "bg-gradient-to-r from-emerald-400 to-emerald-600 text-white shadow-md shadow-emerald-500/20"
                                : "bg-white text-gray-500 border border-gray-200 hover:border-emerald-400 hover:text-emerald-600"
                            }`}
                    >
                        <BookOpen size={15} />
                        Books ({books.length})
                    </button>
                    <button
                        onClick={() => { setActiveTab("messages"); setContactPage(1); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "messages"
                                ? "bg-gradient-to-r from-emerald-400 to-emerald-600 text-white shadow-md shadow-emerald-500/20"
                                : "bg-white text-gray-500 border border-gray-200 hover:border-emerald-400 hover:text-emerald-600"
                            }`}
                    >
                        <MessageSquare size={15} />
                        Messages ({contacts.length})
                    </button>
                </div>

                {/* Main Table Content */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="h-1 w-full bg-gradient-to-r from-emerald-400 to-emerald-600" />
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            
                            {/* ORDERS TAB */}
                            {activeTab === "orders" && (
                                <>
                                    <thead>
                                        <tr className="bg-gray-50/80 border-b border-gray-100">
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Order ID</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Customer</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Date</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Amount</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {displayedOrders.map((order) => (
                                            <tr key={order._id} className="border-b border-gray-50 hover:bg-emerald-50/30 transition-colors cursor-pointer" onClick={() => setSelectedOrder(order)}>
                                                <td className="px-6 py-4 text-sm font-mono text-emerald-700 font-bold">#{order.orderNumber || order._id.substring(order._id.length - 6).toUpperCase()}</td>
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-semibold text-[#2A3B4C]">{order.shippingAddress?.fullName || order.user?.fullName || 'N/A'}</p>
                                                    <p className="text-xs text-gray-400">{order.user?.email || 'Guest'}</p>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {new Date(order.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-bold text-[#2A3B4C]">₹{order.totalAmount}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColor(order.orderStatus)}`}>
                                                        {statusLabel(order.orderStatus)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right flex items-center justify-end gap-1">
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); }}
                                                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="View Details"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); handleUpdateStatus(order._id, order.orderStatus); }}
                                                        className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                        title="Update Status"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </>
                            )}

                            {/* BOOKS TAB */}
                            {activeTab === "books" && (
                                <>
                                    <thead>
                                        <tr className="bg-gray-50/80 border-b border-gray-100">
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">#</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Book</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Author</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Genre</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Rating</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Added</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {displayedBooks.map((b, i) => (
                                            <tr key={b._id} className="border-b border-gray-50 hover:bg-emerald-50/30 transition-colors">
                                                <td className="px-6 py-4 text-sm text-gray-400 font-medium">{(bookPage - 1) * ITEMS_PER_PAGE + i + 1}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {b.coverImage ? (
                                                            <img
                                                                src={b.coverImage.startsWith("http") ? b.coverImage : `http://localhost:5000${b.coverImage}`}
                                                                alt={b.title}
                                                                className="w-10 h-14 object-cover rounded-lg shadow-sm ring-1 ring-emerald-500/10"
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-14 bg-emerald-50 rounded-lg flex items-center justify-center">
                                                                <BookOpen size={18} className="text-emerald-600" />
                                                            </div>
                                                        )}
                                                        <span className="text-sm font-semibold text-[#2A3B4C]">{b.title}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{b.author}</td>
                                                <td className="px-6 py-4">
                                                    <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-600 border border-emerald-100">
                                                        {b.genre || "—"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {b.rating > 0 ? (
                                                        <span className="flex items-center gap-1">
                                                            <Star size={14} className="text-amber-400 fill-amber-400" />
                                                            <span className="font-semibold text-[#2A3B4C]">{b.rating.toFixed(1)}</span>
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-300 text-xs">No rating</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-400">
                                                    {new Date(b.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </>
                            )}

                            {/* MESSAGES TAB */}
                            {activeTab === "messages" && (
                                <>
                                    <thead>
                                        <tr className="bg-gray-50/80 border-b border-gray-100">
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">#</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">User</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Email</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Subject</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Message</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {displayedContacts.map((c, i) => (
                                            <tr key={c._id} className="border-b border-gray-50 hover:bg-emerald-50/30 transition-colors">
                                                <td className="px-6 py-4 text-sm text-gray-400 font-medium">{(contactPage - 1) * ITEMS_PER_PAGE + i + 1}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 font-bold text-sm ring-2 ring-emerald-100">
                                                            {c.name?.charAt(0)?.toUpperCase()}
                                                        </div>
                                                        <span className="text-sm font-semibold text-[#2A3B4C]">{c.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{c.email}</td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{c.subject || "—"}</td>
                                                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                                                    <p className="line-clamp-2">{c.message}</p>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-400">
                                                    {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => handleDeleteContact(c._id)}
                                                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                                        title="Delete message"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </>
                            )}

                        </table>

                        {/* Empty States */}
                        {activeTab === "orders" && orders.length === 0 && (
                            <div className="p-12 text-center text-gray-400">No orders found.</div>
                        )}
                        {activeTab === "books" && books.length === 0 && (
                            <div className="p-12 text-center text-gray-400">No books found.</div>
                        )}
                        {activeTab === "messages" && contacts.length === 0 && (
                            <div className="p-12 text-center text-gray-400">No messages yet.</div>
                        )}

                        {/* Pagination */}
                        {activeTab === "orders" && totalOrderPages > 1 && (
                            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/40">
                                <span className="text-sm text-gray-500">
                                    Showing <span className="font-semibold text-[#2A3B4C]">{(orderPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
                                    <span className="font-semibold text-[#2A3B4C]">{Math.min(orderPage * ITEMS_PER_PAGE, orders.length)}</span> of{" "}
                                    <span className="font-semibold text-[#2A3B4C]">{orders.length}</span> Orders
                                </span>
                                <div className="flex gap-2">
                                    <button onClick={() => setOrderPage(p => Math.max(1, p - 1))} disabled={orderPage === 1} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed">Previous</button>
                                    <button onClick={() => setOrderPage(p => Math.min(totalOrderPages, p + 1))} disabled={orderPage === totalOrderPages} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
                                </div>
                            </div>
                        )}
                        
                        {activeTab === "books" && totalBookPages > 1 && (
                            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/40">
                                <span className="text-sm text-gray-500">
                                    Showing <span className="font-semibold text-[#2A3B4C]">{(bookPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
                                    <span className="font-semibold text-[#2A3B4C]">{Math.min(bookPage * ITEMS_PER_PAGE, books.length)}</span> of{" "}
                                    <span className="font-semibold text-[#2A3B4C]">{books.length}</span> Books
                                </span>
                                <div className="flex gap-2">
                                    <button onClick={() => setBookPage(p => Math.max(1, p - 1))} disabled={bookPage === 1} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed">Previous</button>
                                    <button onClick={() => setBookPage(p => Math.min(totalBookPages, p + 1))} disabled={bookPage === totalBookPages} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
                                </div>
                            </div>
                        )}
                        
                        {activeTab === "messages" && totalContactPages > 1 && (
                            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/40">
                                <span className="text-sm text-gray-500">
                                    Showing <span className="font-semibold text-[#2A3B4C]">{(contactPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
                                    <span className="font-semibold text-[#2A3B4C]">{Math.min(contactPage * ITEMS_PER_PAGE, contacts.length)}</span> of{" "}
                                    <span className="font-semibold text-[#2A3B4C]">{contacts.length}</span> Messages
                                </span>
                                <div className="flex gap-2">
                                    <button onClick={() => setContactPage(p => Math.max(1, p - 1))} disabled={contactPage === 1} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed">Previous</button>
                                    <button onClick={() => setContactPage(p => Math.min(totalContactPages, p + 1))} disabled={contactPage === totalContactPages} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
                                </div>
                            </div>
                        )}

                    </div>
                </motion.div>

                {/* Order Detail Modal */}
                <AnimatePresence>
                    {selectedOrder && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedOrder(null)}>
                            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: "spring", duration: 0.4 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                                {/* Modal Header */}
                                <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
                                    <div>
                                        <h2 className="text-lg font-bold text-[#2A3B4C] flex items-center gap-2">
                                            <Hash size={18} className="text-emerald-600" />
                                            Order #{selectedOrder.orderNumber || selectedOrder._id.substring(selectedOrder._id.length - 6).toUpperCase()}
                                        </h2>
                                        <p className="text-xs text-gray-400 mt-0.5">{new Date(selectedOrder.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColor(selectedOrder.orderStatus)}`}>{statusLabel(selectedOrder.orderStatus)}</span>
                                        <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors"><X size={18} className="text-gray-400" /></button>
                                    </div>
                                </div>

                                <div className="p-6 space-y-6">
                                    {/* Customer Info */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="bg-gray-50 rounded-xl p-4">
                                            <div className="flex items-center gap-2 mb-3">
                                                <User size={16} className="text-emerald-600" />
                                                <h3 className="text-sm font-bold text-gray-700">Customer</h3>
                                            </div>
                                            <p className="text-sm font-semibold text-[#2A3B4C]">{selectedOrder.shippingAddress?.fullName || selectedOrder.user?.fullName || 'N/A'}</p>
                                            <p className="text-xs text-gray-500 mt-1">{selectedOrder.user?.email || 'N/A'}</p>
                                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1"><Phone size={12} /> {selectedOrder.shippingAddress?.phone || 'N/A'}</p>
                                        </div>
                                        <div className="bg-gray-50 rounded-xl p-4">
                                            <div className="flex items-center gap-2 mb-3">
                                                <CreditCard size={16} className="text-emerald-600" />
                                                <h3 className="text-sm font-bold text-gray-700">Payment</h3>
                                            </div>
                                            <p className="text-sm font-semibold text-[#2A3B4C] capitalize">{selectedOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</p>
                                            <p className="text-xs mt-1"><span className={`px-2 py-0.5 rounded-full font-bold ${selectedOrder.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{selectedOrder.paymentStatus === 'paid' ? 'Paid' : 'Pending'}</span></p>
                                            <p className="text-lg font-black text-[#2A3B4C] mt-2">₹{selectedOrder.totalAmount}</p>
                                        </div>
                                    </div>

                                    {/* Shipping Address */}
                                    <div className="bg-gray-50 rounded-xl p-4">
                                        <div className="flex items-center gap-2 mb-3">
                                            <MapPin size={16} className="text-emerald-600" />
                                            <h3 className="text-sm font-bold text-gray-700">Shipping Address</h3>
                                        </div>
                                        <p className="text-sm text-[#2A3B4C]">{selectedOrder.shippingAddress?.address}</p>
                                        <p className="text-sm text-gray-600">{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}</p>
                                    </div>

                                    {/* Order Items */}
                                    <div>
                                        <div className="flex items-center gap-2 mb-3">
                                            <Package size={16} className="text-emerald-600" />
                                            <h3 className="text-sm font-bold text-gray-700">Order Items ({selectedOrder.items?.length || 0})</h3>
                                        </div>
                                        <div className="border border-gray-100 rounded-xl overflow-hidden">
                                            {selectedOrder.items?.map((item, idx) => {
                                                const book = item.book;
                                                const coverImg = book?.coverImage ? (book.coverImage.startsWith('http') ? book.coverImage : `http://localhost:5000${book.coverImage}`) : null;
                                                return (
                                                    <div key={idx} className={`flex items-center gap-4 p-4 ${idx > 0 ? 'border-t border-gray-100' : ''}`}>
                                                        <div className="w-12 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                                                            {coverImg ? <img src={coverImg} alt={book?.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><BookOpen size={16} className="text-gray-300" /></div>}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-semibold text-[#2A3B4C] truncate">{book?.title || 'Unknown Book'}</p>
                                                            <p className="text-xs text-gray-400">{book?.author || ''}</p>
                                                        </div>
                                                        <div className="text-right shrink-0">
                                                            <p className="text-xs text-gray-500">Qty: <span className="font-bold text-[#2A3B4C]">{item.quantity}</span></p>
                                                            <p className="text-sm font-bold text-[#2A3B4C]">₹{item.price * item.quantity}</p>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-3 pt-2">
                                        <button onClick={() => handleUpdateStatus(selectedOrder._id, selectedOrder.orderStatus)} className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 text-sm">
                                            <Edit2 size={15} /> Update Status
                                        </button>
                                        <button onClick={() => setSelectedOrder(null)} className="px-6 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors text-sm">
                                            Close
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default StoreAdminPanel;
