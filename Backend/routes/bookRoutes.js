const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { createBook, createStoreBook, getBooks, getTopBooks, getRecentBooks, getBestsellerBooks, getBookById, updateBook, updateStoreBook, deleteBook, rateBook } = require('../controllers/bookController');

// Multer storage config for book covers and PDFs
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `book-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 500 * 1024 * 1024 }, // 500MB max
    fileFilter: (req, file, cb) => {
        if (file.fieldname === 'coverImage') {
            const filetypes = /jpeg|jpg|png|webp/;
            const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
            const mimetype = filetypes.test(file.mimetype);
            if (mimetype && extname) return cb(null, true);
            cb(new Error('Cover image must be jpeg, jpg, png, or webp'), false);
        } else if (file.fieldname === 'pdfFile') {
            if (file.mimetype === 'application/pdf') return cb(null, true);
            cb(new Error('Only PDF files are allowed'), false);
        } else {
            cb(null, true);
        }
    }
});

const bookUpload = upload.fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'pdfFile', maxCount: 1 }
]);

const storeBookUpload = upload.fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'pdfFile', maxCount: 1 }
]);

// Multer error handler middleware
const handleUploadError = (err, req, res, next) => {
    if (err && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: `File too large. Maximum allowed size is 500MB.` });
    }
    if (err) {
        return res.status(400).json({ message: err.message || 'File upload error' });
    }
    next();
};

// Public routes
router.get('/top', getTopBooks);
router.get('/bestsellers', getBestsellerBooks);
router.get('/recent', getRecentBooks);
router.get('/', getBooks);

// Admin only routes — Store mode books (must be before /:id routes)
router.post('/store', protect, adminOnly, storeBookUpload, handleUploadError, createStoreBook);
router.put('/store/:id', protect, adminOnly, storeBookUpload, handleUploadError, updateStoreBook);

// Public route — single book by ID
router.get('/:id', getBookById);

// User routes
router.post('/:id/rate', protect, rateBook);

// Admin only routes — Read mode books
router.post('/', protect, adminOnly, bookUpload, handleUploadError, createBook);
router.put('/:id', protect, adminOnly, bookUpload, handleUploadError, updateBook);
router.delete('/:id', protect, adminOnly, deleteBook);

module.exports = router;
