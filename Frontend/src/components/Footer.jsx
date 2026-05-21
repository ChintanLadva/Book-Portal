import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Github, Twitter, Mail, Heart, MapPin, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { useMode } from "../context/ModeContext";

const Footer = () => {
    const navigate = useNavigate();
    const { switchToRead, switchToStore } = useMode();

    const handleReadLink = (path) => (e) => {
        e.preventDefault();
        switchToRead();
        navigate(path);
        window.scrollTo(0, 0);
    };

    const handleStoreLink = (path) => (e) => {
        e.preventDefault();
        switchToStore();
        navigate(path);
        window.scrollTo(0, 0);
    };

    return (
        <footer className="bg-white border-t border-gray-100 py-12 px-6">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                    {/* Brand Section */}
                    <div className="col-span-1 md:col-span-2">
                        <Link to="/" className="flex items-center gap-2 mb-4">
                            <span className="text-4xl font-bold tracking-tight text-gray-800 bodoni-branding">BookPortal</span>
                        </Link>
                        <p className="text-gray-500 text-sm max-w-sm leading-relaxed mb-6">
                            Your ultimate destination for discovering, managing, and sharing your library. Explore a world of knowledge at your fingertips.
                        </p>
                        <div className="flex gap-4">
                            <motion.a whileHover={{ y: -3 }} href="www.twiitter.com" className="p-2 bg-gray-50 rounded-lg text-gray-400 hover:text-indigo-600 transition-colors">
                                <Twitter size={20} />
                            </motion.a>
                            <motion.a whileHover={{ y: -3 }} href="#" className="p-2 bg-gray-50 rounded-lg text-gray-400 hover:text-indigo-600 transition-colors">
                                <Github size={20} />
                            </motion.a>
                            <motion.a whileHover={{ y: -3 }} href="#" className="p-2 bg-gray-50 rounded-lg text-gray-400 hover:text-indigo-600 transition-colors">
                                <Mail size={20} />
                            </motion.a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="font-bold text-gray-800 mb-6 uppercase text-md tracking-widest">Platform</h4>
                        <ul className="space-y-4">
                            <li><a href="/" onClick={handleReadLink("/")} className="text-gray-500 hover:text-indigo-600 text-sm transition-colors cursor-pointer">Dashboard</a></li>
                            <li><a href="/books" onClick={handleReadLink("/books")} className="text-gray-500 hover:text-indigo-600 text-sm transition-colors cursor-pointer">Explore Books</a></li>
                            <li><a href="/store" onClick={handleStoreLink("/store")} className="text-gray-500 hover:text-emerald-600 text-sm transition-colors cursor-pointer">BookStore</a></li>
                            <li><Link to="/aboutus" className="text-gray-500 hover:text-indigo-600 text-sm transition-colors">About Us</Link></li>
                        </ul>
                    </div>

                    {/* Contact Us */}
                    <div>
                        <h4 className="font-bold text-gray-800 mb-6 uppercase text-md tracking-widest">Contact Us</h4>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-2 text-gray-500 text-sm">
                                <MapPin size={16} className="mt-0.5 shrink-0 text-gray-400" />
                                <span>123, Main Street, Surat, Gujarat, India - 395010</span>
                            </li>
                            <li className="flex items-center gap-2 text-gray-500 text-sm">
                                <Phone size={16} className="shrink-0 text-gray-400" />
                                <a href="tel:+919876543210" className="hover:text-indigo-600 transition-colors">+91 98765 43210</a>
                            </li>
                            <li className="flex items-center gap-2 text-gray-500 text-sm">
                                <Mail size={16} className="shrink-0 text-gray-400" />
                                <a href="mailto:contact@bookportal.com" className="hover:text-indigo-600 transition-colors">contact@bookportal.com</a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 pt-8 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-gray-400 text-sm">
                        © {new Date().getFullYear()} BookPortal. All rights reserved.
                    </p>
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <span>Made with</span>
                        <Heart size={16} className="text-red-400 fill-current" />
                        <span>for readers everywhere</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
