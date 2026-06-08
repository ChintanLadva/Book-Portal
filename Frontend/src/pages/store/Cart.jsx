import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, ArrowLeft, Trash2, Plus, Minus, Package, ShieldCheck, Clock } from "lucide-react";
import { useCart } from "../../context/CartContext";
import Swal from "sweetalert2";

const Cart = () => {
    const { cart, loading, cartItemCount, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
    const navigate = useNavigate();
    
    // Add shipping calculation logic
    const shipping = cartTotal > 499 ? 0 : (cartTotal > 0 ? 40 : 0);
    const finalTotal = cartTotal + shipping;

    const handleUpdateQuantity = async (bookId, currentQty, change, stock) => {
        const newQty = currentQty + change;
        if (newQty < 1) return;
        if (stock && newQty > stock) {
            Swal.fire({
                icon: 'warning',
                title: 'Stock Limit Reached',
                text: 'Cannot add more of this item.',
                confirmButtonColor: '#10B981'
            });
            return;
        }
        await updateQuantity(bookId, newQty);
    };

    const handleRemove = async (bookId) => {
        Swal.fire({
            title: 'Remove item?',
            text: "Are you sure you want to remove this from your cart?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#9ca3af',
            confirmButtonText: 'Yes, remove it!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                await removeFromCart(bookId);
            }
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center p-6 lg:p-12 font-sans">
                <div className="flex flex-col items-center">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full mb-4"></motion.div>
                    <p className="text-gray-500 font-medium">Loading your cart...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white p-6 lg:p-12 font-sans">
            <div className="max-w-7xl mx-auto">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                        <h1 className="text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding">
                            Your Cart
                        </h1>
                        <p className="text-gray-500 mt-1 font-medium text-sm">
                            {cartItemCount} {cartItemCount === 1 ? 'item' : 'items'} in your bag
                        </p>
                    </motion.div>
                    {cartItemCount > 0 && (
                        <motion.button
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
                            onClick={clearCart}
                            className="text-sm font-semibold text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1.5"
                        >
                            <Trash2 size={16} /> Clear Cart
                        </motion.button>
                    )}
                </div>

                {cartItemCount === 0 ? (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-3xl p-12 shadow-sm border border-gray-100 text-center max-w-2xl mx-auto mt-12"
                    >
                        <div className="w-32 h-32 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <ShoppingBag size={48} className="text-emerald-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">Your cart is empty</h2>
                        <p className="text-gray-500 mb-8 max-w-md mx-auto">Looks like you haven't added any books yet. Explore our collection and find your next great read!</p>
                        <Link 
                            to="/store/books" 
                            className="inline-flex items-center gap-2 bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20"
                        >
                            <ArrowLeft size={20} />
                            Start Shopping
                        </Link>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Cart Items */}
                        <div className="lg:col-span-8 space-y-4">
                            <AnimatePresence>
                                {cart?.items?.map((item) => {
                                    const book = item.book;
                                    if (!book) return null;
                                    const coverImg = book.coverImage ? (book.coverImage.startsWith('http') ? book.coverImage : `http://localhost:5000${book.coverImage}`) : null;
                                    const discount = book.mrp > book.price ? Math.round((1 - book.price / book.mrp) * 100) : 0;
                                    
                                    return (
                                        <motion.div 
                                            key={book._id}
                                            layout
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                                            className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-5 hover:shadow-md transition-shadow group relative overflow-hidden"
                                        >
                                            {/* Discount Badge */}
                                            {discount > 0 && (
                                                <div className="absolute top-3 left-3 sm:hidden z-10 bg-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded shadow-sm">
                                                    {discount}% OFF
                                                </div>
                                            )}

                                            {/* Book Image */}
                                            <Link to={`/store/books/${book._id}`} className="shrink-0 relative w-full sm:w-32 h-48 sm:h-40 rounded-xl overflow-hidden bg-gray-50 block">
                                                {coverImg ? (
                                                    <img src={coverImg} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Package size={32} className="text-gray-300" />
                                                    </div>
                                                )}
                                                {discount > 0 && (
                                                    <div className="hidden sm:block absolute top-2 left-2 z-10 bg-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded shadow-sm">
                                                        {discount}% OFF
                                                    </div>
                                                )}
                                            </Link>

                                            {/* Book Details */}
                                            <div className="flex-1 flex flex-col">
                                                <div className="flex justify-between items-start gap-4">
                                                    <div>
                                                        <Link to={`/store/books/${book._id}`}>
                                                            <h3 className="font-bold text-gray-900 text-lg hover:text-emerald-600 transition-colors line-clamp-2">{book.title}</h3>
                                                        </Link>
                                                        <p className="text-sm text-gray-500 mt-1">{book.author}</p>
                                                    </div>
                                                    <div className="text-right shrink-0">
                                                        <div className="font-black text-lg text-emerald-600">₹{book.price}</div>
                                                        {book.mrp > book.price && (
                                                            <div className="text-sm text-gray-400 line-through">₹{book.mrp}</div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-50 sm:border-0 sm:pt-0">
                                                    {/* Quantity Control */}
                                                    <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1 border border-gray-200 mt-2 sm:mt-0">
                                                        <button 
                                                            onClick={() => handleUpdateQuantity(book._id, item.quantity, -1, book.stock)}
                                                            disabled={item.quantity <= 1}
                                                            className="w-8 h-8 flex items-center justify-center rounded-md bg-white text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-gray-600 transition-colors shadow-sm"
                                                        >
                                                            <Minus size={16} />
                                                        </button>
                                                        <span className="w-6 text-center font-bold text-sm text-gray-700">{item.quantity}</span>
                                                        <button 
                                                            onClick={() => handleUpdateQuantity(book._id, item.quantity, 1, book.stock)}
                                                            disabled={book.stock && item.quantity >= book.stock}
                                                            className="w-8 h-8 flex items-center justify-center rounded-md bg-white text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-gray-600 transition-colors shadow-sm"
                                                        >
                                                            <Plus size={16} />
                                                        </button>
                                                    </div>

                                                    {/* Actions */}
                                                    <button 
                                                        onClick={() => handleRemove(book._id)}
                                                        className="text-gray-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-1.5 text-sm font-semibold mt-2 sm:mt-0"
                                                    >
                                                        <Trash2 size={16} />
                                                        <span className="hidden sm:inline">Remove</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-4">
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 sticky top-28">
                                <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
                                
                                <div className="space-y-4 mb-6 text-sm text-gray-600">
                                    <div className="flex justify-between">
                                        <span>Subtotal ({cartItemCount} items)</span>
                                        <span className="font-semibold text-gray-900">₹{cartTotal}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="flex items-center gap-1.5"><Package size={14} /> Shipping Fee</span>
                                        {shipping === 0 ? (
                                            <span className="font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-xs uppercase tracking-wider">Free</span>
                                        ) : (
                                            <span className="font-semibold text-gray-900">₹{shipping}</span>
                                        )}
                                    </div>
                                    
                                    {/* Progress to free shipping */}
                                    {shipping > 0 && cartTotal < 499 && (
                                        <div className="pt-2">
                                            <div className="flex justify-between text-xs mb-1.5">
                                                <span className="text-gray-500">Add <span className="font-bold text-emerald-600">₹{499 - cartTotal}</span> for Free Shipping</span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                                                <div className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${Math.min((cartTotal / 499) * 100, 100)}%` }}></div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="border-t border-gray-100 pt-4 mb-8">
                                    <div className="flex justify-between items-end">
                                        <span className="text-gray-900 font-bold">Total</span>
                                        <div className="text-right">
                                            <span className="text-3xl font-black text-gray-900">₹{finalTotal}</span>
                                            <p className="text-xs text-gray-500 mt-0.5">Inclusive of all taxes</p>
                                        </div>
                                    </div>
                                </div>

                                <button 
                                    onClick={() => navigate('/store/checkout')}
                                    className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 group"
                                >
                                    Proceed to Checkout
                                    <ArrowLeft size={20} className="rotate-180 group-hover:translate-x-1 transition-transform" />
                                </button>

                                {/* Trust Badges */}
                                <div className="mt-8 grid grid-cols-2 gap-4">
                                    <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-xl text-center border border-gray-100">
                                        <ShieldCheck size={24} className="text-emerald-600 mb-2" />
                                        <span className="text-xs font-semibold text-gray-600">Secure<br/>Payments</span>
                                    </div>
                                    <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-xl text-center border border-gray-100">
                                        <Clock size={24} className="text-blue-600 mb-2" />
                                        <span className="text-xs font-semibold text-gray-600">Fast<br/>Delivery</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;
