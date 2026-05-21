import React, { useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, Check, Star, Package, Pencil, Trash2 } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Swal from "sweetalert2";

const StoreBookCard = ({ book, onEdit, onDelete, isAdmin }) => {
    const { addToCart, cart } = useCart();
    const { user } = useAuth();
    const [adding, setAdding] = useState(false);

    const isInCart = cart?.items?.some(item => item.book?._id === book._id);
    const discount = book.mrp > book.price ? Math.round((1 - book.price / book.mrp) * 100) : 0;
    const inStock = book.stock > 0;

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            Swal.fire({
                icon: 'warning',
                title: 'Login Required',
                text: 'Please login to add items to cart',
                confirmButtonColor: '#10B981'
            });
            return;
        }

        if (isInCart) return;

        setAdding(true);
        try {
            await addToCart(book._id);
            Swal.fire({
                icon: 'success',
                title: 'Added to Cart!',
                text: `"${book.title}" added to your cart`,
                timer: 1500,
                showConfirmButton: false
            });
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Failed',
                text: error.message || 'Failed to add to cart'
            });
        } finally {
            setAdding(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -6 }}
            transition={{ duration: 0.3 }}
            className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 overflow-hidden transition-all duration-300"
        >
            {/* Discount Badge */}
            {discount > 0 && (
                <div className="absolute top-3 left-3 z-10 bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
                    {discount}% OFF
                </div>
            )}

            {/* Stock Badge */}
            {!inStock && (
                <div className="absolute top-3 right-3 z-10 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
                    Out of Stock
                </div>
            )}

            {/* Cover Image */}
            <Link to={`/store/books/${book._id}`}>
                <div className="relative overflow-hidden h-56 bg-gradient-to-br from-gray-50 to-gray-100">
                    {book.coverImage ? (
                        <img
                            src={book.coverImage.startsWith('http') ? book.coverImage : `http://localhost:5000${book.coverImage}`}
                            alt={book.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <Package size={48} className="text-gray-300" />
                        </div>
                    )}
                    {/* Admin Edit Button */}
                    {isAdmin && onEdit && (
                        <button
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(book); }}
                            className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm text-gray-600 hover:text-emerald-600 hover:bg-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer z-10"
                            title="Edit Book"
                        >
                            <Pencil size={14} />
                        </button>
                    )}

                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                </div>
            </Link>

            {/* Content */}
            <div className="p-4">
                <Link to={`/store/books/${book._id}`}>
                    <h3 className="font-bold text-gray-800 text-sm line-clamp-1 group-hover:text-emerald-600 transition-colors">
                        {book.title}
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{book.author}</p>
                </Link>

                {/* Rating */}
                {book.rating > 0 && (
                    <div className="flex items-center gap-1 mt-2">
                        <Star size={12} className="text-amber-400 fill-amber-400" />
                        <span className="text-xs font-semibold text-gray-600">{book.rating.toFixed(1)}</span>
                    </div>
                )}

                {/* Price Section */}
                <div className="flex items-end gap-2 mt-3">
                    <span className="text-lg font-black text-emerald-600">₹{book.price}</span>
                    {book.mrp > book.price && (
                        <span className="text-sm text-gray-400 line-through">₹{book.mrp}</span>
                    )}
                </div>

                {/* Stock Indicator */}
                {inStock && book.stock <= 5 && (
                    <p className="text-xs text-orange-500 font-medium mt-1">Only {book.stock} left!</p>
                )}

                {/* Add to Cart Button */}
                <motion.button
                    whileHover={{ scale: inStock && !isInCart ? 1.02 : 1 }}
                    whileTap={{ scale: inStock && !isInCart ? 0.98 : 1 }}
                    onClick={handleAddToCart}
                    disabled={!inStock || adding}
                    className={`w-full mt-3 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300
                        ${isInCart
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 cursor-default'
                            : inStock
                                ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md hover:shadow-emerald-500/20'
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                >
                    {isInCart ? (
                        <><Check size={16} /> In Cart</>
                    ) : adding ? (
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity }}
                            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                        />
                    ) : (
                        <><ShoppingCart size={16} /> {inStock ? 'Add to Cart' : 'Out of Stock'}</>
                    )}
                </motion.button>

                {/* Admin Actions (Card Bottom) */}
                {isAdmin && (
                    <div className="mt-3 flex gap-2">
                        {onEdit && (
                            <button
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(book); }}
                                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-600 text-xs font-bold rounded-lg hover:bg-emerald-100 transition-all cursor-pointer"
                            >
                                <Pencil size={13} />
                                Edit
                            </button>
                        )}
                        {onDelete && (
                            <button
                                onClick={async (e) => { e.preventDefault(); e.stopPropagation(); onDelete(book._id); }}
                                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition-all cursor-pointer"
                            >
                                <Trash2 size={13} />
                                Delete
                            </button>
                        )}
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default StoreBookCard;
