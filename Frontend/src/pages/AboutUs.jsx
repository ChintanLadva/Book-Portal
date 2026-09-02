import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { BookOpen, Users, Globe, Shield, Heart, Sparkles, Target, Eye, ArrowRight, BookMarked, Zap, MessageSquare, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api";

const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const item = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const features = [
    { icon: BookMarked, title: "Curated Collections", description: "Handpicked books across genres, carefully curated by our editorial team for quality reading." },
    { icon: Shield, title: "Secure & Private", description: "Your reading data and personal information are protected with enterprise-grade security." },
    { icon: Zap, title: "Instant Access", description: "Start reading immediately with our seamless digital library — no waiting, no hassle." },
    { icon: Globe, title: "Multi-Language Support", description: "Read in English, Hindi, Gujarati, Marathi, Tamil, Telugu and many more regional languages." },
    { icon: Heart, title: "Community Driven", description: "Join a vibrant community of readers who share reviews, recommendations, and reading lists." },
    { icon: Sparkles, title: "Premium Experience", description: "Unlock exclusive features with our premium plans — ad-free reading, offline access, and more." },
];




/* Animated counter hook */
const useCounter = (end, duration = 2000, startOnView = true) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });

    useEffect(() => {
        if (!startOnView || !inView || end === 0) return;
        let start = 0;
        const increment = end / (duration / 16);
        const timer = setInterval(() => {
            start += increment;
            if (start >= end) { setCount(end); clearInterval(timer); }
            else setCount(Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [end, duration, inView, startOnView]);

    return [count, ref];
};

/* Curved divider SVG — reused from Dashboard */
const CurvedDivider = ({ fromColor = "white", toColor = "gray-100", flip = false }) => (
    <div className={`relative h-24 sm:h-32 w-full bg-${fromColor} overflow-hidden z-10`}>
        <svg
            className={`absolute bottom-0 w-full h-full text-${toColor}`}
            viewBox="0 0 1440 320"
            preserveAspectRatio="none"
            fill="currentColor"
            style={flip ? { transform: 'scaleX(-1)' } : undefined}
        >
            <path d="M0,128L60,117.3C120,107,240,85,360,106.7C480,128,600,192,720,208C840,224,960,192,1080,160C1200,128,1320,96,1380,80L1440,64L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"></path>
        </svg>
    </div>
);

const AboutUs = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({ totalBooks: 0, totalUsers: 0, totalLanguages: 0, totalReviews: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch(`${API_URL}/stats`);
                if (res.ok) {
                    const data = await res.json();
                    setStats(data);
                }
            } catch (err) {
                console.error("Failed to fetch stats:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const statItems = [
        { label: "Books Available", value: stats.totalBooks, icon: BookOpen, suffix: "+" },
        { label: "Active Readers", value: stats.totalUsers, icon: Users, suffix: "+" },
        { label: "Languages", value: stats.totalLanguages, icon: Globe, suffix: "" },
        { label: "Total Reviews", value: stats.totalReviews, icon: MessageSquare, suffix: "+" },
    ];

    return (
        <div className="min-h-screen bg-white">

            {/* ═══════════════ HERO SECTION ═══════════════ */}
            <div className="relative overflow-hidden bg-white py-20 sm:py-28 px-4 sm:px-6 lg:px-12">


                <div className="max-w-5xl mx-auto text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="inline-flex items-center gap-2 bg-golden/10 text-golden-dark font-semibold text-sm px-5 py-2 rounded-full mb-8 border border-golden/20"
                    >
                        <BookOpen size={16} />
                        About BookPortal
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                        className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-[#2A3B4C] libre-baskerville-branding leading-tight mb-6"
                    >
                        Where Every Book Finds <br />
                        <span className="bg-gradient-to-r from-golden-dark via-golden to-golden-light bg-clip-text text-transparent">Its Reader</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                        className="text-gray-500 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed"
                    >
                        BookPortal is a modern digital library platform designed to make reading accessible, enjoyable, and social for everyone across India and beyond.
                    </motion.p>
                </div>
            </div>

            {/* Divider: Hero (white) → Stats (gray-100) */}
            <CurvedDivider fromColor="white" toColor="gray-100" />

            {/* ═══════════════ STATS SECTION ═══════════════ */}
            <div className="bg-gray-100 pb-16 pt-4 px-4 sm:px-6 lg:px-12">
                <motion.div
                    variants={container}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8"
                >
                    {statItems.map((stat) => {
                        const Icon = stat.icon;
                        const [animatedValue, counterRef] = useCounter(stat.value);
                        return (
                            <motion.div
                                key={stat.label}
                                variants={item}
                                whileHover={{ y: -6 }}
                                ref={counterRef}
                                className="text-center p-6 sm:p-8 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-golden/20 transition-all duration-300 group"
                            >
                                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-golden/10 flex items-center justify-center group-hover:bg-golden/20 group-hover:scale-110 transition-all duration-300">
                                    <Icon className="w-6 h-6 text-golden-dark" />
                                </div>
                                {loading ? (
                                    <div className="w-16 h-8 mx-auto mb-1 bg-gray-100 rounded-lg animate-pulse" />
                                ) : (
                                    <h3 className="text-2xl sm:text-3xl font-black text-[#2A3B4C] mb-1">
                                        {animatedValue.toLocaleString()}{stat.suffix}
                                    </h3>
                                )}
                                <p className="text-gray-400 text-sm font-medium">{stat.label}</p>
                            </motion.div>
                        );
                    })}
                </motion.div>
            </div>

            {/* Divider: Stats (gray-100) → Mission (white) */}
            <CurvedDivider fromColor="gray-100" toColor="white" flip />

            {/* ═══════════════ MISSION & VISION ═══════════════ */}
            <div className="bg-white pb-16 pt-4 px-4 sm:px-6 lg:px-12">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="text-center mb-14"
                    >
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-2">What Drives Us</h2>
                        <p className="text-gray-500 text-sm sm:text-base">The purpose and vision behind everything we build.</p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7 }}
                            viewport={{ once: true }}
                            whileHover={{ y: -6 }}
                            className="p-8 sm:p-10 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-golden/20 transition-all duration-300 group"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-golden/10 flex items-center justify-center mb-6 group-hover:bg-golden/20 group-hover:scale-110 transition-all duration-300">
                                <Target className="w-7 h-7 text-golden-dark" />
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-4">Our Mission</h2>
                            <p className="text-gray-500 leading-relaxed text-sm sm:text-base">
                                To democratize access to literature by building a comprehensive, multilingual digital library that connects readers with books they love. We believe every person deserves the joy of reading, regardless of language or location.
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7 }}
                            viewport={{ once: true }}
                            whileHover={{ y: -6 }}
                            className="p-8 sm:p-10 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-golden/20 transition-all duration-300 group"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-golden/10 flex items-center justify-center mb-6 group-hover:bg-golden/20 group-hover:scale-110 transition-all duration-300">
                                <Eye className="w-7 h-7 text-golden-dark" />
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-4">Our Vision</h2>
                            <p className="text-gray-500 leading-relaxed text-sm sm:text-base">
                                To become India's most loved book platform — a place where readers discover new worlds, share their passion, and build a lifelong reading habit. We envision a future where knowledge knows no boundaries.
                            </p>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Divider: Mission (white) → Features (gray-100) */}
            <CurvedDivider fromColor="white" toColor="gray-100" />

            {/* ═══════════════ FEATURES ═══════════════ */}
            <div className="bg-gray-100 pb-16 pt-4 px-4 sm:px-6 lg:px-12">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-3">What We Offer</h2>
                        <p className="text-gray-500 text-sm sm:text-base max-w-xl mx-auto">Everything you need for a world-class reading experience, all in one place.</p>
                    </motion.div>

                    <motion.div
                        variants={container}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
                    >
                        {features.map((feature) => {
                            const Icon = feature.icon;
                            return (
                                <motion.div
                                    key={feature.title}
                                    variants={item}
                                    whileHover={{ y: -8 }}
                                    className="p-7 rounded-2xl bg-white border border-gray-100 hover:border-golden/30 hover:shadow-lg transition-all duration-300 group"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-gray-50 group-hover:bg-golden/10 flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110">
                                        <Icon className="w-6 h-6 text-gray-400 group-hover:text-golden-dark transition-colors duration-300" />
                                    </div>
                                    <h3 className="font-bold text-[#2A3B4C] text-lg mb-2">{feature.title}</h3>
                                    <p className="text-gray-500 text-sm leading-relaxed">{feature.description}</p>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </div>
            </div>

            {/* Divider: Features (gray-100) → Story (white) */}
            <CurvedDivider fromColor="gray-100" toColor="white" flip />

            {/* ═══════════════ OUR STORY ═══════════════ */}
            <div className="bg-white pb-16 pt-4 px-4 sm:px-6 lg:px-12">
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    viewport={{ once: true }}
                    className="max-w-4xl mx-auto"
                >
                    <div className="text-center mb-12">
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-2">Our Story</h2>
                        <p className="text-gray-500 text-sm sm:text-base">The journey that brought BookPortal to life.</p>
                    </div>

                    <div className="relative">
                        <div className="space-y-0">
                            {[
                                { icon: Sparkles, title: "The Spark", text: "BookPortal was born from a simple idea — making books accessible to every reader in India, in their own language. What started as a semester project quickly grew into a passion-driven platform." },
                                { icon: Globe, title: "Going Multilingual", text: "We noticed that while there were many book platforms out there, very few catered to India's rich multilingual heritage. From Hindi to Gujarati, Tamil to Telugu — we wanted regional literature to shine." },
                                { icon: TrendingUp, title: "Growing Together", text: "Today, BookPortal serves readers with a carefully curated library, community-driven reviews, and a premium experience that makes reading a joy. And we're just getting started." },
                            ].map((s, idx, arr) => {
                                const SIcon = s.icon;
                                const isLast = idx === arr.length - 1;
                                return (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, y: 30 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.5, delay: idx * 0.15 }}
                                        viewport={{ once: true }}
                                        className="group"
                                    >
                                        <div className="flex gap-5 sm:gap-8">
                                            <div className="flex flex-col items-center shrink-0">
                                                {/* Icon */}
                                                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-golden/10 flex items-center justify-center group-hover:bg-golden/20 group-hover:scale-110 transition-all duration-300 border border-golden/20">
                                                    <SIcon className="w-5 h-5 sm:w-6 sm:h-6 text-golden-dark" />
                                                </div>
                                                {/* Connector line */}
                                                <div className="w-0.5 flex-1 my-1 bg-gradient-to-b from-golden/30 to-golden/10 hidden sm:block" />
                                            </div>
                                            <div className={`flex-1 p-6 rounded-2xl border border-gray-100 hover:border-golden/20 hover:shadow-md transition-all duration-300 ${isLast ? '' : 'mb-8 sm:mb-10'}`}>
                                                <h3 className="font-bold text-[#2A3B4C] text-lg mb-2">{s.title}</h3>
                                                <p className="text-gray-500 text-sm sm:text-base leading-relaxed">{s.text}</p>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </motion.div>
            </div>


            {/* Divider: Story (white) → CTA (gray-100) */}
            <CurvedDivider fromColor="white" toColor="gray-100" />

            {/* ═══════════════ CTA SECTION ═══════════════ */}
            <div className="bg-gray-100 pb-20 pt-4 px-4 sm:px-6 lg:px-12">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    viewport={{ once: true }}
                    className="max-w-3xl mx-auto text-center"
                >
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-4">
                        Ready to Start Reading?
                    </h2>
                    <p className="text-gray-500 text-sm sm:text-base mb-10 max-w-lg mx-auto">
                        Join thousands of readers who have already discovered their next favorite book on BookPortal.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        {user ? (
                            <Link to="/">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="group relative inline-flex items-center gap-2 bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black font-bold px-8 py-3.5 rounded-full shadow-xl shadow-golden/20 hover:shadow-golden/40 transition-all text-sm sm:text-base overflow-hidden"
                                >
                                    <span className="relative z-10">Go to Dashboard</span>
                                    <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0"></div>
                                </motion.button>
                            </Link>
                        ) : (
                            <Link to="/register">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="group relative inline-flex items-center gap-2 bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black font-bold px-8 py-3.5 rounded-full shadow-xl shadow-golden/20 hover:shadow-golden/40 transition-all text-sm sm:text-base overflow-hidden"
                                >
                                    <span className="relative z-10">Create Free Account</span>
                                    <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0"></div>
                                </motion.button>
                            </Link>
                        )}
                        <Link to="/books">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="inline-flex items-center gap-2 border-2 border-gray-400 text-gray-500 hover:text-[#2A3B4C] hover:border-golden/40 font-semibold px-8 py-3.5 rounded-full transition-all text-sm sm:text-base"
                            >
                                Browse Books
                            </motion.button>
                        </Link>
                    </div>
                </motion.div>
            </div>

        </div>
    );
};

export default AboutUs;
