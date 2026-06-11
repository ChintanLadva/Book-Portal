const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { placeOrder, getOrders, getOrderById, updateOrderStatus, cancelOrder, getAllOrders, createStoreRazorpayOrder, verifyStorePayment } = require('../controllers/orderController');

// Razorpay payment routes for store
router.post('/create-razorpay-order', protect, createStoreRazorpayOrder);
router.post('/verify-payment', protect, verifyStorePayment);

// User routes
router.post('/', protect, placeOrder);
router.get('/', protect, getOrders);
router.get('/all', protect, adminOnly, getAllOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id/cancel', protect, cancelOrder);

// Admin routes
router.put('/:id/status', protect, adminOnly, updateOrderStatus);

module.exports = router;
