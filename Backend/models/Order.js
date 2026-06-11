const mongoose = require('mongoose');

// Counter schema for auto-incrementing order numbers
const counterSchema = new mongoose.Schema({
    _id: { type: String, required: true },
    seq: { type: Number, default: 999 }
});

const Counter = mongoose.models.Counter || mongoose.model('Counter', counterSchema);

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: Number,
        unique: true,
        sparse: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [{
        book: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'StoreBook',
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        price: {
            type: Number,
            required: true
        }
    }],
    totalAmount: {
        type: Number,
        required: true
    },
    shippingAddress: {
        fullName: { type: String, required: true },
        phone: { type: String, required: true },
        address: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true }
    },
    paymentMethod: {
        type: String,
        enum: ['cod', 'online'],
        default: 'cod'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending'
    },
    orderStatus: {
        type: String,
        enum: ['pending', 'placed', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'],
        default: 'pending'
    },
    trackingId: {
        type: String,
        default: ''
    },
    estimatedDelivery: {
        type: Date
    },
    statusHistory: [{
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String, default: '' }
    }]
}, { timestamps: true });

// Pre-save hook to auto-increment orderNumber starting from 1000
orderSchema.pre('save', async function (next) {
    if (this.isNew) {
        try {
            const counter = await Counter.findByIdAndUpdate(
                'orderNumber',
                { $inc: { seq: 1 } },
                { new: true, upsert: true }
            );
            this.orderNumber = counter.seq < 1000 ? 1000 : counter.seq;
            // If counter was just created with default 999, increment gave 1000
        } catch (error) {
            return next(error);
        }
    }
    next();
});

module.exports = mongoose.model('Order', orderSchema, 'store_order');
