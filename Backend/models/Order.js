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
        enum: ['placed', 'processing', 'ready_to_ship', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'],
        default: 'placed'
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
orderSchema.pre('save', async function () {
    if (this.isNew) {
        let counter = await Counter.findById('orderNumber');
        if (!counter) {
            // Initialize counter if it doesn't exist
            counter = new Counter({ _id: 'orderNumber', seq: 999 });
            try {
                await counter.save();
            } catch (err) {
                // Ignore duplicate key error if another process already created it
                if (err.code !== 11000) throw err;
            }
        }

        counter = await Counter.findByIdAndUpdate(
            'orderNumber',
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );

        this.orderNumber = counter.seq;
    }
});

module.exports = mongoose.model('Order', orderSchema, 'store_order');
