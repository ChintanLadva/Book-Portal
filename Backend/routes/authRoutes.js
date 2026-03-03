const express = require('express');
const router = express.Router();
const { registerUser, loginUser, firebaseSyncUser } = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/firebase-sync', firebaseSyncUser);

module.exports = router;
