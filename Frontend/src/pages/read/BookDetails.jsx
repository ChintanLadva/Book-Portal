import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, BookOpen, User, Calendar, Hash, Globe, Building2, Barcode, Star, ArrowLeft, Loader2, Pencil, Trash2, FileText, BookmarkPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import BookReader from "../../components/read/BookReader";
import Swal from "sweetalert2";

const API_URL = "http://localhost:5000/api";
const API_BASE = "http://localhost:5000";

const BookDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const location = useLocation();
    const [book, setBook] = useState(null);
    const [libraryRecord, setLibraryRecord] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [hoverRating, setHoverRating] = useState(0);
    const [suggestions, setSuggestions] = useState([]);
    const [showReader, setShowReader] = useState(false);
    const readerRef = useRef(null);

    const handlePageChange = async (lastPage, totalPages) => {
        if (!user || !lastPage || !totalPages) return;
        try {
            await fetch(`${API_BASE}/api/users/library/progress`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${user.token}`,
                },
                body: JSON.stringify({ bookId: id, lastPage, totalPages }),
            });
        } catch (err) {
            console.error("Failed to update progress:", err);
        }
    };

    const handleAddToLibrary = async (status = 'reading') => {
        if (!user) {
            Swal.fire({ title: 'Sign In Required', text: `Please log in to add books to your ${status}!`, icon: 'info', confirmButtonColor: '#d4a843' });
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/api/users/library`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}`,
                },
                body: JSON.stringify({ bookId: id, status }),
            });

            if (res.ok) {
                Swal.fire({ title: 'Success!', text: `Book added to your ${status}!`, icon: 'success', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000, timerProgressBar: true });
                // Re-fetch record to update UI status
                const libRes = await fetch(`${API_BASE}/api/users/library`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                if (libRes.ok) {
                    const libData = await libRes.json();
                    const record = libData.find(item => (item.bookId?._id || item.bookId) === id);
                    setLibraryRecord(record);
                }
            } else {
                const data = await res.json();
                throw new Error(data.message || 'Something went wrong');
            }
        } catch (err) {
            Swal.fire({ title: 'Error', text: err.message, icon: 'error', confirmButtonColor: '#d4a843' });
        }
    };

    const handleRemoveFromLibrary = async () => {
        try {
            const res = await fetch(`${API_BASE}/api/users/library/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            });

            if (res.ok) {
                Swal.fire({ title: 'Removed!', text: 'Book removed from your library.', icon: 'success', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000, timerProgressBar: true });
                setLibraryRecord(null);
            } else {
                const data = await res.json();
                throw new Error(data.message || 'Something went wrong');
            }
        } catch (err) {
            Swal.fire({ title: 'Error', text: err.message, icon: 'error', confirmButtonColor: '#d4a843' });
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // Fetch book details
                const bookRes = await fetch(`${API_URL}/books/${id}`);
                if (!bookRes.ok) throw new Error("Book not found");
                const bookData = await bookRes.json();
                setBook(bookData);

                // Fetch user library record if logged in
                if (user) {
                    const libRes = await fetch(`${API_BASE}/api/users/library`, {
                        headers: { Authorization: `Bearer ${user.token}` }
                    });
                    if (libRes.ok) {
                        const libData = await libRes.json();
                        const record = libData.find(item => (item.bookId?._id || item.bookId) === id);
                        setLibraryRecord(record);

                        // Auto open reader if state passed
                        if (location.state?.openReader) {
                            setShowReader(true);
                            setTimeout(() => {
                                readerRef.current?.scrollIntoView({ behavior: "smooth" });
                            }, 500);
                        }
                    }
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id, user, location.state]);

    // Fetch suggested books in Read Mode
    useEffect(() => {
        const fetchSuggestions = async () => {
            if (!book) return;
            try {
                const suggestRes = await fetch(`${API_URL}/books?mode=read`);
                if (suggestRes.ok) {
                    const allBooks = await suggestRes.json();
                    
                    // Filter out the current book
                    const otherBooks = allBooks.filter((b) => b._id !== id);

                    // Score other books based on genre and author matching
                    // Plus a pseudo-random tie-breaker based on current book ID to guarantee diversity
                    const scored = otherBooks.map((b) => {
                        let score = 0;
                        if (b.genre && book.genre && b.genre.toLowerCase() === book.genre.toLowerCase()) {
                            score += 10;
                        }
                        if (b.author && book.author && b.author.toLowerCase() === book.author.toLowerCase()) {
                            score += 5;
                        }

                        const idStr = (b._id || "").toString();
                        const currentIdStr = (book._id || "").toString();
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
                        .map((item) => item.book)
                        .slice(0, 5);

                    setSuggestions(sortedSuggestions);
                }
            } catch (err) {
                console.error("Failed to fetch suggestions:", err);
            }
        };

        fetchSuggestions();
    }, [book, id]);

    // Delete book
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
            const res = await fetch(`${API_URL}/books/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${user.token}` },
            });
            if (res.ok) {
                Swal.fire({ title: 'Deleted!', text: 'Book has been deleted.', icon: 'success', confirmButtonColor: '#d4a843' });
                window.location.href = "/books";
            }
        } catch (err) {
            console.error("Failed to delete book:", err);
        }
    };

    // Rate book
    const handleRate = async (starIdx) => {
        if (!user || user.role === 'admin') return;

        try {
            const res = await fetch(`${API_URL}/books/${id}/rate`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${user.token}`,
                },
                body: JSON.stringify({ rating: starIdx }),
            });
            const data = await res.json();
            if (res.ok) {
                setBook(prev => ({
                    ...prev,
                    rating: data.rating,
                    ratings: Array.from({ length: data.ratingsCount })
                }));
            } else {
                Swal.fire({ icon: 'error', title: 'Rating Failed', text: data.message, confirmButtonColor: '#d4a843' });
            }
        } catch (err) {
            console.error("Failed to rate book:", err);
        }
    };


    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-golden animate-spin" />
            </div>
        );
    }

    if (error || !book) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
                <BookOpen size={64} className="text-gray-200 mb-4" />
                <h2 className="text-2xl font-bold text-[#2A3B4C] mb-2">Book Not Found</h2>
                <p className="text-gray-500 mb-6">The requested book could not be found.</p>
                <Link to="/books" className="flex items-center gap-2 text-golden-dark font-bold hover:text-golden transition-colors">
                    <ArrowLeft size={18} /> Back to Books
                </Link>
            </div>
        );
    }

    const coverSrc = book.coverImage ? (book.coverImage.startsWith('http') ? book.coverImage : `${API_BASE}${book.coverImage}`) : null;

    const details = [
        { icon: Barcode, label: "ISBN", value: book.isbn },
        { icon: Building2, label: "Publisher", value: book.publisher },
        { icon: Calendar, label: "Published Year", value: book.publishedYear },
        { icon: Hash, label: "Pages", value: book.pages },
        { icon: Globe, label: "Language", value: book.language },
    ].filter((d) => d.value);

    return (
        <div className="min-h-screen bg-white p-6 lg:p-12 font-sans">
            <div className="max-w-7xl mx-auto w-full">
                {/* Back Link */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <Link to="/books" className="inline-flex items-center gap-2 text-gray-500 hover:text-golden-dark font-medium text-sm transition-colors mb-8">
                        <ArrowLeft size={16} /> Back to Books
                    </Link>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {/* Cover Image */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="md:col-span-1"
                    >
                        <div className="group relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl overflow-hidden shadow-lg border border-gray-100">
                            {coverSrc ? (
                                <img
                                    src={coverSrc}
                                    alt={book.title}
                                    className="w-full h-auto object-contain"
                                />
                            ) : (
                                <div className="w-full h-80 flex flex-col items-center justify-center text-gray-300">
                                    <BookOpen size={64} strokeWidth={1} />
                                    <span className="text-sm mt-3 font-medium">No Cover Available</span>
                                </div>
                            )}

                            {/* Floating Library Icons */}
                            {user?.role !== 'admin' && (
                                <div className="absolute top-4 right-4 flex flex-col gap-2.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">

                                    <button
                                        onClick={() => !['reading', 'completed'].includes(libraryRecord?.status) && handleAddToLibrary('wishlist')}
                                        disabled={['reading', 'completed'].includes(libraryRecord?.status)}
                                        className={`p-2 rounded-full shadow-lg backdrop-blur-lg border transition-all ${['reading', 'completed'].includes(libraryRecord?.status)
                                            ? "bg-gray-100 border-gray-200 text-gray-400 opacity-60 cursor-not-allowed"
                                            : `active:scale-90 cursor-pointer ${libraryRecord?.status === 'wishlist' ? "bg-golden border-golden/50 text-white" : "bg-white/20 border-white/30 text-white ring-1 ring-black/5"}`
                                            }`}
                                        title={['reading', 'completed'].includes(libraryRecord?.status) ? "Already in Library" : libraryRecord?.status === 'wishlist' ? "Wishlisted" : "Add to Wishlist"}
                                    >
                                        <BookmarkPlus size={15} className={`${libraryRecord?.status === 'wishlist' ? "fill-current" : "text-golden-dark/60"}`} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Admin Actions */}
                        {user?.role === 'admin' && (
                            <div className="mt-4 flex gap-3">
                                <Link
                                    to="/books"
                                    state={{ editBookId: book._id }}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black text-sm font-bold rounded-xl shadow-md shadow-golden/20 hover:shadow-golden/30 transition-all"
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

                        {/* Action Buttons */}
                        <div className="flex gap-3 mt-4">
                            {book.pdfFile && (
                                <button
                                    onClick={() => {
                                        setShowReader(!showReader);
                                        if (!showReader) {
                                            setTimeout(() => {
                                                readerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                                            }, 100);
                                        }
                                    }}
                                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer ${showReader
                                        ? "bg-gray-100 text-gray-600 shadow-none hover:bg-gray-200"
                                        : "bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black shadow-golden/20"
                                        }`}
                                >
                                    <BookOpen size={16} />
                                    {showReader ? "Close Book" : "Read Book"}
                                </button>
                            )}

                            <button
                                onClick={() => {
                                    if (['reading', 'completed'].includes(libraryRecord?.status)) {
                                        handleRemoveFromLibrary();
                                    } else {
                                        handleAddToLibrary('reading');
                                    }
                                }}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 text-[#2A3B4C] text-sm font-bold rounded-xl shadow-sm transition-all active:scale-95 cursor-pointer hover:bg-gray-50`}
                            >
                                <Heart size={16} className={['reading', 'completed'].includes(libraryRecord?.status) ? "fill-current text-red-500" : "text-red-400"} />
                                {['reading', 'completed'].includes(libraryRecord?.status) ? "In Library" : "Add to Library"}
                            </button>
                        </div>

                    </motion.div>

                    {/* Book Details */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="md:col-span-2"
                    >
                        {/* Genre Badge */}
                        {book.genre && (
                            <div className="flex items-center gap-2 mb-4">
                                <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-golden/10 text-golden-dark px-3 py-1 rounded-full">
                                    {book.genre}
                                </span>
                                {libraryRecord && (
                                    <span className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full ${libraryRecord.status === 'reading' ? 'bg-blue-100 text-blue-700' :
                                        libraryRecord.status === 'completed' ? 'bg-green-100 text-green-700' :
                                            'bg-orange-100 text-orange-700'
                                        }`}>
                                        {libraryRecord.status}
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Title */}
                        <h1 className="text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding leading-tight">
                            {book.title}
                        </h1>

                        {/* Author */}
                        <div className="flex items-center gap-2 mt-3">
                            <User size={16} className="text-golden-dark" />
                            <span className="text-lg text-gray-600 font-medium">{book.author}</span>
                        </div>

                        {/* Rating */}
                        <div className="flex items-center gap-1.5 mt-3">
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
                            <span className="text-sm text-gray-500 font-medium ml-2">
                                {book.rating ? `${book.rating.toFixed(1)}/5 (${book.ratings?.length || 0} reviews)` : "Not Rated"}
                            </span>
                        </div>

                        {/* Description */}
                        {book.description && (
                            <div className="mt-6">
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
                                <p className="text-gray-600 leading-relaxed whitespace-pre-line">{book.description}</p>
                            </div>
                        )}

                        {/* Details Grid */}
                        {details.length > 0 && (
                            <div className="mt-8">
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Book Details</h3>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {details.map((detail, idx) => (
                                        <div key={idx} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                            <div className="flex items-center gap-2 mb-1.5">
                                                <detail.icon size={14} className="text-golden-dark" />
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

                {/* Suggestions Section */}
                {suggestions.length > 0 && (
                    <div className="border-t border-gray-100 pt-12 mt-12">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-[#2A3B4C] libre-baskerville-branding">
                                You May Also Like
                            </h3>
                            <Link 
                                to="/books" 
                                className="text-sm font-bold text-golden hover:text-golden-dark transition-colors flex items-center gap-1.5"
                            >
                                See All Books
                                <span className="text-xs">→</span>
                            </Link>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                            {suggestions.map((item) => {
                                const coverSrc = item.coverImage
                                    ? (item.coverImage.startsWith('http') ? item.coverImage : `${API_BASE}${item.coverImage}`)
                                    : null;
                                return (
                                    <Link 
                                        to={`/books/${item._id}`} 
                                        key={item._id}
                                        className="block group"
                                    >
                                        <motion.div
                                            whileHover={{ y: -8 }}
                                            className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md"
                                        >
                                            <div className="relative h-56 w-full bg-gray-50 overflow-hidden">
                                                {coverSrc ? (
                                                    <img
                                                        src={coverSrc}
                                                        alt={item.title}
                                                        className="w-full h-full object-fill transition-transform duration-500 group-hover:scale-105"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 bg-gray-50">
                                                        <BookOpen size={28} strokeWidth={1.5} />
                                                        <span className="text-[10px] mt-1 font-medium">No Cover</span>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="p-3">
                                                <h3 className="text-sm font-bold text-[#2A3B4C] line-clamp-1 group-hover:text-golden-dark transition-colors">
                                                    {item.title}
                                                </h3>
                                                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{item.author}</p>
                                                
                                                {/* Rating and Genre */}
                                                <div className="flex items-center justify-between gap-1 mt-2.5 pt-2.5 border-t border-gray-50">
                                                    {item.rating > 0 ? (
                                                        <div className="flex items-center gap-1">
                                                            <Star size={12} className="text-yellow-400 fill-yellow-400" />
                                                            <span className="text-xs font-bold text-gray-600">{item.rating.toFixed(1)}</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-[10px] text-gray-400 font-medium">Not rated</span>
                                                    )}
                                                    {item.genre && (
                                                        <span className="text-[10px] font-bold text-golden-dark bg-golden/5 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                                            {item.genre}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Inline Book Reader */}
                {showReader && book.pdfFile && (
                    <motion.div
                        ref={readerRef}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="mt-8 py-6"
                    >
                        <BookReader
                            pdfUrl={book.pdfFile.startsWith('http') ? book.pdfFile : `${API_BASE}${book.pdfFile}`}
                            onClose={() => setShowReader(false)}
                            initialPage={libraryRecord?.lastPage ? libraryRecord.lastPage - 1 : 0}
                            onPageChange={handlePageChange}
                            user={user}
                        />
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default BookDetails;
