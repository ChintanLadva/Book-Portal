import React from "react";
import { motion } from "framer-motion";
import { BookOpen, ShoppingBag } from "lucide-react";
import { useMode } from "../context/ModeContext";
import { useNavigate } from "react-router-dom";

const ModeSwitcher = () => {
    const { mode, toggleMode } = useMode();
    const navigate = useNavigate();
    const isStore = mode === 'store';

    const handleToggle = () => {
        toggleMode();
        // Navigate to the opposite mode's home page
        navigate(isStore ? '/' : '/store');
    };

    return (
        <div
            className="relative flex items-center bg-gray-100 rounded-full p-1 cursor-pointer select-none"
            onClick={handleToggle}
            style={{ width: '140px', height: '40px' }}
        >
            {/* Sliding Pill Background */}
            <motion.div
                initial={false}
                animate={{
                    left: isStore ? 'calc(100% - 70px)' : '4px',
                    background: isStore
                        ? 'linear-gradient(135deg, #10B981, #059669)'
                        : 'linear-gradient(135deg, #EAB308, #CA8A04)'
                }}
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
                className="absolute top-1 bottom-1 rounded-full shadow-md"
                style={{ width: '66px' }}
            />

            {/* Read Mode Button */}
            <div
                className="relative z-10 flex items-center justify-center gap-1.5 flex-1 h-full rounded-full transition-colors duration-300"
            >
                <BookOpen size={14} className={`transition-colors duration-300 ${!isStore ? 'text-white' : 'text-gray-400'}`} />
                <span className={`text-xs font-bold transition-colors duration-300 ${!isStore ? 'text-white' : 'text-gray-400'}`}>
                    Read
                </span>
            </div>

            {/* Store Mode Button */}
            <div
                className="relative z-10 flex items-center justify-center gap-1.5 flex-1 h-full rounded-full transition-colors duration-300"
            >
                <ShoppingBag size={14} className={`transition-colors duration-300 ${isStore ? 'text-white' : 'text-gray-400'}`} />
                <span className={`text-xs font-bold transition-colors duration-300 ${isStore ? 'text-white' : 'text-gray-400'}`}>
                    Store
                </span>
            </div>
        </div>
    );
};

export default ModeSwitcher;
