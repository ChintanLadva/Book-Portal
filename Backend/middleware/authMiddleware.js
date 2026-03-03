const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (token === 'null' || token === 'undefined') {
        token = null;
    }

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
            User.findById(decoded.id).select('-password')
                .then(user => {
                    if (user) {
                        req.user = user;
                        next();
                    } else {
                        res.status(401).json({ message: 'User not found' });
                    }
                })
                .catch(error => {
                    res.status(401).json({ message: 'Not authorized, token failed' });
                });
            return;
        } catch (error) {
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    res.status(401).json({ message: 'Not authorized, no token' });
};

const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Admin only.' });
    }
};

module.exports = { protect, adminOnly };
