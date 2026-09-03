import React from "react";
import { motion } from "framer-motion";
import { BookOpen, ArrowRight, Star, ArrowUpRight, MapPin, Phone, Mail, Send, ShoppingBag } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import heroImage from "../../assets/Profile Image/Book Portal front image.png";
import BookCard from "../../components/read/BookCard";
import Swal from "sweetalert2";

const API_URL = "http://localhost:5000/api";
const API_BASE = "http://localhost:5000";

/* Animation Variants */
const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const item = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const StoreDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [topBooks, setTopBooks] = React.useState([]);
    const [recentBooks, setRecentBooks] = React.useState([]);
    const [contactForm, setContactForm] = React.useState({ name: '', email: '', subject: '', message: '' });
    const [sending, setSending] = React.useState(false);

    // Pre-fill logged-in user's email
    React.useEffect(() => {
        if (user?.email) {
            setContactForm(prev => ({ ...prev, email: user.email }));
        }
    }, [user]);

    const handleContactChange = (e) => {
        setContactForm({ ...contactForm, [e.target.name]: e.target.value });
    };

    const handleContactSubmit = async (e) => {
        e.preventDefault();
        if (!contactForm.name || !contactForm.email || !contactForm.message) {
            Swal.fire({ icon: 'warning', title: 'Missing Fields', text: 'Please fill in name, email and message.', confirmButtonColor: '#10B981' });
            return;
        }
        setSending(true);
        try {
            const res = await fetch("http://localhost:5000/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...contactForm, mode: 'store' }),
            });
            if (res.ok) {
                Swal.fire({ icon: 'success', title: 'Message Sent!', text: 'We will get back to you soon.', confirmButtonColor: '#10B981', timer: 2500, showConfirmButton: false });
                setContactForm({ name: '', email: user?.email || '', subject: '', message: '' });
            } else {
                const data = await res.json();
                throw new Error(data.message || 'Failed to send message');
            }
        } catch (err) {
            Swal.fire({ icon: 'error', title: 'Error', text: err.message, confirmButtonColor: '#10B981' });
        } finally {
            setSending(false);
        }
    };

    React.useEffect(() => {
        const fetchTopBooks = async () => {
            try {
                const res = await fetch(`${API_URL}/books/bestsellers`);
                if (res.ok) {
                    const data = await res.json();
                    setTopBooks(data);
                }
            } catch (err) {
                console.error("Failed to fetch top books:", err);
            }
        };

        const fetchRecentBooks = async () => {
            try {
                const res = await fetch(`${API_URL}/books/recent?mode=store`);
                if (res.ok) {
                    const data = await res.json();
                    setRecentBooks(data);
                }
            } catch (err) {
                console.error("Failed to fetch recent books:", err);
            }
        };

        fetchTopBooks();
        fetchRecentBooks();
    }, []);

    return (
        <div className="min-h-screen bg-white">
            {/* Full-Screen Hero Section */}
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 sm:p-6 lg:p-12 overflow-hidden">
                <div className="max-w-7xl w-full grid grid-cols-12 gap-4 sm:gap-8 lg:gap-12 items-center">

                    {/* Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="space-y-3 sm:space-y-6 z-10 text-left col-span-7 sm:col-span-6"
                    >
                        <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-black leading-[1.1] libre-baskerville-branding tracking-wide">
                            Welcome to <br /> <span className="whitespace-nowrap text-black">Our Book Store.</span>
                        </h1>
                        <p className="text-xs sm:text-base lg:text-xl text-gray-600 max-w-lg leading-relaxed pt-1 sm:pt-2">
                            Buy the best books and get them delivered right to your doorstep. Discover your next great read today!
                        </p>
                        <div className="pt-2 sm:pt-8 flex gap-4">
                            <motion.button
                                onClick={() => navigate('/store/books')}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="group relative flex items-center gap-1.5 sm:gap-3 bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 text-white font-black px-4 sm:px-10 py-2 sm:py-4 rounded-full shadow-2xl shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all text-xs sm:text-lg overflow-hidden"
                            >
                                <span className="relative z-10">Shop Now</span>
                                <ShoppingBag className="w-3.5 h-3.5 sm:w-5 sm:h-5 relative z-10 group-hover:scale-110 transition-transform" />
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0"></div>
                            </motion.button>
                        </div>
                    </motion.div>

                    {/* Hero Image */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                        className="flex col-span-5 sm:col-span-6 justify-end items-center relative"
                    >
                        <div className="absolute w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl -z-10 animate-pulse"></div>
                        <img
                            src={heroImage}
                            alt="Hero Books Illustration"
                            className="w-full max-w-[180px] sm:max-w-sm lg:w-[calc(130%+5px)] lg:max-w-xl h-auto object-contain drop-shadow-2xl sm:translate-x-4 lg:translate-x-14 lg:-translate-y-[11px]"
                        />
                    </motion.div>

                </div>
            </div>

            {/* Curved Divider Section */}
            <div className="relative h-32 w-full bg-white overflow-hidden -mt-16 z-20">
                <svg
                    className="absolute bottom-0 w-full h-full text-emerald-50/50"
                    viewBox="0 0 1440 320"
                    preserveAspectRatio="none"
                    fill="currentColor"
                >
                    <path d="M0,128L60,117.3C120,107,240,85,360,106.7C480,128,600,192,720,208C840,224,960,192,1080,160C1200,128,1320,96,1380,80L1440,64L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"></path>
                </svg>
            </div>

            {/* Top Books Section */}
            <div className="bg-emerald-50/50 pb-12 sm:pb-24 pt-4 px-4 sm:px-6 lg:px-12">
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    viewport={{ once: true }}
                    className="max-w-7xl mx-auto w-full"
                >
                    <div className="grid grid-cols-1 md:grid-cols-3 items-center mb-12 gap-4">
                        <div className="hidden md:block"></div>
                        <div className="text-center">
                            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-2">Bestsellers</h2>
                            <p className="text-gray-500 text-sm sm:text-base">The most purchased books right now.</p>
                        </div>
                        <div className="flex justify-center md:justify-end">
                            <motion.button
                                onClick={() => navigate('/store/books')}
                                whileHover={{ scale: 1.05 }}
                                className="flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-500 transition-colors group"
                            >
                                View All Books <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </motion.button>
                        </div>
                    </div>

                    <div
                        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 lg:gap-8"
                        style={{ gridAutoRows: 'minmax(200px, 275px)' }}
                    >
                        {topBooks.map((book, idx) => (
                            <motion.div
                                key={book._id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-50px" }}
                                transition={{ duration: 0.5, delay: idx * 0.1 }}
                                whileHover={{ y: -10 }}
                                className={`bg-white rounded-xl p-2 shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10 transition-all border border-emerald-100/50 group ${idx === 0 ? "sm:col-span-2 sm:row-span-2" : "col-span-1"}`}
                            >
                                <Link to={`/store/books/${book._id}`} className="block h-full">
                                    <div className="h-full w-full rounded-lg overflow-hidden bg-gray-50 shadow-inner relative flex items-center justify-center min-h-0">
                                        {book.coverImage ? (
                                            <img
                                                src={`${API_BASE}${book.coverImage}`}
                                                alt={book.title}
                                                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            />
                                        ) : (
                                            <BookOpen size={40} className="text-gray-300" />
                                        )}
                                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-900/90 to-transparent p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 text-center">
                                            <h3 className="font-bold text-white text-sm line-clamp-1">{book.title}</h3>
                                            <div className="mt-1 font-black text-emerald-300">
                                                ₹{book.price || 299}
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Curved Divider — Top Books → New Arrivals (flipped horizontally) */}
            <div className="relative h-32 w-full bg-emerald-50/50 overflow-hidden z-20">
                <svg
                    className="absolute bottom-0 w-full h-full text-white"
                    viewBox="0 0 1440 320"
                    preserveAspectRatio="none"
                    fill="currentColor"
                    style={{ transform: 'scaleX(-1)' }}
                >
                    <path d="M0,128L60,117.3C120,107,240,85,360,106.7C480,128,600,192,720,208C840,224,960,192,1080,160C1200,128,1320,96,1380,80L1440,64L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"></path>
                </svg>
            </div>

            {/* New Arrivals Section — white background */}
            <div className="bg-white pb-12 sm:pb-24 pt-4 px-4 sm:px-6 lg:px-12">
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    viewport={{ once: true }}
                    className="max-w-7xl mx-auto w-full"
                >
                    <div className="text-center mb-12">
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-2">Just Landed</h2>
                        <p className="text-gray-500 text-sm sm:text-base">Brand new additions to our store.</p>
                    </div>

                    <div
                        className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6"
                    >
                        {recentBooks.length > 0 ? recentBooks.map((book, idx) => (
                            <motion.div
                                key={book._id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-50px" }}
                                transition={{ duration: 0.5, delay: idx * 0.1 }}
                            >
                                {/* Need to override BookCard to point to Store, or just let it be handled by passing prop if supported. We'll wrap it in a Link that intercepts or just use the bookcard. Assuming BookCard respects window location or we will update it later. For now, it's fine. */}
                                <BookCard book={book} showNewBadge={false} />
                            </motion.div>
                        )) : (
                            <div className="col-span-full text-center py-10 text-gray-400 italic">No new arrivals yet.</div>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Curved Divider — New Arrivals → The Indian Bookshelf */}
            <div className="relative h-32 w-full bg-white overflow-hidden z-20">
                <svg
                    className="absolute bottom-0 w-full h-full text-emerald-50/50"
                    viewBox="0 0 1440 320"
                    preserveAspectRatio="none"
                    fill="currentColor"
                >
                    <path d="M0,128L60,117.3C120,107,240,85,360,106.7C480,128,600,192,720,208C840,224,960,192,1080,160C1200,128,1320,96,1380,80L1440,64L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"></path>
                </svg>
            </div>

            {/* The Indian Bookshelf — Language Category Section */}
            <div className="bg-emerald-50/50 pb-12 sm:pb-24 pt-4 px-4 sm:px-6 lg:px-12">
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    viewport={{ once: true }}
                    className="max-w-7xl mx-auto w-full text-center"
                >
                    <div className="text-center mb-14">
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-2">
                            Shop by Language
                        </h2>
                        <p className="text-gray-500 text-base">
                            Find your next book in your preferred language.
                        </p>
                    </div>

                    <motion.div
                        variants={container}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        className="flex flex-wrap justify-center gap-5 sm:gap-8 md:gap-12 lg:gap-16"
                    >
                        {[
                            { label: "English", script: "E", lang: "English" },
                            { label: "Hindi", script: "ह", lang: "Hindi" },
                            { label: "Gujarati", script: "ગ", lang: "Gujarati" },
                            { label: "Marathi", script: "म", lang: "Marathi" },
                            { label: "Tamil", script: "த", lang: "Tamil" },
                            { label: "Telugu", script: "తె", lang: "Telugu" },
                            { label: "All Regional", script: <ArrowUpRight size={32} className="text-[#2A3B4C] group-hover:text-emerald-600 transition-colors duration-300" strokeWidth={2.5} />, lang: "All Regional" },
                        ].map((cat, idx) => (
                            <motion.div
                                key={cat.label}
                                variants={item}
                                whileHover={{ y: -8 }}
                                className="flex flex-col items-center gap-3 cursor-pointer group"
                                onClick={() => {
                                    if (cat.lang === "All Regional") {
                                        navigate('/store/books');
                                    } else if (cat.lang) {
                                        navigate('/store/books', { state: { filterLanguage: cat.lang } });
                                    }
                                }}
                            >
                                <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-white border-2 border-emerald-100 flex items-center justify-center shadow-sm group-hover:shadow-lg group-hover:border-emerald-500/40 transition-all duration-300">
                                    {typeof cat.script === "string" ? (
                                        <span className="text-2xl sm:text-3xl md:text-4xl text-[#2A3B4C] group-hover:text-emerald-600 transition-colors duration-300 select-none" style={{ fontWeight: 600 }}>
                                            {cat.script}
                                        </span>
                                    ) : (
                                        cat.script
                                    )}
                                </div>
                                <span className="text-sm font-semibold text-gray-600 group-hover:text-emerald-600 transition-colors duration-300">
                                    {cat.label}
                                </span>
                            </motion.div>
                        ))}
                    </motion.div>
                </motion.div>
            </div>

            {/* Curved Divider — The Indian Bookshelf → Contact Us */}
            <div className="relative h-32 w-full bg-emerald-50/50 overflow-hidden z-20">
                <svg
                    className="absolute bottom-0 w-full h-full text-white"
                    viewBox="0 0 1440 320"
                    preserveAspectRatio="none"
                    fill="currentColor"
                    style={{ transform: 'scaleX(-1)' }}
                >
                    <path d="M0,128L60,117.3C120,107,240,85,360,106.7C480,128,600,192,720,208C840,224,960,192,1080,160C1200,128,1320,96,1380,80L1440,64L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"></path>
                </svg>
            </div>

            {/* Contact Us Section */}
            <div id="support" className="bg-white pb-12 sm:pb-24 pt-4 px-4 sm:px-6 lg:px-12">
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    viewport={{ once: true }}
                    className="max-w-7xl mx-auto w-full"
                >
                    <div className="text-center mb-14">
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding mb-2">
                            Store Support
                        </h2>
                        <p className="text-gray-500 text-base">
                            Need help with your order? We're here for you.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 max-w-5xl mx-auto">
                        {/* Left — Contact Info Cards */}
                        <motion.div
                            variants={container}
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true }}
                            className="flex flex-col gap-6"
                        >
                            <motion.div variants={item} className="flex items-start gap-5 p-6 rounded-2xl border border-gray-100 hover:border-emerald-500/30 hover:shadow-lg transition-all duration-300 group">
                                <div className="w-14 h-14 rounded-full bg-emerald-50/50 group-hover:bg-emerald-500/10 flex items-center justify-center shrink-0 transition-colors duration-300">
                                    <MapPin className="w-6 h-6 text-gray-400 group-hover:text-emerald-600 transition-colors duration-300" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-[#2A3B4C] text-lg mb-1">Store Address</h3>
                                    <p className="text-gray-500 text-sm leading-relaxed">123, Main Street, Surat, Gujarat, India - 395010</p>
                                </div>
                            </motion.div>

                            <motion.div variants={item} className="flex items-start gap-5 p-6 rounded-2xl border border-gray-100 hover:border-emerald-500/30 hover:shadow-lg transition-all duration-300 group">
                                <div className="w-14 h-14 rounded-full bg-emerald-50/50 group-hover:bg-emerald-500/10 flex items-center justify-center shrink-0 transition-colors duration-300">
                                    <Phone className="w-6 h-6 text-gray-400 group-hover:text-emerald-600 transition-colors duration-300" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-[#2A3B4C] text-lg mb-1">Call Us</h3>
                                    <a href="tel:+919876543210" className="text-gray-500 hover:text-emerald-600 text-sm transition-colors">+91 98765 43210</a>
                                </div>
                            </motion.div>

                            <motion.div variants={item} className="flex items-start gap-5 p-6 rounded-2xl border border-gray-100 hover:border-emerald-500/30 hover:shadow-lg transition-all duration-300 group">
                                <div className="w-14 h-14 rounded-full bg-emerald-50/50 group-hover:bg-emerald-500/10 flex items-center justify-center shrink-0 transition-colors duration-300">
                                    <Mail className="w-6 h-6 text-gray-400 group-hover:text-emerald-600 transition-colors duration-300" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-[#2A3B4C] text-lg mb-1">Email Us</h3>
                                    <a href="mailto:store@bookportal.com" className="text-gray-500 hover:text-emerald-600 text-sm transition-colors">store@bookportal.com</a>
                                </div>
                            </motion.div>
                        </motion.div>

                        {/* Right — Contact Form */}
                        <motion.form
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            viewport={{ once: true }}
                            onSubmit={handleContactSubmit}
                            className="flex flex-col gap-5 p-5 sm:p-8 rounded-2xl border border-gray-100 shadow-sm bg-gray-50/50"
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold text-[#2A3B4C] mb-1.5">Your Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={contactForm.name}
                                        onChange={handleContactChange}
                                        placeholder="John Doe"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm transition-all bg-white"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#2A3B4C] mb-1.5">Your Email *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={contactForm.email}
                                        onChange={handleContactChange}
                                        placeholder="john@example.com"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm transition-all bg-white"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-[#2A3B4C] mb-1.5">Order ID / Subject</label>
                                <input
                                    type="text"
                                    name="subject"
                                    value={contactForm.subject}
                                    onChange={handleContactChange}
                                    placeholder="Order #12345"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm transition-all bg-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-[#2A3B4C] mb-1.5">Message *</label>
                                <textarea
                                    name="message"
                                    value={contactForm.message}
                                    onChange={handleContactChange}
                                    placeholder="How can we help with your order?"
                                    rows={5}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm transition-all resize-none bg-white"
                                    required
                                />
                            </div>
                            <motion.button
                                type="submit"
                                disabled={sending}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {sending ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4" />
                                        Send Message
                                    </>
                                )}
                            </motion.button>
                        </motion.form>
                    </div>

                </motion.div>
            </div>

        </div>
    );
};

export default StoreDashboard;
