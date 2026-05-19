import { BookOpen, LayoutDashboard, Library, Users, User, ShieldCheck, LogOut, Crown, Menu, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import Swal from "sweetalert2";
import React from "react";

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

    const menuItems = [
        { icon: LayoutDashboard, label: "Dashboard", path: "/" },
        { icon: BookOpen, label: "All Books", path: "/books" }
    ];

    // Show Admin specific links
    if (user?.role === "admin") {
        menuItems.push({
            icon: ShieldCheck,
            label: "Admin Panel",
            path: "/admin",
        });
    } else if (user && user.role !== "admin") {
        // Show My Library for regular users
        menuItems.push({
            icon: Library,
            label: "My Library",
            path: "/my-library",
        });
    }

    // Add Premium at the end
    menuItems.push({ icon: Crown, label: user?.isPremium ? "Upgrade Plan" : "Premium", path: "/premium" });

    const handleLogout = async () => {
        setMobileMenuOpen(false);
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

    // Close mobile menu on route change
    React.useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    return (
        <motion.header initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4 }} className="sticky top-0 z-50 backdrop-blur-lg bg-white/80 border-b border-gray-100" >
            <div className="h-16 px-4 sm:px-6 lg:px-30 flex items-center justify-between">

                {/* LEFT LOGO */}
                <Link to="/" className="flex items-center gap-2">
                    <motion.h1 whileHover={{ scale: 1.05 }} className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-gray-800 bodoni-branding">BookPortal</motion.h1>
                </Link>

                {/* RIGHT SECTION — Desktop */}
                <div className="hidden lg:flex items-center gap-4">

                    {/* NAVIGATION RIGHT */}
                    <nav className="flex items-center gap-2">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;

                            return (
                                <Link key={item.label} to={item.path}>
                                    <motion.div
                                        whileHover={{ y: -2 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="relative px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium cursor-pointer transition-colors"
                                    >
                                        <Icon className={`w-4 h-4 transition-colors ${isActive ? "text-golden" : "text-gray-400 group-hover:text-gray-600"}`} />

                                        <span className={`transition-colors ${isActive ? "text-golden font-bold" : "text-gray-500 group-hover:text-gray-700"}`} >
                                            {item.label}
                                        </span>

                                        {/* Active Background - Shared Layout Animation */}
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeNav"
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 380,
                                                    damping: 30,
                                                }}
                                                className="absolute inset-0 bg-golden/10 rounded-xl -z-10"
                                            />
                                        )}
                                    </motion.div>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* ACTIONS */}
                    <div className="flex items-center gap-4">

                        {/* AUTH */}
                        {!user ? (
                            <div className="flex items-center gap-3">
                                <Link to="/login" className="text-sm font-semibold text-gray-600 hover:text-golden">Sign In</Link>

                                <motion.div whileHover={{ scale: 1.05 }}>
                                    <Link to="/register" className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-gray-900 font-bold px-4 py-2 rounded-xl shadow-md hover:shadow-yellow-500/20 transition-all">Register</Link>
                                </motion.div>
                            </div>
                        ) : (
                            <div className="relative group flex items-center gap-3">

                                {/* USER INFO */}
                                <div className="hidden md:block text-right">
                                    <p className="text-sm font-semibold text-gray-800">
                                        {user.fullName}
                                    </p>
                                    <p className="text-xs text-gray-400 uppercase">
                                        {user.role || "User"}
                                    </p>
                                </div>

                                {/* AVATAR */}
                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-golden-dark font-black overflow-hidden ring-2 ring-golden/30 shadow-lg">
                                    {user?.profilePic ? (
                                        <img
                                            src={user.profilePic.startsWith('http') ? user.profilePic : `http://localhost:5000${user.profilePic}`}
                                            alt="Profile"
                                            className="w-full h-full object-cover bg-white"
                                        />
                                    ) : (
                                        user?.fullName?.charAt(0)?.toUpperCase() || 'U'
                                    )}
                                </div>

                                {/* DROPDOWN */}
                                <AnimatePresence>
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute right-0 top-12 w-48 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:visible group-hover:opacity-100 transition-all"
                                    >
                                        <Link
                                            to="/profile"
                                            className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-t-xl transition-colors border-b border-gray-50"
                                        >
                                            <User className="w-4 h-4 text-gray-500" />
                                            View Profile
                                        </Link>

                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-b-xl transition-colors"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Logout
                                        </button>
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </div>

                {/* MOBILE — Right Actions */}
                <div className="flex lg:hidden items-center gap-3">
                    {/* Auth buttons on mobile (compact) */}
                    {!user ? (
                        <div className="flex items-center gap-2">
                            <Link to="/login" className="text-sm font-semibold text-gray-600 hover:text-golden">Sign In</Link>
                            <Link to="/register" className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-gray-900 font-bold px-3 py-1.5 rounded-xl shadow-md text-sm">Register</Link>
                        </div>
                    ) : (
                        <Link to="/profile" className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-golden-dark font-black overflow-hidden ring-2 ring-golden/30 shadow-lg">
                            {user?.profilePic ? (
                                <img
                                    src={user.profilePic.startsWith('http') ? user.profilePic : `http://localhost:5000${user.profilePic}`}
                                    alt="Profile"
                                    className="w-full h-full object-cover bg-white"
                                />
                            ) : (
                                <span className="text-sm">{user?.fullName?.charAt(0)?.toUpperCase() || 'U'}</span>
                            )}
                        </Link>
                    )}

                    {/* Hamburger Button */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-700"
                        aria-label="Toggle menu"
                    >
                        {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>
            </div>

            {/* MOBILE MENU — Slide Down */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="lg:hidden overflow-hidden border-t border-gray-100 bg-white/95 backdrop-blur-lg"
                    >
                        <nav className="flex flex-col px-4 py-3 gap-1">
                            {menuItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = location.pathname === item.path;

                                return (
                                    <Link
                                        key={item.label}
                                        to={item.path}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${isActive ? "bg-golden/10 text-golden font-bold" : "text-gray-600 hover:bg-gray-50"}`}
                                    >
                                        <Icon className={`w-4 h-4 ${isActive ? "text-golden" : "text-gray-400"}`} />
                                        {item.label}
                                    </Link>
                                );
                            })}

                            {/* Logout for logged-in users */}
                            {user && (
                                <>
                                    <div className="border-t border-gray-100 my-1" />
                                    <Link
                                        to="/profile"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                                    >
                                        <User className="w-4 h-4 text-gray-400" />
                                        View Profile
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors w-full text-left"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Logout
                                    </button>
                                </>
                            )}
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
};

export default Navbar;