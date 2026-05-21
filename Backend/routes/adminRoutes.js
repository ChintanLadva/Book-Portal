const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const User = require('../models/User'); // Mongoose Model
const Book = require('../models/Book'); // Read books
const StoreBook = require('../models/StoreBook'); // Store books
const Contact = require('../models/Contact');
const admin = require('../config/firebaseAdmin');

// GET /api/admin/stats — total counts
router.get('/stats', protect, adminOnly, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalBooks = await Book.countDocuments();
        const totalStoreBooks = await StoreBook.countDocuments();
        res.json({ totalUsers, totalBooks, totalStoreBooks });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/admin/users — all users with membership info
router.get('/users', protect, adminOnly, async (req, res) => {
    try {
        const Payment = require('../models/Payment');
        const users = await User.find().select('-password').sort({ createdAt: -1 });

        // Get all active (paid & not expired) payments
        const activePayments = await Payment.find({
            status: 'paid',
            expiryDate: { $gt: new Date() }
        });

        // Map userId -> planName
        const membershipMap = {};
        activePayments.forEach(p => {
            membershipMap[p.userId.toString()] = p.planName;
        });

        // Attach membership to each user
        const usersWithMembership = users.map(u => {
            const userObj = u.toObject();
            userObj.membership = membershipMap[u._id.toString()] || null;
            return userObj;
        });

        res.json(usersWithMembership);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/admin/books — all books
router.get('/books', protect, adminOnly, async (req, res) => {
    try {
        const { mode } = req.query;

        if (mode === 'store') {
            const books = await StoreBook.find().sort({ createdAt: -1 });
            return res.json(books);
        }

        const books = await Book.find().sort({ createdAt: -1 });
        res.json(books);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/admin/users/:id — delete a user
router.delete('/users/:id', protect, adminOnly, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // 1. Delete user from Firebase Auth
        if (user.firebaseUid) {
            try {
                await admin.auth().deleteUser(user.firebaseUid);
            } catch (fbErr) {
                console.error('Error deleting user from Firebase:', fbErr);
            }
        } else {
            // Also try by email if firebaseUid is not saved
            try {
                const fbUser = await admin.auth().getUserByEmail(user.email);
                if (fbUser) {
                    await admin.auth().deleteUser(fbUser.uid);
                }
            } catch (fbErr) {
                console.error('Error deleting user from Firebase by email:', fbErr);
            }
        }

        // 2. Delete user from MongoDB
        await User.findByIdAndDelete(req.params.id);

        res.json({ message: 'User deleted from both databases' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/admin/contacts — all contact messages
router.get('/contacts', protect, adminOnly, async (req, res) => {
    try {
        const { mode } = req.query;
        let query = {};
        if (mode === 'store') query = { mode: 'store' };
        else if (mode === 'read') query = { mode: { $ne: 'store' } };

        const contacts = await Contact.find(query).sort({ createdAt: -1 });
        res.json(contacts);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/admin/contacts/:id — delete a contact message
router.delete('/contacts/:id', protect, adminOnly, async (req, res) => {
    try {
        const contact = await Contact.findByIdAndDelete(req.params.id);
        if (!contact) {
            return res.status(404).json({ message: 'Message not found' });
        }
        res.json({ message: 'Message deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
