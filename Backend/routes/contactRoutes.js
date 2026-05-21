const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// POST /api/contact — submit a contact message (public, no auth needed)
router.post('/', async (req, res) => {
    try {
        const { name, email, subject, message, mode = 'read' } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({ message: 'Name, email and message are required.' });
        }

        const contact = await Contact.create({ name, email, subject, message, mode });
        res.status(201).json({ message: 'Message sent successfully!', contact });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
