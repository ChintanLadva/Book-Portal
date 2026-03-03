const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { updateProfile, uploadProfilePic } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5000000 },
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|webp/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);
        if (mimetype && extname) return cb(null, true);
        cb(new Error('Images Only!'), false);
    }
});

router.put('/profile', protect, updateProfile);
router.post('/upload-avatar', protect, upload.single('profilePic'), uploadProfilePic);

module.exports = router;
