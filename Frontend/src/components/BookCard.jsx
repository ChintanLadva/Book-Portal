import React from 'react';
import { Bookmark, BookOpen, User, Pencil, Trash2, Star, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

const API_BASE = "http://localhost:5000";

const BookCard = ({ book, onEdit, onDelete, isAdmin, showNewBadge = false }) => {
    const { user } = useAuth();
    const coverSrc = book.coverImage
        ? (book.coverImage.startsWith('http') ? book.coverImage : `${API_BASE}${book.coverImage}`)
        : null;

    const handleAddToLibrary = async (e, status = 'reading') => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            Swal.fire({
                title: 'Sign In Required',
                text: `Please log in to add books to your ${status}!`,
                icon: 'info',
                confirmButtonColor: '#d4a843'
            });
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/api/users/library`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}`,
                },
                body: JSON.stringify({ bookId: book._id, status }),
            });

            if (res.ok) {
                Swal.fire({
                    title: 'Success!',
                    text: `Book added to your ${status}!`,
                    icon: 'success',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                });
            } else {
                const data = await res.json();
                throw new Error(data.message || 'Something went wrong');
            }
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: err.message,
                icon: 'error',
                confirmButtonColor: '#d4a843'
            });
        }
    };

    return (
        <Link to={`/books/${book._id}`} className="block">
            <motion.div
                whileHover={{ y: -10, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden border-none transition-all duration-300 group max-w-[calc(100%-2px)] cursor-pointer"
            >
                {/* Book Cover */}
                <div className="relative h-72 overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
                    {coverSrc ? (
                        <img
                            src={coverSrc}
                            alt={book.title}
                            className="w-full h-full object-fill transition-transform duration-500"
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                            <BookOpen size={36} strokeWidth={1} />
                            <span className="text-xs mt-2 font-medium">No Cover</span>
                        </div>
                    )}

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Save to Library (Non-Admins) */}
                    {(!isAdmin && user) && (
                        <div className="absolute top-2 right-2 flex flex-col gap-2 z-10">
                            <button
                                onClick={(e) => handleAddToLibrary(e, 'reading')}
                                className="p-1.5 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm text-gray-600 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                                title="Add to Reading"
                            >
                                <Bookmark size={14} className="fill-current" />
                            </button>
                            <button
                                onClick={(e) => handleAddToLibrary(e, 'wishlist')}
                                className="p-1.5 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm text-gray-600 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                                title="Add to Wishlist"
                            >
                                <Heart size={14} className="hover:fill-current" />
                            </button>
                        </div>
                    )}

                    {/* NEW Badge */}
                    {showNewBadge && book.createdAt && (new Date() - new Date(book.createdAt)) < (7 * 24 * 60 * 60 * 1000) && (
                        <div className="absolute top-3 left-3 z-10 shadow-lg">
                            <span className="bg-golden text-premium-black text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider backdrop-blur-md opacity-90 border border-golden-light/30">
                                New
                            </span>
                        </div>
                    )}

                    {/* Admin Edit Button */}
                    {isAdmin && onEdit && (
                        <button
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(book); }}
                            className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm text-gray-600 hover:text-golden-dark hover:bg-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer z-10"
                            title="Edit Book"
                        >
                            <Pencil size={14} />
                        </button>
                    )}
                </div>

                {/* Book Info */}
                <div className="p-3.5">
                    <h3 className="text-sm font-bold text-[#2A3B4C] line-clamp-1 group-hover:text-golden-dark transition-colors">
                        {book.title}
                    </h3>

                    {book.rating > 0 && (
                        <div className="flex items-center gap-0.5 mt-1">
                            <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => {
                                    const isFull = star <= book.rating;
                                    const isHalf = !isFull && star - 0.5 <= book.rating;

                                    if (isHalf) {
                                        return (
                                            <div key={star} className="relative" style={{ width: 12, height: 12 }}>
                                                <Star size={12} className="text-gray-200 absolute top-0 left-0" />
                                                <div className="absolute top-0 left-0 overflow-hidden h-full" style={{ width: '50%' }}>
                                                    <Star size={12} className="text-yellow-400 fill-yellow-400 absolute top-0 left-0 max-w-none" />
                                                </div>
                                            </div>
                                        );
                                    }

                                    return (
                                        <Star
                                            key={star}
                                            size={12}
                                            className={isFull ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}
                                        />
                                    );
                                })}
                            </div>
                            <span className="text-xs text-yellow-500 font-bold ml-1">
                                {book.rating.toFixed(1)} <span className="text-gray-400 font-normal">({book.ratings?.length || 0})</span>
                            </span>
                        </div>
                    )}

                    <div className="flex items-center gap-1.5 mt-1">
                        <User size={11} className="text-gray-400" />
                        <span className="text-xs text-gray-500 font-medium line-clamp-1">{book.author}</span>
                        {book.genre && (
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-golden/10 text-golden-dark px-2 py-0.5 rounded-full ml-auto shrink-0">
                                {book.genre}
                            </span>
                        )}
                    </div>

                    {/* Admin Buttons */}
                    {isAdmin && (
                        <div className="mt-3 flex gap-2">
                            {onEdit && (
                                <button
                                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(book); }}
                                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-golden-light via-golden to-golden-dark text-premium-black text-xs font-bold rounded-lg shadow-md shadow-golden/20 hover:shadow-golden/30 transition-all cursor-pointer"
                                >
                                    <Pencil size={13} />
                                    Update
                                </button>
                            )}
                            {onDelete && (
                                <button
                                    onClick={async (e) => { e.preventDefault(); e.stopPropagation(); const result = await Swal.fire({ title: 'Are you sure?', text: 'This book will be permanently removed!', icon: 'warning', showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280', confirmButtonText: 'Yes, remove it!' }); if (result.isConfirmed) onDelete(book._id); }}
                                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition-all cursor-pointer"
                                >
                                    <Trash2 size={13} />
                                    Remove
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </motion.div>
        </Link>
    );
};

export default BookCard;
