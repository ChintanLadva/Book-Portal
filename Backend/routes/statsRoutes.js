const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const StoreBook = require('../models/StoreBook');
const User = require('../models/User');

// @desc    Get platform stats for About Us page
// @route   GET /api/stats
// @access  Public
router.get('/', async (req, res) => {
    try {
        const [totalReadBooks, totalStoreBooks, totalUsers, languages, storeLanguages, reviewsAgg] = await Promise.all([
            Book.countDocuments(),
            StoreBook.countDocuments(),
            User.countDocuments({ role: { $ne: 'admin' } }),
            Book.distinct('language'),
            StoreBook.distinct('language'),
            Book.aggregate([
                { $project: { ratingsCount: { $size: '$ratings' } } },
                { $group: { _id: null, total: { $sum: '$ratingsCount' } } }
            ])
        ]);

        const totalReviews = reviewsAgg.length > 0 ? reviewsAgg[0].total : 0;
        const allLanguages = [...new Set([...languages, ...storeLanguages])];

        res.json({
            totalBooks: totalReadBooks + totalStoreBooks,
            totalUsers,
            totalLanguages: allLanguages.length,
            totalReviews
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
