const User = require('../models/User');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            profilePic: user.profilePic,
            bio: user.bio,
            country: user.country,
            readingGoal: user.readingGoal || 12,
            createdAt: user.createdAt
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.fullName = req.body.fullName || user.fullName;
        user.email = req.body.email || user.email;
        user.bio = req.body.bio || user.bio;
        user.profilePic = req.body.profilePic || user.profilePic;
        user.country = req.body.country || user.country;

        if (req.body.password) {
            user.password = req.body.password;
        }

        const updatedUser = await user.save();
        res.json({
            _id: updatedUser._id,
            fullName: updatedUser.fullName,
            email: updatedUser.email,
            role: updatedUser.role,
            profilePic: updatedUser.profilePic,
            bio: updatedUser.bio,
            country: updatedUser.country,
            createdAt: updatedUser.createdAt
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const uploadProfilePic = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'Please upload a file' });

        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const filePath = `/uploads/${req.file.filename}`;

        // Remove old profile picture if it exists
        if (user.profilePic && user.profilePic.startsWith('/uploads/')) {
            const oldPath = path.join(__dirname, '..', user.profilePic);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }

        user.profilePic = filePath;
        await user.save();

        res.json({
            message: 'Profile picture uploaded successfully',
            profilePic: filePath
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getLibrary = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate('library.bookId');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user.library);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const addToLibrary = async (req, res) => {
    try {
        const { bookId, status } = req.body;
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const bookExists = user.library.find(item => item.bookId.toString() === bookId);
        if (bookExists) {
            if (status === 'wishlist' && ['reading', 'completed'].includes(bookExists.status)) {
                return res.status(400).json({ message: 'Book is already read or in reading list.' });
            }
            bookExists.status = status || bookExists.status;
            bookExists.lastRead = Date.now();
        } else {
            user.library.push({ bookId, status: status || 'reading' });
        }

        await user.save();
        res.json({ message: 'Book added to library successfully', library: user.library });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateLibraryProgress = async (req, res) => {
    try {
        const { bookId, lastPage, totalPages } = req.body;
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const book = user.library.find(item => item.bookId.toString() === bookId);
        if (!book) return res.status(404).json({ message: 'Book not found in library' });

        book.lastPage = lastPage;
        book.totalPages = totalPages;
        
        // Calculate progress percentage
        if (totalPages > 0) {
            book.progress = Math.min(Math.round((lastPage / totalPages) * 100), 100);
        }

        book.lastRead = Date.now();
        if (book.progress === 100) {
            book.status = 'completed';
        }

        await user.save();
        res.json({ message: 'Library progress updated successfully', library: user.library });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const removeFromLibrary = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.library = user.library.filter(item => item.bookId.toString() !== req.params.id);
        await user.save();
        res.json({ message: 'Book removed from library', library: user.library });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getProfile, updateProfile, uploadProfilePic, getLibrary, addToLibrary, updateLibraryProgress, removeFromLibrary };
