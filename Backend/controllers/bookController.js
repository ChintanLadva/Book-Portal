const Book = require('../models/Book');
const fs = require('fs');
const path = require('path');

// @desc    Create a new book
// @route   POST /api/books
// @access  Private
const createBook = async (req, res) => {
    try {
        const { title, author, description, isbn, genre, publisher, publishedYear, pages, language } = req.body;

        if (!title || !author) {
            return res.status(400).json({ message: 'Title and Author are required' });
        }

        const coverImage = req.files?.coverImage?.[0] ? `/uploads/${req.files.coverImage[0].filename}` : (req.body.coverImage || '');
        const pdfFile = req.files?.pdfFile?.[0] ? `/uploads/${req.files.pdfFile[0].filename}` : (req.body.pdfFile || '');

        const book = await Book.create({
            title,
            author,
            description,
            isbn,
            genre,
            publisher,
            publishedYear,
            pages,
            language,
            coverImage,
            pdfFile,
            addedBy: req.user._id
        });

        res.status(201).json(book);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all books
// @route   GET /api/books
// @access  Public
const getBooks = async (req, res) => {
    try {
        const { mode } = req.query;
        let query = {};
        if (mode === 'store') query = { isBuyable: true };
        else if (mode === 'read') query = { isBuyable: { $ne: true } };

        const books = await Book.find(query).populate('addedBy', 'fullName email').sort({ createdAt: -1 });
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get top rated books
// @route   GET /api/books/top
// @access  Public
const getTopBooks = async (req, res) => {
    try {
        const { mode } = req.query;
        let query = {};
        if (mode === 'store') query = { isBuyable: true };
        else if (mode === 'read') query = { isBuyable: { $ne: true } };

        const books = await Book.find(query).sort({ rating: -1, createdAt: -1 }).limit(9);
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get bestseller books (by sales count)
// @route   GET /api/books/bestsellers
// @access  Public
const getBestsellerBooks = async (req, res) => {
    try {
        const books = await Book.find({ isBuyable: true }).sort({ salesCount: -1, createdAt: -1 }).limit(9);
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get recently added books
// @route   GET /api/books/recent
// @access  Public
const getRecentBooks = async (req, res) => {
    try {
        const { mode } = req.query;
        let query = {};
        if (mode === 'store') query = { isBuyable: true };
        else if (mode === 'read') query = { isBuyable: { $ne: true } };

        const books = await Book.find(query).sort({ createdAt: -1 }).limit(5);
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single book by ID
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id).populate('addedBy', 'fullName email');

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        res.json(book);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Private
const updateBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        const { title, author, description, isbn, genre, publisher, publishedYear, pages, language } = req.body;

        book.title = title || book.title;
        book.author = author || book.author;
        book.description = description !== undefined ? description : book.description;
        book.isbn = isbn !== undefined ? isbn : book.isbn;
        book.genre = genre !== undefined ? genre : book.genre;
        book.publisher = publisher !== undefined ? publisher : book.publisher;
        book.publishedYear = publishedYear !== undefined ? publishedYear : book.publishedYear;
        book.pages = pages !== undefined ? pages : book.pages;
        book.language = language !== undefined ? language : book.language;

        if (req.files?.coverImage?.[0]) {
            if (book.coverImage && book.coverImage.startsWith('/uploads/')) {
                const oldPath = path.join(__dirname, '..', book.coverImage);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
            book.coverImage = `/uploads/${req.files.coverImage[0].filename}`;
        } else if (req.body.coverImage) {
            book.coverImage = req.body.coverImage;
        }

        if (req.files?.pdfFile?.[0]) {
            if (book.pdfFile && book.pdfFile.startsWith('/uploads/')) {
                const oldPath = path.join(__dirname, '..', book.pdfFile);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
            book.pdfFile = `/uploads/${req.files.pdfFile[0].filename}`;
        } else if (req.body.pdfFile) {
            book.pdfFile = req.body.pdfFile;
        }

        const updatedBook = await book.save();
        res.json(updatedBook);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private
const deleteBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        if (book.coverImage && book.coverImage.startsWith('/uploads/')) {
            const oldPath = path.join(__dirname, '..', book.coverImage);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }
        if (book.pdfFile && book.pdfFile.startsWith('/uploads/')) {
            const oldPath = path.join(__dirname, '..', book.pdfFile);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }

        await book.deleteOne();
        res.json({ message: 'Book removed successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Rate a book
// @route   POST /api/books/:id/rate
// @access  Private (Users only)
const rateBook = async (req, res) => {
    try {
        const { rating } = req.body;
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        if (req.user.role === 'admin') {
            return res.status(403).json({ message: 'Admins cannot rate books' });
        }

        // Check if user already rated
        const alreadyRated = book.ratings.find(
            (r) => r.user.toString() === req.user._id.toString()
        );

        if (alreadyRated) {
            alreadyRated.rating = rating;
        } else {
            book.ratings.push({
                user: req.user._id,
                rating: Number(rating)
            });
        }

        book.rating = book.ratings.reduce((acc, item) => item.rating + acc, 0) / book.ratings.length;

        await book.save();
        res.status(201).json({ message: 'Rating added successfully', rating: book.rating, ratingsCount: book.ratings.length });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createBook, getBooks, getTopBooks, getRecentBooks, getBestsellerBooks, getBookById, updateBook, deleteBook, rateBook };
