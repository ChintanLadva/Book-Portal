const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { createBook, getBooks, getTopBooks, getBookById, updateBook, deleteBook, rateBook } = require('../controllers/bookController');

// File uploads are handled by Firebase Storage in the frontend

// Public routes
router.get('/', getBooks);
router.get('/top', getTopBooks);
router.get('/:id', getBookById);
// User routes
router.post('/:id/rate', protect, rateBook);

// Admin only routes
router.post('/', protect, adminOnly, createBook);
router.put('/:id', protect, adminOnly, updateBook);
router.delete('/:id', protect, adminOnly, deleteBook);

module.exports = router;
