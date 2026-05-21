const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        trim: true,
    },
    subject: {
        type: String,
        trim: true,
        default: '',
    },
    message: {
        type: String,
        required: true,
    },
    mode: {
        type: String,
        enum: ['read', 'store'],
        default: 'read',
    }
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema, 'contact');
