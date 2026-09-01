import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Plus, Search, X, Upload, Loader2, BookMarked, Filter, Pencil, FileText, Check, ChevronDown, ChevronRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import StoreBookCard from "../../components/store/StoreBookCard";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { pdfjs } from "react-pdf";

// Set up PDF.js worker to extract page count from PDF files on upload
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const API_URL = "http://localhost:5000/api";

const StoreBooks = () => {
    const { user } = useAuth();
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [selectedGenres, setSelectedGenres] = useState([]);
    const [selectedLanguages, setSelectedLanguages] = useState([]);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(false);
    const [isLanguagesExpanded, setIsLanguagesExpanded] = useState(false);

    const emptyForm = {
        title: "",
        author: "",
        description: "",
        isbn: "",
        genre: "",
        publisher: "",
        publishedYear: "",
        language: "English",
        price: "",
        mrp: "",
        stock: "",
        pages: "",
    };
    const [formData, setFormData] = useState(emptyForm);
    const [coverFile, setCoverFile] = useState(null);
    const [coverPreview, setCoverPreview] = useState(null);
    const [pdfFile, setPdfFile] = useState(null);
    const [addToRead, setAddToRead] = useState(false);

    // Open modal for adding
    const openAddModal = () => {
        setEditingBook(null);
        setFormData(emptyForm);
        setCoverFile(null);
        setCoverPreview(null);
        setPdfFile(null);
        setAddToRead(false);
        setShowModal(true);
    };

    // Open modal for editing
    const openEditModal = (book) => {
        setEditingBook(book);
        setFormData({
            title: book.title || "",
            author: book.author || "",
            description: book.description || "",
            isbn: book.isbn || "",
            genre: book.genre || "",
            publisher: book.publisher || "",
            publishedYear: book.publishedYear || "",
            language: book.language || "English",
            price: book.price || "",
            mrp: book.mrp || "",
            stock: book.stock || "",
            pages: book.pages || "",
        });
        setCoverFile(null);
        setCoverPreview(book.coverImage ? `http://localhost:5000${book.coverImage}` : null);
        setPdfFile(null);
        setAddToRead(false);
        setShowModal(true);
    };

    // Fetch books
    const fetchBooks = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/books?mode=store`);
            const data = await res.json();
            setBooks(data);
        } catch (err) {
            console.error("Failed to fetch books:", err);
        } finally {
            setLoading(false);
        }
    };

    const location = useLocation();
    const navigate = useNavigate();

    // Check if we need to apply language filter from state
    useEffect(() => {
        if (location.state?.filterLanguage) {
            const lang = location.state.filterLanguage;
            if (lang === "All Regional") {
                const regionalLangs = ["English", "Hindi", "Gujarati", "Tamil", "Telugu", "Bengali", "Malayalam", "Kannada", "Punjabi", "Urdu", "Sanskrit"];
                setSelectedLanguages(regionalLangs);
            } else {
                setSelectedLanguages([lang]);
            }
            setIsLanguagesExpanded(true);

            // Clear the state so it doesn't re-apply on refresh
            const state = { ...location.state };
            delete state.filterLanguage;
            navigate(location.pathname, { state, replace: true });
        }
    }, [location.state, navigate, location.pathname]);

    useEffect(() => {
        fetchBooks();
    }, []);

    // Check if we need to open the edit modal from state
    useEffect(() => {
        if (location.state?.editBookId && books.length > 0) {
            const bookToEdit = books.find(b => b._id === location.state.editBookId);
            if (bookToEdit) {
                openEditModal(bookToEdit);
                // Clear the state so it doesn't reopen on refresh
                navigate(location.pathname, { replace: true });
            }
        }
    }, [books, location.state, navigate, location.pathname]);

    // Handle form input
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Handle cover image
    const handleCoverChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setCoverFile(file);
            setCoverPreview(URL.createObjectURL(file));
        }
    };

    // Handle PDF upload and auto-calculate pages
    const handlePdfChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            setPdfFile(file);
            try {
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
                setFormData(prev => ({ ...prev, pages: pdf.numPages }));
            } catch (pdfErr) {
                console.error("Error parsing PDF to get total pages:", pdfErr);
            }
        }
    };

    // Submit add or edit
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Field-wise validation with clear messages
        if (!formData.title.trim()) {
            Swal.fire({ icon: 'warning', title: 'Title Required', text: 'Please enter the book title.', confirmButtonColor: '#10B981' });
            return;
        }
        if (!formData.author.trim()) {
            Swal.fire({ icon: 'warning', title: 'Author Required', text: 'Please enter the author name.', confirmButtonColor: '#10B981' });
            return;
        }
        if (!formData.description.trim()) {
            Swal.fire({ icon: 'warning', title: 'Description Required', text: 'Please enter a description.', confirmButtonColor: '#10B981' });
            return;
        }
        if (!formData.genre) {
            Swal.fire({ icon: 'warning', title: 'Genre Required', text: 'Please select a genre.', confirmButtonColor: '#10B981' });
            return;
        }
        if (!formData.isbn.trim()) {
            Swal.fire({ icon: 'warning', title: 'ISBN Required', text: 'Please enter the ISBN.', confirmButtonColor: '#10B981' });
            return;
        }
        if (!formData.publisher.trim()) {
            Swal.fire({ icon: 'warning', title: 'Publisher Required', text: 'Please enter the publisher name.', confirmButtonColor: '#10B981' });
            return;
        }
        if (formData.price === "" || Number(formData.price) < 0) {
            Swal.fire({ icon: 'warning', title: 'Invalid Price', text: 'Please enter a valid price.', confirmButtonColor: '#10B981' });
            return;
        }
        if (formData.mrp === "" || Number(formData.mrp) < 0) {
            Swal.fire({ icon: 'warning', title: 'Invalid MRP', text: 'Please enter a valid MRP.', confirmButtonColor: '#10B981' });
            return;
        }
        if (formData.stock === "" || Number(formData.stock) < 0) {
            Swal.fire({ icon: 'warning', title: 'Invalid Stock', text: 'Please enter a valid stock quantity.', confirmButtonColor: '#10B981' });
            return;
        }
        if (!pdfFile && (!formData.pages || Number(formData.pages) <= 0)) {
            Swal.fire({ icon: 'warning', title: 'Pages Required', text: 'Please enter the number of pages (or upload a PDF to auto-detect).', confirmButtonColor: '#10B981' });
            return;
        }
        const currentYear = new Date().getFullYear();
        if (!formData.publishedYear || Number(formData.publishedYear) < 1000 || Number(formData.publishedYear) > currentYear) {
            Swal.fire({ icon: 'warning', title: 'Invalid Year', text: `Please enter a valid published year between 1000 and ${currentYear}.`, confirmButtonColor: '#10B981' });
            return;
        }
        if (!editingBook && !coverFile) {
            Swal.fire({ icon: 'warning', title: 'Cover Image Required', text: 'Cover Image is required for new books.', confirmButtonColor: '#10B981' });
            return;
        }
        if (!editingBook && addToRead && !pdfFile) {
            Swal.fire({ icon: 'warning', title: 'PDF Required', text: 'PDF File is required to list the book in the Read section.', confirmButtonColor: '#10B981' });
            return;
        }
        setSubmitting(true);
        try {
            const formPayload = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                formPayload.append(key, value);
            });
            formPayload.append("isBuyable", true);
            formPayload.append("addToRead", addToRead);

            if (coverFile) {
                formPayload.append('coverImage', coverFile);
            }
            if (pdfFile) {
                formPayload.append('pdfFile', pdfFile);
            }

            const url = editingBook
                ? `${API_URL}/books/store/${editingBook._id}`
                : `${API_URL}/books/store`;
            const method = editingBook ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
                body: formPayload,
            });

            if (res.ok) {
                setFormData(emptyForm);
                setCoverFile(null);
                setCoverPreview(null);
                setPdfFile(null);
                setAddToRead(false);
                setEditingBook(null);
                setShowModal(false);
                fetchBooks();
                Swal.fire({
                    icon: 'success',
                    title: editingBook ? 'Book Updated!' : 'Book Added!',
                    text: editingBook ? 'Book has been updated successfully.' : 'New book has been added to the collection.',
                    timer: 2000,
                    showConfirmButton: false
                });
            } else {
                // Show backend error message to user
                const errData = await res.json().catch(() => ({}));
                Swal.fire({
                    icon: 'error',
                    title: 'Failed!',
                    text: errData.message || `Server error (${res.status}). Please try again.`,
                    confirmButtonColor: '#10B981'
                });
            }
        } catch (err) {
            console.error("Failed to save book:", err);
            Swal.fire({
                icon: 'error',
                title: 'Network Error',
                text: 'Could not connect to server. Please check your connection.',
                confirmButtonColor: '#10B981'
            });
        } finally {
            setSubmitting(false);
        }
    };

    // Delete a book
    const handleDeleteBook = async (bookId) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "This book will be permanently removed from the store collection!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#10B981',
            cancelButtonColor: '#ef4444',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                const res = await fetch(`${API_URL}/books/${bookId}?mode=store`, {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${user.token}` },
                });
                if (res.ok) {
                    fetchBooks();
                    Swal.fire({
                        icon: 'success',
                        title: 'Deleted!',
                        text: 'The book has been removed.',
                        timer: 1500,
                        showConfirmButton: false
                    });
                } else {
                    const errData = await res.json().catch(() => ({}));
                    Swal.fire({
                        icon: 'error',
                        title: 'Failed!',
                        text: errData.message || 'Could not delete the book.',
                        confirmButtonColor: '#10B981'
                    });
                }
            } catch (err) {
                console.error("Failed to delete book:", err);
                Swal.fire({
                    icon: 'error',
                    title: 'Network Error',
                    text: 'Could not connect to the server.',
                    confirmButtonColor: '#10B981'
                });
            }
        }
    };

    // Filter Logic Components
    const LANGUAGES = [
        "English", "Hindi", "Gujarati", "Marathi", "Tamil",
        "Telugu", "Malayalam", "Kannada", "Bengali", "Punjabi"
    ];

    const availableGenres = [...new Set(books.map((b) => b.genre).filter(Boolean))].sort();

    const toggleGenre = (genre) => {
        setSelectedGenres(prev =>
            prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]
        );
    };

    const toggleLanguage = (lang) => {
        setSelectedLanguages(prev =>
            prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
        );
    };

    const genreCounts = books.reduce((acc, book) => {
        if (book.genre) acc[book.genre] = (acc[book.genre] || 0) + 1;
        return acc;
    }, {});

    const languageCounts = books.reduce((acc, book) => {
        const lang = book.language || 'English';
        acc[lang] = (acc[lang] || 0) + 1;
        return acc;
    }, {});

    // Filtered books
    const filteredBooks = books.filter((book) => {
        const matchesSearch =
            book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            book.author.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesGenre = selectedGenres.length === 0 || selectedGenres.includes(book.genre);
        const bookLang = book.language || 'English';
        const matchesLanguage = selectedLanguages.length === 0 || selectedLanguages.includes(bookLang);

        return matchesSearch && matchesGenre && matchesLanguage;
    }).sort((a, b) => (b.rating || 0) - (a.rating || 0));

    const clearFilters = () => {
        setSelectedGenres([]);
        setSelectedLanguages([]);
        setSearchQuery("");
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05
            }
        }
    };

    const itemVariants = {
        hidden: { y: 30, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 100,
                damping: 15
            }
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="min-h-screen bg-white p-6 lg:p-12 font-sans"
        >
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                        <h1 className="text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding">
                            Books Collection
                        </h1>
                        <p className="text-gray-500 mt-1 font-medium text-sm">
                            Discover and explore our curated library of books
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
                        className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto"
                    >
                        {/* Search */}
                        <div className="relative group flex-1 md:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-emerald-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search books by title or author..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-medium shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all w-full"
                            />
                        </div>

                        {/* Mobile Filter Toggle */}
                        <button
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className="lg:hidden flex items-center gap-2 px-5 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-medium shadow-sm hover:shadow-md transition-all text-gray-700"
                        >
                            <Filter size={18} className={selectedGenres.length > 0 || selectedLanguages.length > 0 ? "text-emerald-500" : "text-gray-400"} />
                            Filters
                            {(selectedGenres.length > 0 || selectedLanguages.length > 0) && (
                                <span className="flex items-center justify-center w-5 h-5 bg-emerald-500 text-white text-[10px] font-bold rounded-full">
                                    {selectedGenres.length + selectedLanguages.length}
                                </span>
                            )}
                        </button>

                        {/* Add Book Button */}
                        {user?.role === 'admin' && (
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={openAddModal}
                                className="flex items-center gap-2 bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 text-premium-black px-5 py-2 rounded-xl text-sm font-bold shadow-lg shadow-emerald/20 hover:shadow-emerald/30 transition-all"
                            >
                                <Plus size={18} />
                                Add Book
                            </motion.button>
                        )}
                    </motion.div>
                </div>

                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    {/* Filter Sidebar (Sticky) */}
                    <motion.aside
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className={`
                        w-full lg:w-64 shrink-0 bg-white lg:bg-transparent p-6 lg:p-0 lg:border-none shadow-sm lg:shadow-none
                        lg:sticky lg:top-24 max-h-[calc(100vh-140px)] overflow-y-auto overscroll-contain pr-2 scrollbar-hide
                        ${isFilterOpen ? 'block' : 'hidden lg:block'}
                    `}>
                        {/* Header Title */}
                        <div className="pb-4 border-b border-gray-100 hidden lg:block">
                            <h2 className="text-2xl font-bold text-gray-400">Filter</h2>
                        </div>

                        {/* Selected Filters Summary */}
                        {(selectedGenres.length > 0 || selectedLanguages.length > 0) && (
                            <div className="flex items-center justify-between pt-4 mb-4">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active Filters</span>
                                <button
                                    onClick={() => { setSelectedGenres([]); setSelectedLanguages([]); }}
                                    className="text-xs font-bold text-emerald-500 hover:text-emerald-700 transition-colors"
                                >
                                    Clear All
                                </button>
                            </div>
                        )}

                        {/* Category Filter */}
                        <div className="border-b border-gray-100">
                            <button
                                onClick={() => setIsCategoriesExpanded(!isCategoriesExpanded)}
                                className="w-full flex items-center justify-between py-4 group"
                            >
                                <h3 className={`text-xl font-bold transition-colors ${isCategoriesExpanded ? 'text-emerald-500' : 'text-[#2A3B4C] group-hover:text-emerald-500'}`}>
                                    Category
                                </h3>
                                {isCategoriesExpanded ? <ChevronDown size={20} className="text-emerald-500" /> : <ChevronRight size={20} className="text-gray-400 group-hover:text-emerald-500" />}
                            </button>

                            <motion.div
                                initial={false}
                                animate={{ height: isCategoriesExpanded ? "auto" : 0, opacity: isCategoriesExpanded ? 1 : 0 }}
                                className="overflow-hidden"
                            >
                                <motion.div
                                    variants={containerVariants}
                                    initial="hidden"
                                    animate={isCategoriesExpanded ? "visible" : "hidden"}
                                    className="space-y-4 pb-4"
                                >
                                    {availableGenres.map(genre => (
                                        <motion.label
                                            key={genre}
                                            variants={itemVariants}
                                            whileHover={{ x: 5, backgroundColor: "rgba(212, 168, 67, 0.05)" }}
                                            transition={{ type: "spring", stiffness: 400, damping: 20 }}
                                            className="flex items-center gap-3 cursor-pointer group w-full px-2 py-1 rounded-lg"
                                        >
                                            <div className="relative flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedGenres.includes(genre)}
                                                    onChange={() => toggleGenre(genre)}
                                                    className="peer appearance-none w-5 h-5 rounded-md border-2 border-gray-200 checked:bg-emerald-500 checked:border-emerald-500 transition-all cursor-pointer"
                                                />
                                                <Check size={12} className="absolute left-1 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" />
                                            </div>
                                            <span className={`text-base font-medium transition-colors ${selectedGenres.includes(genre) ? 'text-emerald-500' : 'text-gray-600 group-hover:text-gray-900'}`}>
                                                {genre}
                                            </span>
                                            <span className="ml-auto text-sm text-gray-400 font-medium">
                                                ({genreCounts[genre] || 0})
                                            </span>
                                        </motion.label>
                                    ))}
                                </motion.div>
                            </motion.div>
                        </div>

                        {/* Language Filter */}
                        <div className="border-b border-gray-100">
                            <button
                                onClick={() => setIsLanguagesExpanded(!isLanguagesExpanded)}
                                className="w-full flex items-center justify-between py-4 group"
                            >
                                <h3 className={`text-xl font-bold transition-colors ${isLanguagesExpanded ? 'text-emerald-500' : 'text-[#2A3B4C] group-hover:text-emerald-500'}`}>
                                    Language
                                </h3>
                                {isLanguagesExpanded ? <ChevronDown size={20} className="text-emerald-500" /> : <ChevronRight size={20} className="text-gray-400 group-hover:text-emerald-500" />}
                            </button>

                            <motion.div
                                initial={false}
                                animate={{ height: isLanguagesExpanded ? "auto" : 0, opacity: isLanguagesExpanded ? 1 : 0 }}
                                className="overflow-hidden"
                            >
                                <motion.div
                                    variants={containerVariants}
                                    initial="hidden"
                                    animate={isLanguagesExpanded ? "visible" : "hidden"}
                                    className="space-y-4 pb-4"
                                >
                                    {LANGUAGES.map(lang => (
                                        <motion.label
                                            key={lang}
                                            variants={itemVariants}
                                            whileHover={{ x: 5, backgroundColor: "rgba(212, 168, 67, 0.05)" }}
                                            transition={{ type: "spring", stiffness: 400, damping: 20 }}
                                            className="flex items-center gap-3 cursor-pointer group w-full px-2 py-1 rounded-lg"
                                        >
                                            <div className="relative flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedLanguages.includes(lang)}
                                                    onChange={() => toggleLanguage(lang)}
                                                    className="peer appearance-none w-5 h-5 rounded-md border-2 border-gray-200 checked:bg-emerald-500 checked:border-emerald-500 transition-all cursor-pointer"
                                                />
                                                <Check size={12} className="absolute left-1 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" />
                                            </div>
                                            <span className={`text-base font-medium transition-colors ${selectedLanguages.includes(lang) ? 'text-emerald-500' : 'text-gray-600 group-hover:text-gray-900'}`}>
                                                {lang}
                                            </span>
                                            <span className="ml-auto text-sm text-gray-400 font-medium">
                                                ({languageCounts[lang] || 0})
                                            </span>
                                        </motion.label>
                                    ))}
                                </motion.div>
                            </motion.div>
                        </div>
                    </motion.aside>

                    {/* Books Grid Area (Scrollable) */}
                    <div className="flex-1 w-full">
                        {loading ? (
                            <div className="flex items-center justify-center py-32">
                                <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                            </div>
                        ) : filteredBooks.length > 0 ? (
                            <motion.div
                                key={`${selectedGenres.join('-')}-${selectedLanguages.join('-')}-${searchQuery}`}
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4 sm:gap-6"
                            >
                                {filteredBooks.map((book) => (
                                    <motion.div
                                        key={book._id}
                                        variants={itemVariants}
                                    >
                                        <StoreBookCard book={book} onDelete={handleDeleteBook} onEdit={openEditModal} isAdmin={user?.role === 'admin'} />
                                    </motion.div>
                                ))}
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                                className="bg-white rounded-[2rem] border border-gray-100 p-20 text-center shadow-sm"
                            >
                                <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                                    <BookMarked size={40} />
                                </div>
                                <h2 className="text-2xl font-bold text-[#2A3B4C] mb-3">
                                    {searchQuery || selectedGenres.length > 0 || selectedLanguages.length > 0 ? "No Books Found" : "Library is Empty"}
                                </h2>
                                <p className="text-gray-500 max-w-sm mx-auto font-medium">
                                    {searchQuery || selectedGenres.length > 0 || selectedLanguages.length > 0
                                        ? "Try adjusting your search term or filters to find what you're looking for."
                                        : "Start building your collection by adding the first book!"}
                                </p>
                                {(searchQuery || selectedGenres.length > 0 || selectedLanguages.length > 0) && (
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={clearFilters}
                                        className="mt-8 px-8 py-3 bg-gray-100 text-[#2A3B4C] rounded-2xl font-bold hover:bg-gray-200 transition-all font-sans"
                                    >
                                        Clear All Filters
                                    </motion.button>
                                )}
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>

            {/* Add/Edit Book Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
                        onClick={() => setShowModal(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            transition={{ type: "spring", duration: 0.5 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between p-6 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-emerald-500/10 rounded-xl">
                                        <BookOpen className="w-5 h-5 text-emerald-700" />
                                    </div>
                                    <h2 className="text-xl font-bold text-[#2A3B4C]">{editingBook ? "Edit Book" : "Add New Book"}</h2>
                                </div>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                                >
                                    <X size={20} className="text-gray-500" />
                                </button>
                            </div>

                            {/* Modal Form */}
                            <form onSubmit={handleSubmit} className="p-6 space-y-5">
                                {/* Cover Image Upload */}
                                <div className="flex items-center gap-6">
                                    <div
                                        className="w-28 h-36 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center overflow-hidden cursor-pointer hover:border-emerald-500 transition-colors shrink-0"
                                        onClick={() => document.getElementById("coverInput").click()}
                                    >
                                        {coverPreview ? (
                                            <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="text-center p-2">
                                                <Upload className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                                                <span className="text-[10px] text-gray-400 font-medium">Cover Image</span>
                                            </div>
                                        )}
                                    </div>
                                    <input
                                        type="file"
                                        id="coverInput"
                                        accept="image/*"
                                        onChange={handleCoverChange}
                                        className="hidden"
                                    />
                                    <div className="flex-1 space-y-3">
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Title *</label>
                                            <input
                                                type="text"
                                                name="title"
                                                value={formData.title}
                                                onChange={handleChange}
                                                required
                                                placeholder="Enter book title"
                                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Author *</label>
                                            <input
                                                type="text"
                                                name="author"
                                                value={formData.author}
                                                onChange={handleChange}
                                                required
                                                placeholder="Enter author name"
                                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Description *</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        rows={3}
                                        required
                                        placeholder="Brief description of the book..."
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
                                    />
                                </div>

                                {/* Two Column Fields */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Genre *</label>
                                        <select
                                            name="genre"
                                            value={formData.genre}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
                                        >
                                            <option value="">Select Genre</option>
                                            <option value="Academic">Academic</option>
                                            <option value="Adventure">Adventure</option>
                                            <option value="Autobiography">Autobiography</option>
                                            <option value="Biography">Biography</option>
                                            <option value="Business">Business</option>
                                            <option value="Children">Children</option>
                                            <option value="Classic">Classic</option>
                                            <option value="Comics">Comics</option>
                                            <option value="Drama">Drama</option>
                                            <option value="Dystopian">Dystopian</option>
                                            <option value="Fantasy">Fantasy</option>
                                            <option value="Fiction">Fiction</option>
                                            <option value="Finance">Finance</option>
                                            <option value="Graphic Novel">Graphic Novel</option>
                                            <option value="Historical Fiction">Historical Fiction</option>
                                            <option value="History">History</option>
                                            <option value="Horror">Horror</option>
                                            <option value="Humor">Humor</option>
                                            <option value="Literary Fiction">Literary Fiction</option>
                                            <option value="Memoir">Memoir</option>
                                            <option value="Mystery">Mystery</option>
                                            <option value="Mythology">Mythology</option>
                                            <option value="Non-Fiction">Non-Fiction</option>
                                            <option value="Philosophy">Philosophy</option>
                                            <option value="Poetry">Poetry</option>
                                            <option value="Politics">Politics</option>
                                            <option value="Psychology">Psychology</option>
                                            <option value="Religious">Religious</option>
                                            <option value="Romance">Romance</option>
                                            <option value="Satire">Satire</option>
                                            <option value="Science Fiction">Science Fiction</option>
                                            <option value="Self-Help">Self-Help</option>
                                            <option value="Spiritual">Spiritual</option>
                                            <option value="Thriller">Thriller</option>
                                            <option value="True Crime">True Crime</option>
                                            <option value="Young Adult">Young Adult</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">ISBN *</label>
                                        <input
                                            type="text"
                                            name="isbn"
                                            value={formData.isbn}
                                            onChange={handleChange}
                                            required
                                            placeholder="e.g. 978-0-13-110362-7"
                                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Publisher *</label>
                                        <input
                                            type="text"
                                            name="publisher"
                                            value={formData.publisher}
                                            onChange={handleChange}
                                            required
                                            placeholder="Publisher name"
                                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Year *</label>
                                        <input
                                            type="number"
                                            name="publishedYear"
                                            value={formData.publishedYear}
                                            onChange={handleChange}
                                            required
                                            min="1000"
                                            max={new Date().getFullYear()}
                                            placeholder="e.g. 2024"
                                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-4 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Price (₹) *</label>
                                        <input type="number" name="price" value={formData.price} onChange={handleChange} required min="0" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">MRP (₹) *</label>
                                        <input type="number" name="mrp" value={formData.mrp} onChange={handleChange} required min="0" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Stock *</label>
                                        <input type="number" name="stock" value={formData.stock} onChange={handleChange} required min="0" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Total Pages</label>
                                        <input type="number" name="pages" value={formData.pages} onChange={handleChange} min="0" placeholder="e.g. 320" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Language</label>
                                    <select
                                        name="language"
                                        value={formData.language}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
                                    >
                                        <option value="English">English</option>
                                        <option value="Hindi">Hindi</option>
                                        <option value="Gujarati">Gujarati</option>
                                        <option value="Marathi">Marathi</option>
                                        <option value="Tamil">Tamil</option>
                                        <option value="Telugu">Telugu</option>
                                        <option value="Kannada">Kannada</option>
                                        <option value="Malayalam">Malayalam</option>
                                        <option value="Bengali">Bengali</option>
                                        <option value="Punjabi">Punjabi</option>
                                        <option value="Urdu">Urdu</option>
                                        <option value="Sanskrit">Sanskrit</option>
                                        <option value="Spanish">Spanish</option>
                                        <option value="French">French</option>
                                        <option value="German">German</option>
                                        <option value="Arabic">Arabic</option>
                                        <option value="Chinese">Chinese</option>
                                        <option value="Japanese">Japanese</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                {/* PDF Upload */}
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                                        PDF File {addToRead && <span className="text-gray-400">*</span>}
                                    </label>
                                    <div
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm cursor-pointer hover:border-emerald-500 transition-all flex items-center gap-3"
                                        onClick={() => document.getElementById("pdfInput").click()}
                                    >
                                        <FileText className="w-5 h-5 text-gray-400 shrink-0" />
                                        {pdfFile ? (
                                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                                <span className="text-gray-700 font-medium truncate">{pdfFile.name}</span>
                                                <X
                                                    size={14}
                                                    className="text-gray-400 hover:text-red-500 cursor-pointer shrink-0"
                                                    onClick={(e) => { e.stopPropagation(); setPdfFile(null); }}
                                                />
                                            </div>
                                        ) : editingBook?.pdfFile ? (
                                            <span className="text-gray-500">PDF uploaded — click to replace</span>
                                        ) : (
                                            <span className="text-gray-400">Upload PDF file</span>
                                        )}
                                    </div>
                                    <input
                                        type="file"
                                        id="pdfInput"
                                        accept=".pdf"
                                        onChange={handlePdfChange}
                                        className="hidden"
                                    />
                                </div>

                                {/* Add to Read checkbox */}
                                {!editingBook && (
                                    <label className="flex items-center justify-between cursor-pointer group mt-1">
                                        <span className="text-sm text-gray-600 group-hover:text-gray-800 transition-colors select-none">
                                            Also list this book in the <strong className="text-emerald-600">Read</strong> section
                                        </span>
                                        <div className="relative">
                                            <input
                                                type="checkbox"
                                                checked={addToRead}
                                                onChange={(e) => setAddToRead(e.target.checked)}
                                                className="sr-only peer"
                                            />
                                            <div className="w-5 h-5 rounded-md border-2 border-gray-300 bg-white peer-checked:bg-gradient-to-br peer-checked:from-emerald-400 peer-checked:to-emerald-600 peer-checked:border-emerald-500 transition-all flex items-center justify-center">
                                                {addToRead && <Check size={14} className="text-white" strokeWidth={3} />}
                                            </div>
                                        </div>
                                    </label>
                                )}


                                {/* Submit */}
                                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-6 py-2.5 text-sm font-semibold text-gray-600 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <motion.button
                                        type="submit"
                                        disabled={submitting}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 text-premium-black rounded-xl shadow-lg shadow-emerald/20 hover:shadow-emerald/30 transition-all disabled:opacity-50"
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                {editingBook ? <Pencil size={16} /> : <Plus size={16} />}
                                                {editingBook ? "Update Book" : "Add Book"}
                                            </>
                                        )}
                                    </motion.button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default StoreBooks;
