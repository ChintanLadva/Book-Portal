const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const User = require('../models/User');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @desc    Create Razorpay order
// @route   POST /api/payment/create-order
// @access  Private
const createOrder = async (req, res) => {
    try {
        const { planId, planName, amount } = req.body;

        const options = {
            amount: amount * 100, // Razorpay expects amount in paise
            currency: 'INR',
            receipt: `receipt_${Date.now()}`,
            notes: {
                planId,
                planName,
                userId: req.user._id.toString(),
            },
        };

        const order = await razorpay.orders.create(options);

        // Save order to DB
        await Payment.create({
            userId: req.user._id,
            razorpayOrderId: order.id,
            planId,
            planName,
            amount,
            status: 'created',
        });

        res.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: 'Failed to create order', error: error.message });
    }
};

// @desc    Verify Razorpay payment
// @route   POST /api/payment/verify
// @access  Private
const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planId } = req.body;

        // Verify signature
        const sign = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(sign)
            .digest('hex');

        if (expectedSign !== razorpay_signature) {
            return res.status(400).json({ message: 'Payment verification failed' });
        }

        // Update payment record
        await Payment.findOneAndUpdate(
            { razorpayOrderId: razorpay_order_id },
            {
                razorpayPaymentId: razorpay_payment_id,
                razorpaySignature: razorpay_signature,
                status: 'paid',
            }
        );

        // Calculate premium expiry based on plan
        const now = new Date();
        let expiryDate;
        if (planId === '1-month') {
            expiryDate = new Date(now.setMonth(now.getMonth() + 1));
        } else if (planId === '6-months') {
            expiryDate = new Date(now.setMonth(now.getMonth() + 6));
        } else if (planId === '12-months') {
            expiryDate = new Date(now.setFullYear(now.getFullYear() + 1));
        }

        // Update user premium status
        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            {
                isPremium: true,
                premiumPlan: planId,
                premiumExpiry: expiryDate,
                razorpayPaymentId: razorpay_payment_id,
            },
            { new: true }
        ).select('-password');

        res.json({
            message: 'Payment verified successfully',
            user: updatedUser,
        });
    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({ message: 'Payment verification failed', error: error.message });
    }
};

module.exports = { createOrder, verifyPayment };
