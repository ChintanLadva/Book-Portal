import React from 'react';
import { motion } from 'framer-motion';
import { Users, UserPlus, Search, Filter } from 'lucide-react';

const Members = () => {
    return (
        <div className="min-h-screen bg-white p-6 lg:p-12 font-sans">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <h1 className="text-3xl font-bold text-[#2A3B4C] libre-baskerville-branding tracking-wide">Member Management</h1>
                        <p className="text-gray-500 mt-1 font-medium text-sm">Oversee and manage your active reading community</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3"
                    >
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search members..."
                                className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all w-full md:w-64"
                            />
                        </div>
                        <button className="p-2 bg-gray-50 text-gray-600 rounded-xl border border-gray-100 hover:bg-gray-100 transition-colors">
                            <Filter size={20} />
                        </button>
                        <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all">
                            <UserPlus size={18} />
                            Add Member
                        </button>
                    </motion.div>
                </div>

                {/* Content Placeholder */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-[2rem] border border-gray-100 p-20 text-center shadow-sm"
                >
                    <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                        <Users size={40} />
                    </div>
                    <h2 className="text-2xl font-bold text-[#2A3B4C] mb-3">Community Hub is Empty</h2>
                    <p className="text-gray-500 max-w-sm mx-auto font-medium">
                        The member directory is currently being prepared. Soon you'll be able to view and manage all active users from this dashboard.
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="mt-8 px-8 py-3 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-colors"
                    >
                        Invite New Members
                    </motion.button>
                </motion.div>
            </div>
        </div>
    );
};

export default Members;
