const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { extendUserWithPremiumStatus } = require('../utils/premiumUtil');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '30d'
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        const { fullName, email: rawEmail, password, country } = req.body;
        const email = rawEmail?.toLowerCase();

        if (!fullName || !email || !password) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            fullName,
            email,
            password,
            country
        });

        if (user) {
            const augmentedUser = await extendUserWithPremiumStatus(user);
            res.status(201).json({
                _id: augmentedUser._id,
                fullName: augmentedUser.fullName,
                email: augmentedUser.email,
                role: augmentedUser.role,
                country: augmentedUser.country,
                isPremium: augmentedUser.isPremium,
                premiumPlan: augmentedUser.premiumPlan,
                premiumExpiry: augmentedUser.premiumExpiry,
                premiumStartDate: augmentedUser.premiumStartDate,
                createdAt: augmentedUser.createdAt,
                token: generateToken(augmentedUser._id)
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { email: rawEmail, password } = req.body;
        const email = rawEmail?.toLowerCase();

        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            const augmentedUser = await extendUserWithPremiumStatus(user);

            res.json({
                _id: augmentedUser._id,
                fullName: augmentedUser.fullName,
                email: augmentedUser.email,
                role: augmentedUser.role,
                profilePic: augmentedUser.profilePic,
                country: augmentedUser.country,
                isPremium: augmentedUser.isPremium,
                premiumPlan: augmentedUser.premiumPlan,
                premiumExpiry: augmentedUser.premiumExpiry,
                premiumStartDate: augmentedUser.premiumStartDate,
                createdAt: augmentedUser.createdAt,
                token: generateToken(augmentedUser._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Sync Firebase/Google user with MongoDB
// @route   POST /api/auth/firebase-sync
// @access  Public
const firebaseSyncUser = async (req, res) => {
    try {
        const { firebaseUid, email: rawEmail, fullName, profilePic } = req.body;
        const email = rawEmail?.toLowerCase();

        if (!firebaseUid || !email) {
            return res.status(400).json({ message: 'Firebase UID and email are required' });
        }

        // Check if user already exists by firebaseUid or email
        let user = await User.findOne({ $or: [{ firebaseUid }, { email }] });

        if (user) {
            // Update firebaseUid if not set yet (existing email user linking with Google)
            if (!user.firebaseUid) {
                user.firebaseUid = firebaseUid;
                await user.save();
            }
        } else {
            // Create new user (Google sign-in, no password needed)
            user = await User.create({
                fullName: fullName || email.split('@')[0],
                email,
                firebaseUid,
                profilePic: profilePic || ''
            });
        }

        const augmentedUser = await extendUserWithPremiumStatus(user);

        res.json({
            _id: augmentedUser._id,
            fullName: augmentedUser.fullName,
            email: augmentedUser.email,
            role: augmentedUser.role,
            profilePic: augmentedUser.profilePic,
            country: augmentedUser.country,
            isPremium: augmentedUser.isPremium,
            premiumPlan: augmentedUser.premiumPlan,
            premiumExpiry: augmentedUser.premiumExpiry,
            premiumStartDate: augmentedUser.premiumStartDate,
            createdAt: augmentedUser.createdAt,
            token: generateToken(augmentedUser._id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, loginUser, firebaseSyncUser };
