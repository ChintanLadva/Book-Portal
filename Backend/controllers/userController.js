const User = require('../models/User');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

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

module.exports = { updateProfile, uploadProfilePic };
