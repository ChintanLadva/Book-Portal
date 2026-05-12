import React from "react";
import { motion } from "framer-motion";
import { BookX } from "lucide-react";
import { Link } from "react-router-dom";

const NotFound = () => {

    return (
        <div className="min-h-screen flex items-center justify-center px-6 py-20 bg-gradient-to-b from-white via-gray-50/50 to-white">

            <div className="text-center max-w-lg">

                {/* Animated book icon */}
                <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="mx-auto mb-8 w-28 h-28 rounded-full bg-gradient-to-br from-yellow-50 via-amber-50 to-yellow-100 flex items-center justify-center shadow-lg shadow-yellow-200/30 border border-yellow-200/50"
                >
                    <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    >
                        <BookX className="w-12 h-12 text-golden-dark" strokeWidth={1.5} />
                    </motion.div>
                </motion.div>

                {/* 404 number */}
                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    className="text-8xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-golden-dark via-golden to-golden-light bodoni-branding mb-4"
                >
                    404
                </motion.h1>

                {/* Title */}
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.6 }}
                    className="text-2xl md:text-3xl font-bold text-gray-800 libre-baskerville-branding mb-3"
                >
                    Page Not Found
                </motion.h2>

                {/* Description */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                    className="text-gray-500 text-base md:text-lg leading-relaxed mb-10 max-w-md mx-auto"
                >
                    Oops! The page you're looking for seems to have gone off the shelf. It might have been moved, renamed, or doesn't exist.
                </motion.p>

                {/* Back to Home link */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.65, duration: 0.6 }}
                >
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Link
                            to="/"
                            className="inline-block bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black font-bold px-10 py-3.5 rounded-xl shadow-lg shadow-golden/20 hover:shadow-golden/40 transition-all text-sm"
                        >
                            Back to Home
                        </Link>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
};

export default NotFound;
