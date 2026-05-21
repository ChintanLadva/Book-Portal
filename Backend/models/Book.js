const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    description: { type: String, default: '' },
    isbn: { type: String, default: '' },
    genre: { type: String, default: '' },
    publisher: { type: String, default: '' },
    publishedYear: { type: Number },
    pages: { type: Number },
    language: { type: String, default: 'English' },
    coverImage: { type: String, default: '' },
    pdfFile: { type: String, default: '' },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratings: [
        {
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
            rating: { type: Number, required: true, min: 1, max: 5 }
        }
    ],
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // E-commerce fields for BookStore mode
    price: { type: Number, default: 0 },
    mrp: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    salesCount: { type: Number, default: 0 },
    isBuyable: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema, 'book');
