import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useMode } from "../../context/ModeContext";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";

const CartIcon = () => {
    const { cartItemCount } = useCart();
    const { isStoreMode } = useMode();
    const { user } = useAuth();

    if (!isStoreMode || user?.role === "admin") return null;

    return (
        <Link to="/store/cart">
            <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="relative p-2 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer"
            >
                <ShoppingCart size={22} className="text-emerald-600" />

                {/* Badge */}
                <AnimatePresence>
                    {cartItemCount > 0 && (
                        <motion.span
                            key="cart-badge"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center shadow-md"
                        >
                            {cartItemCount > 99 ? '99+' : cartItemCount}
                        </motion.span>
                    )}
                </AnimatePresence>
            </motion.div>
        </Link>
    );
};

export default CartIcon;
