import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, Users, ShieldCheck, Loader2, Trash2, Star, MessageSquare } from "lucide-react";
import { useAuth } from "../context/AuthContext";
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
        className={`relative overflow-hidden p-6 rounded-2xl border flex items-center gap-5 transition-all shadow-sm ${
            highlight
                ? "bg-gradient-to-br from-golden-light via-golden to-golden-dark border-golden/30 shadow-golden/20"
                : "bg-white border-gray-100"
        }`}
    >
        {/* Background decoration */}
        <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 ${highlight ? "bg-white" : "bg-golden"}`} />

        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
            highlight ? "bg-white/30" : "bg-golden/10"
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
    const ITEMS_PER_PAGE = 10;

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const headers = { Authorization: `Bearer ${user.token}` };

                const [statsRes, usersRes, booksRes, contactsRes] = await Promise.all([
                    fetch(`${API_URL}/stats`, { headers }),
                    fetch(`${API_URL}/users`, { headers }),
                    fetch(`${API_URL}/books`, { headers }),
                    fetch(`${API_URL}/contacts`, { headers }),
                ]);

                const statsData = await statsRes.json();
                const usersData = await usersRes.json();
                const booksData = await booksRes.json();
                const contactsData = contactsRes.ok ? await contactsRes.json() : [];

                setStats(statsData);
                setUsers(usersData);
                setBooks(booksData);
                setContacts(contactsData);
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
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                            activeTab === "users"
                                ? "bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black shadow-md shadow-golden/20"
                                : "bg-white text-gray-500 border border-gray-200 hover:border-golden/40 hover:text-golden-dark"
                        }`}
                    >
                        <Users size={15} />
                        Users ({stats.totalUsers})
                    </button>
                    <button
                        onClick={() => { setActiveTab("books"); setBookPage(1); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                            activeTab === "books"
                                ? "bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black shadow-md shadow-golden/20"
                                : "bg-white text-gray-500 border border-gray-200 hover:border-golden/40 hover:text-golden-dark"
                        }`}
                    >
                        <BookOpen size={15} />
                        Books ({stats.totalBooks})
                    </button>
                    <button
                        onClick={() => { setActiveTab("messages"); setContactPage(1); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                            activeTab === "messages"
                                ? "bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black shadow-md shadow-golden/20"
                                : "bg-white text-gray-500 border border-gray-200 hover:border-golden/40 hover:text-golden-dark"
                        }`}
                    >
                        <MessageSquare size={15} />
                        Messages ({contacts.length})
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
                                                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                                    u.role === "admin"
                                                        ? "bg-golden/10 text-golden-dark"
                                                        : "bg-green-50 text-green-600"
                                                }`}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{u.country || "—"}</td>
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
            </div>
        </div>
    );
};

export default AdminPanel;
