import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

const AdminPanel = () => {
    return (
        <div className="min-h-screen bg-white p-6 lg:p-12">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="mb-12"
                >
                    <h1 className="text-3xl font-bold text-[#2A3B4C] libre-baskerville-branding tracking-wide">Admin Panel</h1>
                    <p className="text-gray-500 mt-1">System-wide monitoring and management</p>
                </motion.div>

                {/* Empty State */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-[2rem] border border-gray-100 p-16 text-center"
                >
                    <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <ShieldCheck size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Admin Panel</h2>
                    <p className="text-gray-400 max-w-md mx-auto">
                        No modules configured yet.
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default AdminPanel;
