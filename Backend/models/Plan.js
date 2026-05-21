const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
    planId: {
        type: String,
        required: true,
        unique: true,
    },
    title: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
    duration: {
        type: String,
        required: true,
    },
    durationInMonths: {
        type: Number,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    features: [{
        type: String,
    }],
}, { timestamps: true });

module.exports = mongoose.model('Plan', planSchema, 'plan');
