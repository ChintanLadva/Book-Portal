const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    firebaseUid: { type: String, unique: true, sparse: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    profilePic: { type: String, default: '' },
    bio: { type: String, default: "Avid reader and book enthusiast. Exploring the world through literature, one genre at a time." },
    country: { type: String, default: '' },
    library: [
        {
            bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
            status: { type: String, enum: ['reading', 'completed', 'wishlist'], default: 'reading' },
            progress: { type: Number, default: 0, min: 0, max: 100 },
            lastPage: { type: Number, default: 0 },
            totalPages: { type: Number, default: 0 },
            lastRead: { type: Date, default: Date.now }
        }
    ],
    readingGoal: { type: Number, default: 12 },
    isPremium: { type: Boolean, default: false },
    premiumPlan: { type: String, default: '' },
    premiumExpiry: { type: Date, default: null },
    razorpayPaymentId: { type: String, default: '' }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password') || !this.password) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
    if (!this.password) return false;
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
