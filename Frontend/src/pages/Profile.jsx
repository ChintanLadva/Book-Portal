import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useMode } from "../context/ModeContext";
import EditProfileModal from "../components/EditProfileModal";
import {
    User,
    Mail,
    Shield,
    BookOpen,
    MapPin,
    Calendar,
    LogOut,
    Edit2,
    Camera,
    Star,
    BarChart3,
    Loader2,
    Crown,
    Users
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const API_BASE = "http://localhost:5000";

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.1
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
            ease: "easeOut"
        }
    }
};

const Profile = () => {
    const { user, logout, updateUser } = useAuth();
    const { switchToRead } = useMode();
    const navigate = useNavigate();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [profile, setProfile] = useState(user);
    const [library, setLibrary] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [profileRes, libraryRes] = await Promise.all([
                fetch(`${API_BASE}/api/users/profile`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                }),
                fetch(`${API_BASE}/api/users/library`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                })
            ]);

            const profileData = await profileRes.json();
            const libraryData = await libraryRes.json();

            if (profileRes.ok) setProfile(profileData);
            if (libraryRes.ok) setLibrary(libraryData);
        } catch (err) {
            console.error("Failed to fetch profile/library data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    const handleLogout = async () => {
        const result = await Swal.fire({
            title: "Logout?",
            text: "Are you sure you want to logout?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#CA8A04",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Yes, Logout",
            cancelButtonText: "Cancel",
        });
        if (result.isConfirmed) {
            logout();
            switchToRead();
            navigate("/");
            Swal.fire({
                title: "Logged Out!",
                text: "You have been successfully logged out.",
                icon: "success",
                timer: 1500,
                showConfirmButton: false,
            });
        }
    };

    if (!user) return null;

    const stats = [
        { 
            icon: BookOpen, 
            title: "Books Count", 
            value: library.length,
            color: "text-blue-500"
        },
        { 
            icon: Star, 
            title: "Completed", 
            value: library.filter(i => i.status === 'completed').length,
            color: "text-green-500"
        },
        { 
            icon: BarChart3, 
            title: "Reading Progress", 
            value: library.length > 0 
                ? `${Math.round(library.reduce((acc, curr) => acc + (curr.progress || 0), 0) / library.length)}%` 
                : "0%",
            color: "text-purple-500"
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-yellow-50/50 via-amber-50/30 to-orange-50/40 py-12 px-6 relative overflow-hidden">

            {/* Background Glow */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-golden/15 blur-3xl rounded-full"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-golden-dark/15 blur-3xl rounded-full"></div>

            {loading ? (
                <div className="flex flex-col items-center justify-center h-[70vh]">
                    <Loader2 className="w-12 h-12 text-golden animate-spin mb-4" />
                    <p className="text-gray-500 font-medium">Loading your profile...</p>
                </div>
            ) : (
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="max-w-6xl mx-auto space-y-8"
                >

                    {/* ================= HEADER ================= */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/40 overflow-hidden"
                    >
                        {/* Banner */}
                        <div className="h-16 bg-gradient-to-r from-golden-dark via-golden to-golden-light relative">

                            <button
                                onClick={handleLogout}
                                className="absolute right-5 top-3 flex items-center gap-2 px-4 py-2 bg-white/20 text-white rounded-full backdrop-blur-lg hover:bg-white/30"
                            >
                                <LogOut size={16} />
                                Logout
                            </button>
                        </div>

                        <div className="px-8 pb-8 -mt-6 flex flex-col md:flex-row gap-6 items-center md:items-end">

                            {/* Avatar */}
                            <div className="relative group">
                                <div className="w-36 h-36 rounded-3xl p-1 bg-gradient-to-tr from-golden-dark to-golden-light">
                                    <div className="w-full h-full bg-white rounded-3xl overflow-hidden flex items-center justify-center text-4xl font-bold">
                                        {profile?.profilePic ? (
                                            <img
                                                src={profile.profilePic.startsWith('http') ? profile.profilePic : `http://localhost:5000${profile.profilePic}`}
                                                alt="profile"
                                                className="w-full h-full object-cover bg-white"
                                            />
                                        ) : (
                                            profile?.fullName?.charAt(0)
                                        )}
                                    </div>
                                </div>


                            </div>

                            {/* User Info */}
                            <div className="flex-1 text-center md:text-left">
                                <h1 className="text-3xl font-extrabold text-gray-900">
                                    {profile?.fullName}
                                </h1>

                                <p className="flex items-center justify-center md:justify-start gap-2 text-gray-500 mt-1">
                                    <Shield size={16} />
                                    {profile?.role || "Member"}
                                </p>

                                <div className="flex flex-wrap gap-3 mt-4 justify-center md:justify-start">
                                    {profile?.role === "admin" ? (
                                        <>
                                            <span className="profile-badge flex items-center gap-1 px-3 py-1 bg-yellow-50 text-golden-dark text-xs font-bold rounded-full border border-golden/20"><Shield size={14} /> System Admin</span>
                                            <span className="profile-badge flex items-center gap-1 px-3 py-1 bg-yellow-50 text-golden-dark text-xs font-bold rounded-full border border-golden/20"><Crown size={14} /> Package Manager</span>
                                            <span className="profile-badge flex items-center gap-1 px-3 py-1 bg-yellow-50 text-golden-dark text-xs font-bold rounded-full border border-golden/20"><BookOpen size={14} /> Catalog Editor</span>
                                        </>
                                    ) : (
                                        <span className="profile-badge flex items-center gap-1 px-3 py-1 bg-yellow-50 text-golden-dark text-xs font-bold rounded-full border border-golden/20">
                                            <Crown size={14} /> 
                                            {profile?.isPremium && profile?.premiumPlanName ? `${profile.premiumPlanName} Member` : "Member"}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={() => setIsEditModalOpen(true)}
                                className="px-4 py-2 bg-golden-dark text-white rounded-full font-semibold hover:bg-golden flex items-center gap-2"
                            >
                                <Edit2 size={16} />
                                Edit Profile
                            </button>
                        </div>
                    </motion.div>

                    {/* ================= STATS ================= */}
                    {profile?.role !== "admin" && (
                        <motion.div variants={containerVariants} className="grid md:grid-cols-3 gap-6">
                            {stats.map((item, i) => (
                                <motion.div
                                    key={i}
                                    variants={itemVariants}
                                    whileHover={{
                                        y: -10,
                                        scale: 1.02,
                                        transition: { duration: 0.2 }
                                    }}
                                    className="bg-white/70 backdrop-blur-xl p-6 rounded-2xl shadow-lg border border-white/40 group overflow-hidden relative"
                                >
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-golden/10 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-150 duration-500" />
                                    <item.icon className={`${item.color} mb-3 relative z-10`} />
                                    <h3 className="text-gray-500 text-sm relative z-10">{item.title}</h3>
                                    <p className="text-2xl font-bold text-gray-900 relative z-10">
                                        {item.value}
                                    </p>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}

                {/* ================= MAIN GRID ================= */}
                <div className="grid lg:grid-cols-12 gap-8">

                    {/* LEFT INFO */}
                    <motion.div variants={itemVariants} className="lg:col-span-4 space-y-6">
                        <InfoCard icon={Mail} title="Email" value={profile?.email} />
                        <InfoCard icon={MapPin} title="Location" value={profile?.country || "Not set"} />
                        <InfoCard icon={Calendar} title="Joined" value={profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : "-"} />
                        <InfoCard icon={BookOpen} title="Favorite Genre" value="Psychology" />
                    </motion.div>

                    {/* ABOUT */}
                    <div className="lg:col-span-8">
                        <motion.div
                            variants={itemVariants}
                            whileHover={{ shadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)" }}
                            className="bg-white/70 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-white/40"
                        >
                            <h2 className="text-xl font-bold mb-4">
                                {profile?.role === "admin" ? "Admin Responsibilities" : "About Me"}
                            </h2>

                            {profile?.role === "admin" ? (
                                <div className="space-y-4">
                                    <p className="text-gray-600 leading-relaxed text-lg">
                                        As a Super Administrator, your core responsibilities involve maintaining the overall health and functionality of the Book Portal's ecosystem. You are tasked with overseeing the digital library, moderating the user community, managing the premium membership offerings, and resolving any technical or general queries from readers.
                                    </p>
                                    <p className="text-gray-600 leading-relaxed text-lg">
                                        Your access grants you exclusive privileges to update book entries, structure subscription tiers (Bronze, Silver, Gold), and ensure that every action on the platform aligns with our vision of delivering a golden, seamless reading experience to book lovers worldwide.
                                    </p>
                                </div>
                            ) : (
                                <p className="text-gray-600 leading-relaxed text-lg">
                                    {profile?.bio || "Passionate reader exploring knowledge through books. Interested in psychology, finance, self-development, and modern technology literature."}
                                </p>
                            )}

                            {/* Reading Goal Progress - REAL DATA */}
                            {profile?.role !== "admin" && (
                                <div className="mt-8">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="font-semibold text-gray-800">
                                            Annual Reading Goal
                                        </p>
                                        <span className="text-xs font-bold text-golden-dark bg-golden/10 px-2 py-0.5 rounded-full">
                                            {library.filter(i => i.status === 'completed').length} / {profile?.readingGoal || 12} Books
                                        </span>
                                    </div>

                                    <div className="w-full bg-gray-200/50 rounded-full h-3 overflow-hidden border border-gray-100">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            whileInView={{ 
                                                width: `${Math.min(Math.round((library.filter(i => i.status === 'completed').length / (profile?.readingGoal || 12)) * 100), 100)}%` 
                                            }}
                                            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                                            className="bg-gradient-to-r from-golden-dark to-golden-light h-full rounded-full shadow-sm"
                                        />
                                    </div>

                                    <p className="text-sm text-gray-500 mt-3 font-medium flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 bg-golden rounded-full animate-pulse"></span>
                                        {Math.round((library.filter(i => i.status === 'completed').length / (profile?.readingGoal || 12)) * 100)}% of your annual target completed
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    </div>
                </div>
            </motion.div>
            )}

            <EditProfileModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                user={{ ...profile, token: user.token }}
                onUpdate={(updatedUser) => {
                    updateUser(updatedUser);
                    setProfile({ ...updatedUser, token: user.token });
                }}
            />
        </div>
    );
};

/* Reusable Info Card */
const InfoCard = ({ icon: Icon, title, value }) => (
    <motion.div
        variants={itemVariants}
        whileHover={{ x: 10, backgroundColor: "rgba(255, 255, 255, 0.9)" }}
        className="bg-white/70 backdrop-blur-xl p-5 rounded-2xl shadow border border-white/40 flex items-center gap-4 transition-colors"
    >
        <div className="p-3 bg-yellow-50 text-golden-dark rounded-xl">
            <Icon size={20} />
        </div>
        <div>
            <p className="text-xs text-gray-400">{title}</p>
            <p className="font-semibold text-gray-800">{value}</p>
        </div>
    </motion.div>
);

export default Profile;