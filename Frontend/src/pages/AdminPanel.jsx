import React from "react";
import { motion } from "framer-motion";
import { Users, Settings, ShieldCheck, Activity } from "lucide-react";
import { useAuth } from "../context/AuthContext";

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

const AdminStat = ({ icon: Icon, label, value, trend, color }) => (
    <motion.div
        variants={item}
        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
    >
        <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl ${color}`}>
                <Icon size={24} className="text-white" />
            </div>
            {trend && (
                <span className="text-xs font-bold text-green-500 bg-green-50 px-2 py-1 rounded-full">
                    {trend}
                </span>
            )}
        </div>
        <p className="text-gray-500 text-sm font-medium">{label}</p>
        <h3 className="text-2xl font-bold text-gray-800 mt-1">{value}</h3>
    </motion.div>
);

const AdminPanel = () => {
    const { user } = useAuth();

    return (
        <div className="min-h-screen bg-white p-6 lg:p-12">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="flex items-center justify-between mb-12">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <h1 className="text-3xl font-bold text-[#2A3B4C] libre-baskerville-branding tracking-wide">Admin Command Center</h1>
                        <p className="text-gray-500 mt-1">System-wide monitoring and management</p>
                    </motion.div>

                    <div className="flex gap-3">
                        <button className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
                            <Activity size={18} />
                            Systems: OK
                        </button>
                        <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-indigo-700 transition-all">
                            <Settings size={18} />
                            Global Config
                        </button>
                    </div>
                </div>

                {/* Placeholder for future admin modules */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-[2rem] border border-gray-100 p-12 text-center"
                >
                    <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <ShieldCheck size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome to the Admin Command Center</h2>
                    <p className="text-gray-500 max-w-md mx-auto">
                        You have successfully logged in as an administrator. From here, you will be able to manage users, books, and system settings.
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default AdminPanel;
