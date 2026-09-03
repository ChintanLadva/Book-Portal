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

        // Step 1: Check if email exists in database
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'No account found with this email', errorType: 'EMAIL_NOT_FOUND' });
        }

        // Step 2: Check if user has a password (Google-only users won't have one)
        if (!user.password) {
            return res.status(400).json({ message: 'This account uses Google Sign-In. Please login with Google.', errorType: 'GOOGLE_ACCOUNT' });
        }

        // Step 3: Match password
        const isPasswordMatch = await user.matchPassword(password);
        if (!isPasswordMatch) {
            return res.status(401).json({ message: 'Incorrect password', errorType: 'WRONG_PASSWORD' });
        }

        // Step 4: Login successful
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

// @desc    Check if email exists in database (pre-login validation)
// @route   POST /api/auth/check-email
// @access  Public
const checkEmail = async (req, res) => {
    try {
        const { email: rawEmail } = req.body;
        const email = rawEmail?.toLowerCase();

        if (!email) {
            return res.status(400).json({ message: 'Please provide an email', errorType: 'MISSING_EMAIL' });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'No account found with this email', errorType: 'EMAIL_NOT_FOUND' });
        }

        // Check if user has a password (Google-only users won't have one)
        if (!user.password) {
            return res.status(400).json({ message: 'This account uses Google Sign-In. Please login with Google.', errorType: 'GOOGLE_ACCOUNT' });
        }

        // Email exists and has password
        res.json({ exists: true, hasPassword: true });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, loginUser, firebaseSyncUser, checkEmail };
