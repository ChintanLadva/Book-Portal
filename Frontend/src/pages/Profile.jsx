import React, { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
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
} from "lucide-react";
import { useNavigate } from "react-router-dom";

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
    const navigate = useNavigate();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-yellow-50/50 via-amber-50/30 to-orange-50/40 py-12 px-6 relative overflow-hidden">

            {/* Background Glow */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-golden/15 blur-3xl rounded-full"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-golden-dark/15 blur-3xl rounded-full"></div>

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
                                    {user?.profilePic ? (
                                        <img
                                            src={user.profilePic.startsWith('http') ? user.profilePic : `http://localhost:5000${user.profilePic}`}
                                            alt="profile"
                                            className="w-full h-full object-cover bg-white"
                                        />
                                    ) : (
                                        user.fullName?.charAt(0)
                                    )}
                                </div>
                            </div>


                        </div>

                        {/* User Info */}
                        <div className="flex-1 text-center md:text-left">
                            <h1 className="text-3xl font-extrabold text-gray-900">
                                {user.fullName}
                            </h1>

                            <p className="flex items-center justify-center md:justify-start gap-2 text-gray-500 mt-1">
                                <Shield size={16} />
                                {user.role || "Member"}
                            </p>

                            <div className="flex flex-wrap gap-3 mt-4 justify-center md:justify-start">
                                <span className="profile-badge">Book Lover</span>
                                <span className="profile-badge">Active Reader</span>
                                <span className="profile-badge">Premium Member</span>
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
                <motion.div variants={containerVariants} className="grid md:grid-cols-3 gap-6">
                    {[
                        { icon: BookOpen, title: "Books Read", value: "124" },
                        { icon: Star, title: "Favorites", value: "32" },
                        { icon: BarChart3, title: "Reading Hours", value: "540h" },
                    ].map((item, i) => (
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
                            <item.icon className="text-golden-dark mb-3 relative z-10" />
                            <h3 className="text-gray-500 text-sm relative z-10">{item.title}</h3>
                            <p className="text-2xl font-bold text-gray-900 relative z-10">
                                {item.value}
                            </p>
                        </motion.div>
                    ))}
                </motion.div>

                {/* ================= MAIN GRID ================= */}
                <div className="grid lg:grid-cols-12 gap-8">

                    {/* LEFT INFO */}
                    <motion.div variants={itemVariants} className="lg:col-span-4 space-y-6">
                        <InfoCard icon={Mail} title="Email" value={user.email} />
                        <InfoCard icon={MapPin} title="Location" value={user.country || "Not set"} />
                        <InfoCard icon={Calendar} title="Joined" value={new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} />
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
                                About Me
                            </h2>

                            <p className="text-gray-600 leading-relaxed text-lg">
                                {user.bio || "Passionate reader exploring knowledge through books. Interested in psychology, finance, self-development, and modern technology literature."}
                            </p>

                            {/* Progress */}
                            <div className="mt-8">
                                <p className="font-semibold mb-2">
                                    Reading Goal Progress
                                </p>

                                <div className="w-full bg-gray-200 rounded-full h-3">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        whileInView={{ width: "70%" }}
                                        transition={{ duration: 1, delay: 0.5 }}
                                        className="bg-gradient-to-r from-golden-dark to-golden-light h-3 rounded-full"
                                    />
                                </div>

                                <p className="text-sm text-gray-500 mt-2">
                                    70% Completed this year
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.div>

            <EditProfileModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                user={user}
                onUpdate={(updatedUser) => updateUser(updatedUser)}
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