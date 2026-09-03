const express = require('express');
const router = express.Router();
const { registerUser, loginUser, firebaseSyncUser, checkEmail } = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/firebase-sync', firebaseSyncUser);
router.post('/check-email', checkEmail);

module.exports = router;
