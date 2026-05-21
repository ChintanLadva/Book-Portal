const mongoose = require('mongoose');

const storeBookSchema = new mongoose.Schema({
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
    // E-commerce specific fields
    price: { type: Number, required: true, default: 0 },
    mrp: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    salesCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratings: [
        {
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
            rating: { type: Number, required: true, min: 1, max: 5 }
        }
    ],
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('StoreBook', storeBookSchema, 'store_book');
