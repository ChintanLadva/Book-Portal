import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, Users, ShieldCheck, Loader2, Trash2 } from "lucide-react";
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

const StatCard = ({ icon: Icon, label, value, color, bgColor }) => (
    <motion.div
        variants={item}
        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-5"
    >
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${bgColor}`}>
            <Icon size={28} className={color} />
        </div>
        <div>
            <p className="text-gray-400 text-sm font-medium">{label}</p>
            <h3 className="text-3xl font-extrabold text-gray-800 mt-0.5">{value}</h3>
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
    const ITEMS_PER_PAGE = 10;

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const headers = { Authorization: `Bearer ${user.token}` };

                const [statsRes, usersRes, booksRes] = await Promise.all([
                    fetch(`${API_URL}/stats`, { headers }),
                    fetch(`${API_URL}/users`, { headers }),
                    fetch(`${API_URL}/books`, { headers }),
                ]);

                const statsData = await statsRes.json();
                const usersData = await usersRes.json();
                const booksData = await booksRes.json();

                setStats(statsData);
                setUsers(usersData);
                setBooks(booksData);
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
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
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

            // Remove from UI immediately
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

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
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
                    className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10"
                >
                    <StatCard icon={Users} label="Total Users" value={stats.totalUsers} color="text-blue-600" bgColor="bg-blue-50" />
                    <StatCard icon={BookOpen} label="Total Books" value={stats.totalBooks} color="text-amber-600" bgColor="bg-amber-50" />
                </motion.div>

                {/* Tabs */}
                <div className="flex gap-2 mb-6">
                    <button
                        onClick={() => { setActiveTab("users"); setUserPage(1); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === "users"
                            ? "bg-gray-900 text-white shadow-md"
                            : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
                            }`}
                    >
                        <span className="flex items-center gap-2"><Users size={16} /> Users ({stats.totalUsers})</span>
                    </button>
                    <button
                        onClick={() => { setActiveTab("books"); setBookPage(1); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === "books"
                            ? "bg-gray-900 text-white shadow-md"
                            : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
                            }`}
                    >
                        <span className="flex items-center gap-2"><BookOpen size={16} /> Books ({stats.totalBooks})</span>
                    </button>
                </div>

                {/* Tables */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                >
                    {activeTab === "users" ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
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
                                        <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 text-sm text-gray-400 font-medium">{(userPage - 1) * ITEMS_PER_PAGE + i + 1}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-blue-700 font-bold text-sm overflow-hidden ring-2 ring-blue-100">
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
                                                    <span className="text-sm font-semibold text-gray-700">{u.fullName}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${u.role === "admin"
                                                    ? "bg-purple-50 text-purple-600"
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
                                                {u.role !== 'admin' && (
                                                    <button
                                                        onClick={() => handleDeleteUser(u._id)}
                                                        className="p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors"
                                                        title="Delete user forever"
                                                    >
                                                        <Trash2 size={18} />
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
                                    className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-white"
                                >
                                    <span className="text-sm text-gray-500">
                                        Showing <span className="font-semibold text-gray-900">{(userPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="font-semibold text-gray-900">{Math.min(userPage * ITEMS_PER_PAGE, users.length)}</span> of <span className="font-semibold text-gray-900">{users.length}</span> Users
                                    </span>
                                    <div className="flex gap-2">
                                        <motion.button
                                            whileHover={userPage === 1 ? {} : { scale: 1.05 }}
                                            whileTap={userPage === 1 ? {} : { scale: 0.95 }}
                                            onClick={() => setUserPage(p => Math.max(1, p - 1))}
                                            disabled={userPage === 1}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                        >
                                            Previous
                                        </motion.button>
                                        <motion.button
                                            whileHover={userPage === totalUserPages ? {} : { scale: 1.05 }}
                                            whileTap={userPage === totalUserPages ? {} : { scale: 0.95 }}
                                            onClick={() => setUserPage(p => Math.min(totalUserPages, p + 1))}
                                            disabled={userPage === totalUserPages}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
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
                                    <tr className="bg-gray-50 border-b border-gray-100">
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
                                        <tr key={b._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 text-sm text-gray-400 font-medium">{(bookPage - 1) * ITEMS_PER_PAGE + i + 1}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    {b.coverImage ? (
                                                        <img
                                                            src={b.coverImage.startsWith("http") ? b.coverImage : `http://localhost:5000${b.coverImage}`}
                                                            alt={b.title}
                                                            className="w-10 h-14 object-cover rounded-lg shadow-sm"
                                                        />
                                                    ) : (
                                                        <div className="w-10 h-14 bg-amber-50 rounded-lg flex items-center justify-center">
                                                            <BookOpen size={18} className="text-amber-400" />
                                                        </div>
                                                    )}
                                                    <span className="text-sm font-semibold text-gray-700">{b.title}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{b.author}</td>
                                            <td className="px-6 py-4">
                                                <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-600">
                                                    {b.genre || "—"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {b.rating > 0 ? (
                                                    <span className="flex items-center gap-1">
                                                        <span className="text-yellow-500">★</span> {b.rating.toFixed(1)}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-300">No rating</span>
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
                                    className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-white"
                                >
                                    <span className="text-sm text-gray-500">
                                        Showing <span className="font-semibold text-gray-900">{(bookPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="font-semibold text-gray-900">{Math.min(bookPage * ITEMS_PER_PAGE, books.length)}</span> of <span className="font-semibold text-gray-900">{books.length}</span> Books
                                    </span>
                                    <div className="flex gap-2">
                                        <motion.button
                                            whileHover={bookPage === 1 ? {} : { scale: 1.05 }}
                                            whileTap={bookPage === 1 ? {} : { scale: 0.95 }}
                                            onClick={() => setBookPage(p => Math.max(1, p - 1))}
                                            disabled={bookPage === 1}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                        >
                                            Previous
                                        </motion.button>
                                        <motion.button
                                            whileHover={bookPage === totalBookPages ? {} : { scale: 1.05 }}
                                            whileTap={bookPage === totalBookPages ? {} : { scale: 0.95 }}
                                            onClick={() => setBookPage(p => Math.min(totalBookPages, p + 1))}
                                            disabled={bookPage === totalBookPages}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                        >
                                            Next
                                        </motion.button>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default AdminPanel;
