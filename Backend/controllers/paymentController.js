const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { extendUserWithPremiumStatus } = require('../utils/premiumUtil');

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

        // Calculate premium dates based on plan from database
        const startDate = new Date();
        let expiryDate = new Date(startDate);

        const Plan = require('../models/Plan');
        const plan = await Plan.findOne({ planId });
        if (plan && plan.durationInMonths) {
            expiryDate.setMonth(expiryDate.getMonth() + plan.durationInMonths);
        } else {
            // Fallback for legacy plan IDs
            if (planId === '1-month') expiryDate.setMonth(expiryDate.getMonth() + 1);
            else if (planId === '6-months') expiryDate.setMonth(expiryDate.getMonth() + 6);
            else if (planId === '12-months') expiryDate.setFullYear(expiryDate.getFullYear() + 1);
            else expiryDate.setMonth(expiryDate.getMonth() + 1);
        }

        // Update payment record
        await Payment.findOneAndUpdate(
            { razorpayOrderId: razorpay_order_id },
            {
                razorpayPaymentId: razorpay_payment_id,
                razorpaySignature: razorpay_signature,
                status: 'paid',
                startDate: startDate,
                expiryDate: expiryDate,
            }
        );

        // Fetch the user to return and extend it with premium status
        const user = await User.findById(req.user._id).select('-password');
        const augmentedUser = await extendUserWithPremiumStatus(user);

        res.json({
            message: 'Payment verified successfully',
            user: augmentedUser,
        });
    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({ message: 'Payment verification failed', error: error.message });
    }
};

module.exports = { createOrder, verifyPayment };
