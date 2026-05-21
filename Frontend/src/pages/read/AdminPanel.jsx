import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, Users, ShieldCheck, Loader2, Trash2, Star, MessageSquare, Crown, Plus, Edit2, Check, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Swal from "sweetalert2";

const API_URL = "http://localhost:5000/api/admin";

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
                ? "bg-gradient-to-br from-golden-light via-golden to-golden-dark border-golden/30 shadow-golden/20"
                : "bg-white border-gray-100"
            }`}
    >
        {/* Background decoration */}
        <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 ${highlight ? "bg-white" : "bg-golden"}`} />

        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${highlight ? "bg-white/30" : "bg-golden/10"
            }`}>
            <Icon size={28} className={highlight ? "text-premium-black" : "text-golden-dark"} />
        </div>
        <div>
            <p className={`text-sm font-medium ${highlight ? "text-premium-black/70" : "text-gray-400"}`}>{label}</p>
            <h3 className={`text-3xl font-extrabold mt-0.5 ${highlight ? "text-premium-black" : "text-[#2A3B4C]"}`}>{value}</h3>
        </div>
    </motion.div>
);

const AdminPanel = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({ totalUsers: 0, totalBooks: 0 });
    const [users, setUsers] = useState([]);
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("users");
    const [userPage, setUserPage] = useState(1);
    const [bookPage, setBookPage] = useState(1);
    const [contacts, setContacts] = useState([]);
    const [contactPage, setContactPage] = useState(1);

    // Plans state
    const [plans, setPlans] = useState([]);
    const [showPlanModal, setShowPlanModal] = useState(false);
    const [editingPlan, setEditingPlan] = useState(null);
    const [planForm, setPlanForm] = useState({ planId: '', title: '', price: '', duration: '', durationInMonths: '', description: '', features: '' });
    const [planSearch, setPlanSearch] = useState('');
    const PLANS_API = 'http://localhost:5000/api/plans';

    const ITEMS_PER_PAGE = 10;

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const headers = { Authorization: `Bearer ${user.token}` };

                const [statsRes, usersRes, booksRes, contactsRes, plansRes] = await Promise.all([
                    fetch(`${API_URL}/stats`, { headers }),
                    fetch(`${API_URL}/users`, { headers }),
                    fetch(`${API_URL}/books?mode=read`, { headers }),
                    fetch(`${API_URL}/contacts?mode=read`, { headers }),
                    fetch(PLANS_API),
                ]);

                const statsData = await statsRes.json();
                const usersData = await usersRes.json();
                const booksData = await booksRes.json();
                const contactsData = contactsRes.ok ? await contactsRes.json() : [];
                const plansData = plansRes.ok ? await plansRes.json() : [];

                setStats(statsData);
                setUsers(usersData);
                setBooks(booksData);
                setContacts(contactsData);
                setPlans(plansData);
            } catch (err) {
                console.error("Failed to load admin data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchAdminData();
    }, [user]);

    const handleDeleteUser = async (userId) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "This will remove the user from both MongoDB and Firebase forever!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#CA8A04",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Yes, delete it!"
        });

        if (!result.isConfirmed) return;

        try {
            const res = await fetch(`${API_URL}/users/${userId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${user.token}` },
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to delete user");
            }

            setUsers(users.filter((u) => u._id !== userId));
            setStats((prev) => ({ ...prev, totalUsers: prev.totalUsers - 1 }));

            Swal.fire({
                title: "Deleted!",
                text: "User has been deleted successfully.",
                icon: "success",
                timer: 2000,
                showConfirmButton: false
            });
        } catch (err) {
            console.error("Delete error:", err);
            Swal.fire({
                title: "Error!",
                text: err.message,
                icon: "error"
            });
        }
    };

    const displayedUsers = users.slice((userPage - 1) * ITEMS_PER_PAGE, userPage * ITEMS_PER_PAGE);
    const totalUserPages = Math.ceil(users.length / ITEMS_PER_PAGE);

    const displayedBooks = books.slice((bookPage - 1) * ITEMS_PER_PAGE, bookPage * ITEMS_PER_PAGE);
    const totalBookPages = Math.ceil(books.length / ITEMS_PER_PAGE);

    const displayedContacts = contacts.slice((contactPage - 1) * ITEMS_PER_PAGE, contactPage * ITEMS_PER_PAGE);
    const totalContactPages = Math.ceil(contacts.length / ITEMS_PER_PAGE);

    const handleDeleteContact = async (contactId) => {
        const result = await Swal.fire({
            title: "Delete this message?",
            text: "This action cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#CA8A04",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Yes, delete it!"
        });

        if (!result.isConfirmed) return;

        try {
            const res = await fetch(`${API_URL}/contacts/${contactId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${user.token}` },
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to delete message");
            }

            setContacts(contacts.filter((c) => c._id !== contactId));

            Swal.fire({
                title: "Deleted!",
                text: "Message has been deleted.",
                icon: "success",
                timer: 2000,
                showConfirmButton: false
            });
        } catch (err) {
            console.error("Delete error:", err);
            Swal.fire({ title: "Error!", text: err.message, icon: "error" });
        }
    };

    // ─── Plan CRUD ───────────────────────────────────────
    const openCreatePlan = () => {
        setEditingPlan(null);
        setPlanForm({ planId: '', title: '', price: '', duration: '', durationInMonths: '', description: '', features: '' });
        setShowPlanModal(true);
    };

    const openEditPlan = (p) => {
        setEditingPlan(p);
        setPlanForm({ ...p, features: p.features.join('\n') });
        setShowPlanModal(true);
    };

    const handleSavePlan = async (e) => {
        e.preventDefault();
        try {
            const method = editingPlan ? 'PUT' : 'POST';
            const url = editingPlan ? `${PLANS_API}/${editingPlan._id}` : PLANS_API;
            const body = {
                ...planForm,
                price: Number(planForm.price),
                durationInMonths: Number(planForm.durationInMonths),
                features: planForm.features.split('\n').filter(f => f.trim())
            };

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
                body: JSON.stringify(body)
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || 'Save failed');
            }

            const savedPlan = await res.json();
            if (editingPlan) {
                setPlans(plans.map(p => p._id === savedPlan._id ? savedPlan : p));
            } else {
                setPlans([...plans, savedPlan]);
            }
            setShowPlanModal(false);
            Swal.fire({ icon: 'success', title: editingPlan ? 'Updated!' : 'Created!', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
        } catch (err) {
            Swal.fire({ icon: 'error', title: 'Error', text: err.message });
        }
    };

    const handleDeletePlan = async (id) => {
        const result = await Swal.fire({
            title: 'Delete this package?',
            text: 'This action cannot be undone.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete it!'
        });
        if (!result.isConfirmed) return;
        try {
            const res = await fetch(`${PLANS_API}/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${user.token}` }
            });
            if (res.ok) {
                setPlans(plans.filter(p => p._id !== id));
                Swal.fire({ title: 'Deleted!', icon: 'success', timer: 1500, showConfirmButton: false });
            }
        } catch (err) {
            Swal.fire({ icon: 'error', text: err.message });
        }
    };

    const filteredPlans = plans.filter(p =>
        p.title.toLowerCase().includes(planSearch.toLowerCase()) ||
        p.planId.toLowerCase().includes(planSearch.toLowerCase())
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-10 h-10 text-golden animate-spin" />
                    <p className="text-gray-400 text-sm font-medium">Loading admin data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 p-6 lg:p-12">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="mb-10"
                >
                    <h1 className="text-3xl font-bold text-[#2A3B4C] libre-baskerville-branding tracking-wide">Admin Panel</h1>
                    <p className="text-gray-400 mt-1">Overview of your platform</p>
                </motion.div>

                {/* Stats Cards */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10"
                >
                    <StatCard icon={Users} label="Total Users" value={stats.totalUsers} highlight={true} />
                    <StatCard icon={BookOpen} label="Total Books" value={stats.totalBooks} highlight={false} />
                    <StatCard icon={MessageSquare} label="Total Messages" value={contacts.length} highlight={false} />
                </motion.div>

                {/* Tabs */}
                <div className="flex gap-2 mb-6">
                    <button
                        onClick={() => { setActiveTab("users"); setUserPage(1); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "users"
                                ? "bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black shadow-md shadow-golden/20"
                                : "bg-white text-gray-500 border border-gray-200 hover:border-golden/40 hover:text-golden-dark"
                            }`}
                    >
                        <Users size={15} />
                        Users ({stats.totalUsers})
                    </button>
                    <button
                        onClick={() => { setActiveTab("books"); setBookPage(1); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "books"
                                ? "bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black shadow-md shadow-golden/20"
                                : "bg-white text-gray-500 border border-gray-200 hover:border-golden/40 hover:text-golden-dark"
                            }`}
                    >
                        <BookOpen size={15} />
                        Books ({stats.totalBooks})
                    </button>
                    <button
                        onClick={() => { setActiveTab("messages"); setContactPage(1); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "messages"
                                ? "bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black shadow-md shadow-golden/20"
                                : "bg-white text-gray-500 border border-gray-200 hover:border-golden/40 hover:text-golden-dark"
                            }`}
                    >
                        <MessageSquare size={15} />
                        Messages ({contacts.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('packages')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'packages'
                                ? 'bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black shadow-md shadow-golden/20'
                                : 'bg-white text-gray-500 border border-gray-200 hover:border-golden/40 hover:text-golden-dark'
                            }`}
                    >
                        <Crown size={15} />
                        Packages ({plans.length})
                    </button>
                </div>

                {/* Tables */}
                {(activeTab === "users" || activeTab === "books") && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                    >
                        {/* Golden top accent bar */}
                        <div className="h-1 w-full bg-gradient-to-r from-golden-light via-golden to-golden-dark" />

                        {activeTab === "users" ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-gray-50/80 border-b border-gray-100">
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">#</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">User</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Email</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Role</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Country</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Membership</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Joined</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {displayedUsers.map((u, i) => (
                                            <tr key={u._id} className="border-b border-gray-50 hover:bg-golden/5 transition-colors group">
                                                <td className="px-6 py-4 text-sm text-gray-400 font-medium">{(userPage - 1) * ITEMS_PER_PAGE + i + 1}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-full bg-golden/10 flex items-center justify-center text-golden-dark font-bold text-sm overflow-hidden ring-2 ring-golden/20">
                                                            {u.profilePic ? (
                                                                <img
                                                                    src={u.profilePic.startsWith("http") ? u.profilePic : `http://localhost:5000${u.profilePic}`}
                                                                    alt={u.fullName}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                u.fullName?.charAt(0)?.toUpperCase()
                                                            )}
                                                        </div>
                                                        <span className="text-sm font-semibold text-[#2A3B4C]">{u.fullName}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${u.role === "admin"
                                                            ? "bg-golden/10 text-golden-dark"
                                                            : "bg-green-50 text-green-600"
                                                        }`}>
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{u.country || "—"}</td>
                                                <td className="px-6 py-4">
                                                    {u.membership ? (
                                                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-golden/10 text-golden-dark">
                                                            {u.membership} Member
                                                        </span>
                                                    ) : (
                                                        <span className="text-sm text-gray-300">—</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-400">
                                                    {new Date(u.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {u.role !== "admin" && (
                                                        <button
                                                            onClick={() => handleDeleteUser(u._id)}
                                                            className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                                            title="Delete user forever"
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {users.length === 0 && (
                                    <div className="p-12 text-center text-gray-400">No users found.</div>
                                )}

                                {totalUserPages > 1 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/40"
                                    >
                                        <span className="text-sm text-gray-500">
                                            Showing <span className="font-semibold text-[#2A3B4C]">{(userPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
                                            <span className="font-semibold text-[#2A3B4C]">{Math.min(userPage * ITEMS_PER_PAGE, users.length)}</span> of{" "}
                                            <span className="font-semibold text-[#2A3B4C]">{users.length}</span> Users
                                        </span>
                                        <div className="flex gap-2">
                                            <motion.button
                                                whileHover={userPage === 1 ? {} : { scale: 1.05 }}
                                                whileTap={userPage === 1 ? {} : { scale: 0.95 }}
                                                onClick={() => setUserPage(p => Math.max(1, p - 1))}
                                                disabled={userPage === 1}
                                                className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-golden/40 hover:text-golden-dark disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                            >
                                                Previous
                                            </motion.button>
                                            <motion.button
                                                whileHover={userPage === totalUserPages ? {} : { scale: 1.05 }}
                                                whileTap={userPage === totalUserPages ? {} : { scale: 0.95 }}
                                                onClick={() => setUserPage(p => Math.min(totalUserPages, p + 1))}
                                                disabled={userPage === totalUserPages}
                                                className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-golden/40 hover:text-golden-dark disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                            >
                                                Next
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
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
                                            <tr key={b._id} className="border-b border-gray-50 hover:bg-golden/5 transition-colors">
                                                <td className="px-6 py-4 text-sm text-gray-400 font-medium">{(bookPage - 1) * ITEMS_PER_PAGE + i + 1}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {b.coverImage ? (
                                                            <img
                                                                src={b.coverImage.startsWith("http") ? b.coverImage : `http://localhost:5000${b.coverImage}`}
                                                                alt={b.title}
                                                                className="w-10 h-14 object-cover rounded-lg shadow-sm ring-1 ring-golden/10"
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-14 bg-golden/10 rounded-lg flex items-center justify-center">
                                                                <BookOpen size={18} className="text-golden-dark" />
                                                            </div>
                                                        )}
                                                        <span className="text-sm font-semibold text-[#2A3B4C]">{b.title}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{b.author}</td>
                                                <td className="px-6 py-4">
                                                    <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-golden/10 text-golden-dark border border-golden/20">
                                                        {b.genre || "—"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {b.rating > 0 ? (
                                                        <span className="flex items-center gap-1">
                                                            <Star size={14} className="text-golden fill-golden" />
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
                                </table>
                                {books.length === 0 && (
                                    <div className="p-12 text-center text-gray-400">No books found.</div>
                                )}

                                {totalBookPages > 1 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/40"
                                    >
                                        <span className="text-sm text-gray-500">
                                            Showing <span className="font-semibold text-[#2A3B4C]">{(bookPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
                                            <span className="font-semibold text-[#2A3B4C]">{Math.min(bookPage * ITEMS_PER_PAGE, books.length)}</span> of{" "}
                                            <span className="font-semibold text-[#2A3B4C]">{books.length}</span> Books
                                        </span>
                                        <div className="flex gap-2">
                                            <motion.button
                                                whileHover={bookPage === 1 ? {} : { scale: 1.05 }}
                                                whileTap={bookPage === 1 ? {} : { scale: 0.95 }}
                                                onClick={() => setBookPage(p => Math.max(1, p - 1))}
                                                disabled={bookPage === 1}
                                                className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-golden/40 hover:text-golden-dark disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                            >
                                                Previous
                                            </motion.button>
                                            <motion.button
                                                whileHover={bookPage === totalBookPages ? {} : { scale: 1.05 }}
                                                whileTap={bookPage === totalBookPages ? {} : { scale: 0.95 }}
                                                onClick={() => setBookPage(p => Math.min(totalBookPages, p + 1))}
                                                disabled={bookPage === totalBookPages}
                                                className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-golden/40 hover:text-golden-dark disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                            >
                                                Next
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        )}
                    </motion.div>
                )}

                {/* Messages tab (outside the users/books motion.div) */}
                {activeTab === "messages" && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                    >
                        <div className="h-1 w-full bg-gradient-to-r from-golden-light via-golden to-golden-dark" />
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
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
                                        <tr key={c._id} className="border-b border-gray-50 hover:bg-golden/5 transition-colors">
                                            <td className="px-6 py-4 text-sm text-gray-400 font-medium">{(contactPage - 1) * ITEMS_PER_PAGE + i + 1}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-golden/10 flex items-center justify-center text-golden-dark font-bold text-sm ring-2 ring-golden/20">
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
                            </table>
                            {contacts.length === 0 && (
                                <div className="p-12 text-center text-gray-400">No messages yet.</div>
                            )}

                            {totalContactPages > 1 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/40"
                                >
                                    <span className="text-sm text-gray-500">
                                        Showing <span className="font-semibold text-[#2A3B4C]">{(contactPage - 1) * ITEMS_PER_PAGE + 1}</span> to{" "}
                                        <span className="font-semibold text-[#2A3B4C]">{Math.min(contactPage * ITEMS_PER_PAGE, contacts.length)}</span> of{" "}
                                        <span className="font-semibold text-[#2A3B4C]">{contacts.length}</span> Messages
                                    </span>
                                    <div className="flex gap-2">
                                        <motion.button
                                            whileHover={contactPage === 1 ? {} : { scale: 1.05 }}
                                            whileTap={contactPage === 1 ? {} : { scale: 0.95 }}
                                            onClick={() => setContactPage(p => Math.max(1, p - 1))}
                                            disabled={contactPage === 1}
                                            className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-golden/40 hover:text-golden-dark disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                        >
                                            Previous
                                        </motion.button>
                                        <motion.button
                                            whileHover={contactPage === totalContactPages ? {} : { scale: 1.05 }}
                                            whileTap={contactPage === totalContactPages ? {} : { scale: 0.95 }}
                                            onClick={() => setContactPage(p => Math.min(totalContactPages, p + 1))}
                                            disabled={contactPage === totalContactPages}
                                            className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:border-golden/40 hover:text-golden-dark disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                        >
                                            Next
                                        </motion.button>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* ─── Packages Tab ─── */}
                {activeTab === 'packages' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        {/* Header Row */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="relative w-full sm:w-72">
                                <input
                                    type="text"
                                    placeholder="Search packages..."
                                    value={planSearch}
                                    onChange={e => setPlanSearch(e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 pl-10 text-sm outline-none focus:border-golden/60 transition-colors"
                                />
                                <svg className="absolute left-3 top-3 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            </div>
                            <button
                                onClick={openCreatePlan}
                                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-golden-dark via-golden to-golden-light text-white rounded-xl shadow-md font-bold hover:shadow-lg hover:shadow-golden/25 transition-all active:scale-95 shrink-0"
                            >
                                <Plus size={16} /> Add Package
                            </button>
                        </div>

                        {/* Plan Cards Grid */}
                        {filteredPlans.length === 0 ? (
                            <div className="text-center py-20 text-gray-400 bg-white rounded-2xl border border-gray-100">
                                <Crown size={48} className="mx-auto mb-4 text-gray-200" />
                                <p className="font-medium">No packages found.</p>
                                <p className="text-xs mt-1">Create your first premium package to get started.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredPlans.map((p, index) => (
                                    <motion.div
                                        key={p._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-golden/30 transition-all group relative overflow-hidden"
                                    >
                                        {/* Golden accent bar */}
                                        <div className="h-1 w-full bg-gradient-to-r from-golden-light via-golden to-golden-dark" />

                                        <div className="p-6">
                                            {/* Header with actions */}
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Crown size={16} className="text-golden-dark" />
                                                        <h3 className="text-lg font-bold text-[#2A3B4C]">{p.title}</h3>
                                                    </div>
                                                    <p className="text-xs text-gray-400 font-mono">ID: {p.planId}</p>
                                                </div>
                                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => openEditPlan(p)}
                                                        className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="Edit package"
                                                    >
                                                        <Edit2 size={15} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeletePlan(p._id)}
                                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Delete package"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Price banner */}
                                            <div className="p-4 rounded-xl bg-gradient-to-br from-golden-light/15 via-golden/10 to-golden-dark/10 mb-4">
                                                <div className="flex items-end gap-1">
                                                    <span className="text-3xl font-black text-[#2A3B4C]">₹{p.price}</span>
                                                    <span className="text-sm font-medium text-gray-500 mb-1">/ {p.duration}</span>
                                                </div>
                                                <p className="text-xs text-golden-dark font-semibold mt-1">Valid for {p.durationInMonths} month{p.durationInMonths > 1 ? 's' : ''}</p>
                                            </div>

                                            {/* Description */}
                                            <p className="text-sm text-gray-500 mb-4 leading-relaxed">{p.description}</p>

                                            {/* Features */}
                                            <ul className="space-y-2.5">
                                                {p.features.map((f, i) => (
                                                    <li key={i} className="flex items-start gap-2.5 text-sm">
                                                        <div className="mt-0.5 bg-golden/10 p-0.5 rounded-full shrink-0">
                                                            <Check size={12} className="text-golden-dark" strokeWidth={3} />
                                                        </div>
                                                        <span className="text-gray-600 font-medium leading-tight">{f}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}

                {/* ─── Plan Create / Edit Modal ─── */}
                {showPlanModal && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white max-w-lg w-full rounded-3xl overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col"
                        >
                            {/* Modal Header */}
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-golden/10 flex items-center justify-center">
                                        <Crown size={20} className="text-golden-dark" />
                                    </div>
                                    <h3 className="font-bold text-xl text-[#2A3B4C]">{editingPlan ? 'Edit Package' : 'Create Package'}</h3>
                                </div>
                                <button onClick={() => setShowPlanModal(false)} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                                    <X size={18} />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6 overflow-y-auto flex-1">
                                <form id="planForm" onSubmit={handleSavePlan} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 tracking-wider">Plan ID</label>
                                            <input required type="text" disabled={!!editingPlan} placeholder="e.g. 1-month" value={planForm.planId} onChange={e => setPlanForm({...planForm, planId: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-golden text-sm disabled:opacity-50 transition-colors" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 tracking-wider">Title</label>
                                            <input required type="text" placeholder="e.g. Bronze" value={planForm.title} onChange={e => setPlanForm({...planForm, title: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-golden text-sm transition-colors" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 tracking-wider">Price (₹)</label>
                                            <input required type="number" placeholder="99" value={planForm.price} onChange={e => setPlanForm({...planForm, price: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-golden text-sm transition-colors" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 tracking-wider">Duration Label</label>
                                            <input required type="text" placeholder="e.g. 1 Month" value={planForm.duration} onChange={e => setPlanForm({...planForm, duration: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-golden text-sm transition-colors" />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 tracking-wider">Duration in Months (for expiry calculation)</label>
                                            <input required type="number" min="1" placeholder="e.g. 1, 6, 12" value={planForm.durationInMonths} onChange={e => setPlanForm({...planForm, durationInMonths: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-golden text-sm transition-colors" />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 tracking-wider">Description</label>
                                            <input required type="text" placeholder="Short description for the package..." value={planForm.description} onChange={e => setPlanForm({...planForm, description: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-golden text-sm transition-colors" />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 tracking-wider">Features (one per line)</label>
                                            <textarea required rows={5} placeholder={"Unlimited Book Downloads\nAd-free reading experience\nEarly access to new releases"} value={planForm.features} onChange={e => setPlanForm({...planForm, features: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-golden text-sm resize-none transition-colors" />
                                        </div>
                                    </div>
                                </form>
                            </div>

                            {/* Modal Footer */}
                            <div className="p-6 border-t border-gray-100 flex gap-3 bg-gray-50/50">
                                <button type="button" onClick={() => setShowPlanModal(false)} className="flex-1 py-3 text-sm font-bold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
                                <button type="submit" form="planForm" className="flex-1 py-3 text-sm font-bold text-premium-black bg-gradient-to-r from-golden-light to-golden-dark rounded-xl shadow-md hover:shadow-lg hover:shadow-golden/20 transition-all active:scale-[0.98]">{editingPlan ? 'Update Package' : 'Create Package'}</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPanel;
