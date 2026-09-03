import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, User, Calendar, Hash, Globe, Building2, Barcode, Star, ArrowLeft, Loader2, ShoppingBag, Check, Package, Pencil, Trash2, IndianRupee } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import Swal from "sweetalert2";

const API_URL = "http://localhost:5000/api";
const API_BASE = "http://localhost:5000";

const StoreBookDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const { addToCart, cart } = useCart();
    const isAdminUser = user?.role === 'admin';
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [hoverRating, setHoverRating] = useState(0);
    const [adding, setAdding] = useState(false);
    const [suggestions, setSuggestions] = useState([]);

    const isInCart = cart?.items?.some(item => item.book?._id === id);

    useEffect(() => {
        const fetchBook = async () => {
            try {
                setLoading(true);
                const res = await fetch(`${API_URL}/books/${id}?mode=store`);
                if (!res.ok) throw new Error("Book not found");
                const data = await res.json();
                setBook(data);

                // Fetch other store books for suggestions
                const suggestRes = await fetch(`${API_URL}/books?mode=store`);
                if (suggestRes.ok) {
                    const allBooks = await suggestRes.json();
                    const filtered = allBooks.filter(b => b._id !== id);

                    // Score matching: genre match gets 10 points, author match gets 5 points
                    // Plus a pseudo-random tie-breaker based on current book ID to guarantee diversity
                    const scored = filtered.map(b => {
                        let score = 0;
                        if (b.genre && data.genre && b.genre.toLowerCase() === data.genre.toLowerCase()) score += 10;
                        if (b.author && data.author && b.author.toLowerCase() === data.author.toLowerCase()) score += 5;
                        
                        const idStr = (b._id || "").toString();
                        const currentIdStr = (data._id || "").toString();
                        let hash = 0;
                        const combinedStr = idStr + currentIdStr;
                        for (let i = 0; i < combinedStr.length; i++) {
                            hash = (hash << 5) - hash + combinedStr.charCodeAt(i);
                            hash |= 0;
                        }
                        const randomFactor = Math.abs(hash % 100) / 50; // value between 0 and 2
                        
                        return { book: b, finalScore: score + randomFactor };
                    });

                    // Sort by highest final score, and limit to 5
                    const sortedSuggestions = scored
                        .sort((a, b) => b.finalScore - a.finalScore)
                        .map(item => item.book)
                        .slice(0, 5);

                    setSuggestions(sortedSuggestions);
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchBook();
    }, [id]);

    const handleAddToCart = async () => {
        if (!user) {
            Swal.fire({ icon: 'warning', title: 'Login Required', text: 'Please login to add items to cart', confirmButtonColor: '#10B981' });
            return;
        }
        if (isAdminUser) {
            Swal.fire({ icon: 'info', title: 'Admin Restriction', text: 'Admin accounts cannot purchase books. Please use a regular account.', confirmButtonColor: '#10B981' });
            return;
        }
        if (isInCart) return;

        setAdding(true);
        try {
            await addToCart(book._id);
            Swal.fire({ icon: 'success', title: 'Added to Cart!', text: `"${book.title}" added to your cart`, timer: 1500, showConfirmButton: false });
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Failed', text: error.message || 'Failed to add to cart' });
        } finally {
            setAdding(false);
        }
    };

    const handleDelete = async () => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: 'This book will be permanently deleted!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete it!'
        });
        if (!result.isConfirmed) return;
        try {
            const res = await fetch(`${API_URL}/books/${id}?mode=store`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${user.token}` },
            });
            if (res.ok) {
                Swal.fire({ title: 'Deleted!', text: 'Book has been deleted.', icon: 'success', confirmButtonColor: '#10B981' });
                window.location.href = "/store/books";
            }
        } catch (err) {
            console.error("Failed to delete book:", err);
        }
    };

    const handleRate = async (starIdx) => {
        if (!user || user.role === 'admin') return;
        try {
            const res = await fetch(`${API_URL}/books/${id}/rate`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${user.token}`,
                },
                body: JSON.stringify({ rating: starIdx, mode: 'store' }),
            });
            const data = await res.json();
            if (res.ok) {
                setBook(prev => ({
                    ...prev,
                    rating: data.rating,
                    ratings: Array.from({ length: data.ratingsCount })
                }));
            } else {
                Swal.fire({ icon: 'error', title: 'Rating Failed', text: data.message, confirmButtonColor: '#10B981' });
            }
        } catch (err) {
            console.error("Failed to rate book:", err);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
            </div>
        );
    }

    if (error || !book) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
                <Package size={64} className="text-gray-200 mb-4" />
                <h2 className="text-2xl font-bold text-[#2A3B4C] mb-2">Book Not Found</h2>
                <p className="text-gray-500 mb-6">The requested book could not be found in store.</p>
                <Link to="/store/books" className="flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-500 transition-colors">
                    <ArrowLeft size={18} /> Back to Store
                </Link>
            </div>
        );
    }

    const coverSrc = book.coverImage ? (book.coverImage.startsWith('http') ? book.coverImage : `${API_BASE}${book.coverImage}`) : null;
    const discount = book.mrp > book.price ? Math.round((1 - book.price / book.mrp) * 100) : 0;
    const discountAmount = book.mrp > book.price ? book.mrp - book.price : 0;
    const inStock = book.stock > 0;

    const details = [
        { icon: Barcode, label: "ISBN", value: book.isbn },
        { icon: Building2, label: "Publisher", value: book.publisher },
        { icon: Calendar, label: "Published Year", value: book.publishedYear },
        { icon: Hash, label: "Total Pages", value: book.pages },
        { icon: Globe, label: "Language", value: book.language },
    ].filter((d) => d.value);

    return (
        <div className="min-h-screen bg-white p-6 lg:p-12 font-sans">
            <div className="max-w-7xl mx-auto w-full">
                {/* Back Link */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <Link to="/store/books" className="inline-flex items-center gap-2 text-gray-500 hover:text-emerald-600 font-medium text-sm transition-colors mb-8">
                        <ArrowLeft size={16} /> Back to Store
                    </Link>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {/* Left: Cover Image */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="md:col-span-1"
                    >
                        <div className="relative">
                            {coverSrc ? (
                                <img
                                    src={coverSrc}
                                    alt={book.title}
                                    className="w-full h-auto object-contain rounded-lg"
                                />
                            ) : (
                                <div className="w-full h-96 flex flex-col items-center justify-center text-gray-300 bg-gray-50 rounded-lg">
                                    <Package size={64} strokeWidth={1} />
                                    <span className="text-sm mt-3 font-medium">No Cover Available</span>
                                </div>
                            )}

                            {/* Stock Badge */}
                            {!inStock && (
                                <div className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                                    Out of Stock
                                </div>
                            )}
                        </div>

                        {/* Admin Actions */}
                        {user?.role === 'admin' && (
                            <div className="mt-4 flex gap-3">
                                <Link
                                    to="/store/books"
                                    state={{ editBookId: book._id }}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-bold rounded-xl shadow-md shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all"
                                >
                                    <Pencil size={14} />
                                    Edit
                                </Link>
                                <button
                                    onClick={handleDelete}
                                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 text-sm font-bold rounded-xl hover:bg-red-100 transition-all cursor-pointer"
                                >
                                    <Trash2 size={14} />
                                    Delete
                                </button>
                            </div>
                        )}
                    </motion.div>

                    {/* Right: Book Info */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="md:col-span-2"
                    >
                        {/* Title Row with Badges */}
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <h1 className="text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding leading-tight">
                                    {book.title}
                                </h1>
                                <p className="text-lg text-emerald-600 font-medium mt-2">{book.author}</p>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                                {book.genre && (
                                    <span className="shrink-0 text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 px-3.5 py-1.5 rounded-full shadow-sm">
                                        {book.genre}
                                    </span>
                                )}
                                <span className={`shrink-0 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border shadow-sm
                                    ${inStock 
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                        : 'bg-red-50 text-red-700 border-red-200'
                                    }`}
                                >
                                    {inStock ? (book.stock <= 5 ? `Only ${book.stock} Left` : 'In Stock') : 'Out of Stock'}
                                </span>
                            </div>
                        </div>

                        {/* Rating */}
                        <div className="flex items-center gap-3 mt-4">
                            <div className="flex" onMouseLeave={() => setHoverRating(0)}>
                                {[1, 2, 3, 4, 5].map((star) => {
                                    const isInteractive = user && user.role !== 'admin';
                                    const displayRating = hoverRating || book.rating || 0;
                                    const isFull = star <= displayRating;
                                    const isHalf = !isFull && star - 0.5 <= displayRating;

                                    if (isHalf) {
                                        return (
                                            <div
                                                key={star}
                                                className={`relative ${isInteractive ? 'cursor-pointer hover:scale-110 transition-all' : ''}`}
                                                style={{ width: 22, height: 22 }}
                                                onMouseEnter={() => isInteractive && setHoverRating(star)}
                                                onClick={() => isInteractive && handleRate(star)}
                                            >
                                                <Star size={22} className="text-gray-200 absolute top-0 left-0" />
                                                <div className="absolute top-0 left-0 overflow-hidden h-full" style={{ width: '50%' }}>
                                                    <Star size={22} className="text-yellow-400 fill-yellow-400 absolute top-0 left-0 max-w-none" />
                                                </div>
                                            </div>
                                        );
                                    }

                                    return (
                                        <Star
                                            key={star}
                                            size={22}
                                            onMouseEnter={() => isInteractive && setHoverRating(star)}
                                            onClick={() => isInteractive && handleRate(star)}
                                            className={`transition-all ${isInteractive ? 'cursor-pointer hover:scale-110' : ''} ${isFull ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`}
                                        />
                                    );
                                })}
                            </div>
                            <span className="text-sm text-gray-500 font-medium">
                                {book.rating ? `${book.rating.toFixed(1)}/5 · ${book.ratings?.length || 0} reviews` : "Not Rated"}
                            </span>
                        </div>


                        {/* Divider */}
                        <div className="border-t border-gray-100 my-6"></div>

                        {/* Price Section */}
                        <div className="flex items-center gap-3 flex-wrap">
                            {book.mrp > book.price && (
                                <span className="text-lg text-gray-400 line-through whitespace-nowrap">MRP: ₹{book.mrp}</span>
                            )}
                            <span className="text-3xl font-black text-black whitespace-nowrap">₹ {book.price}</span>
                            {discountAmount > 0 && (
                                <span className="bg-[#A7F3D0] text-emerald-900 text-sm font-bold px-2.5 py-1 rounded-md whitespace-nowrap">
                                    ₹ {discountAmount} Off
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">(Incl. of all taxes)</p>


                        {/* Buttons — hidden for admin */}
                        {!isAdminUser && (
                        <div className="flex gap-4 mt-6 max-w-[400px]">
                            <motion.button
                                whileHover={{ scale: inStock && !isInCart ? 1.02 : 1 }}
                                whileTap={{ scale: inStock && !isInCart ? 0.98 : 1 }}
                                onClick={handleAddToCart}
                                disabled={!inStock || adding}
                                className={`flex-1 py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer border-2
                                    ${isInCart
                                        ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                        : inStock
                                            ? 'bg-white text-emerald-600 border-emerald-500 hover:bg-emerald-50'
                                            : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                                    }`}
                            >
                                {isInCart ? (
                                    <><Check size={18} /> Added to Bag</>
                                ) : adding ? (
                                    <Loader2 size={18} className="animate-spin" />
                                ) : (
                                    <><ShoppingBag size={18} /> {inStock ? 'Add to Bag' : 'Out of Stock'}</>
                                )}
                            </motion.button>

                            {inStock && (
                                <Link
                                    to={isInCart ? "/store/cart" : "#"}
                                    onClick={(e) => { if (!isInCart) { e.preventDefault(); handleAddToCart(); } }}
                                    className="flex-1 py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-md"
                                >
                                    Buy Now <ArrowLeft size={16} className="rotate-[135deg]" />
                                </Link>
                            )}
                        </div>
                        )}

                        {!isAdminUser && isInCart && (
                            <Link to="/store/cart" className="block text-center text-sm text-emerald-600 font-semibold mt-3 hover:underline">
                                Go to Cart →
                            </Link>
                        )}

                        {/* Description */}
                        {book.description && (
                            <div className="mt-8">
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
                                <p className="text-gray-600 leading-relaxed whitespace-pre-line">{book.description}</p>
                            </div>
                        )}

                        {/* Details Grid */}
                        {details.length > 0 && (
                            <div className="mt-8">
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Book Details</h3>
                                <div className="grid grid-cols-5 gap-4">
                                    {details.map((detail, idx) => (
                                        <div key={idx} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                            <div className="flex items-center gap-2 mb-1.5">
                                                <detail.icon size={14} className="text-emerald-600" />
                                                <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{detail.label}</span>
                                            </div>
                                            <p className="text-sm font-bold text-[#2A3B4C]">{detail.value}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>

                {/* Suggested Books Section */}
                {suggestions.length > 0 && (
                    <div className="mt-16 pt-10 border-t border-gray-100">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-[#2A3B4C] libre-baskerville-branding">You May Also Like</h3>
                            <Link 
                                to="/store/books" 
                                className="text-sm font-bold text-emerald-600 hover:text-emerald-700 transition-colors flex items-center gap-1.5"
                            >
                                See All Books
                                <span className="text-xs">→</span>
                            </Link>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
                            {suggestions.map((sBook) => {
                                const sCoverSrc = sBook.coverImage ? (sBook.coverImage.startsWith('http') ? sBook.coverImage : `${API_BASE}${sBook.coverImage}`) : null;
                                return (
                                    <Link
                                        key={sBook._id}
                                        to={`/store/books/${sBook._id}`}
                                        className="group relative bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 overflow-hidden transition-all duration-300 flex flex-col w-full"
                                    >
                                        {/* Cover Image */}
                                        <div className="relative overflow-hidden h-56 w-full bg-gray-50">
                                            {sCoverSrc ? (
                                                <img
                                                    src={sCoverSrc}
                                                    alt={sBook.title}
                                                    className="w-full h-full object-fill group-hover:scale-105 transition-transform duration-500"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <Package size={32} className="text-gray-300" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="p-3.5 flex flex-col gap-1 flex-1">
                                            <div className="flex items-center justify-between gap-1">
                                                <h4 className="font-bold text-black text-sm line-clamp-1 group-hover:text-emerald-600 transition-colors">
                                                    {sBook.title}
                                                </h4>
                                                {sBook.rating > 0 && (
                                                    <div className="flex items-center gap-0.5 shrink-0 bg-amber-50 px-1.5 py-0.5 rounded-md">
                                                        <Star size={10} className="text-amber-400 fill-amber-400" />
                                                        <span className="text-[10px] font-semibold text-amber-700">{sBook.rating.toFixed(1)}</span>
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500 line-clamp-1">{sBook.author}</p>

                                            {/* Price Section */}
                                            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                                                {sBook.mrp > sBook.price && (
                                                    <span className="text-xs text-gray-400 line-through whitespace-nowrap">₹ {sBook.mrp}</span>
                                                )}
                                                <span className="text-sm font-bold text-black whitespace-nowrap">₹ {sBook.price}</span>
                                                {sBook.mrp > sBook.price && (
                                                    <span className="text-[10px] bg-emerald-100 text-emerald-950 font-semibold px-1 rounded-md whitespace-nowrap">
                                                        -{Math.round((1 - sBook.price / sBook.mrp) * 100)}%
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StoreBookDetails;
