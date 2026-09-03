const Order = require('../models/Order');
const Cart = require('../models/Cart');
const StoreBook = require('../models/StoreBook');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Generate a random tracking ID
const generateTrackingId = () => {
    return 'BP' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
};

// Place a new order
const placeOrder = async (req, res) => {
    try {
        // Admin cannot place orders
        if (req.user.role === 'admin') {
            return res.status(403).json({ message: 'Admin accounts cannot purchase books' });
        }

        const { shippingAddress, paymentMethod = 'cod' } = req.body;

        // Get user's cart
        const cart = await Cart.findOne({ user: req.user._id }).populate('items.book');
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        // Validate stock and build order items
        const orderItems = [];
        let totalAmount = 0;

        for (const cartItem of cart.items) {
            const book = cartItem.book;

            if (!book) {
                return res.status(400).json({ message: `Book is not available for purchase` });
            }
            if (book.stock < cartItem.quantity) {
                return res.status(400).json({ message: `Insufficient stock for "${book.title}"` });
            }

            orderItems.push({
                book: book._id,
                quantity: cartItem.quantity,
                price: book.price
            });

            totalAmount += book.price * cartItem.quantity;

            // Reduce stock
            book.stock -= cartItem.quantity;
            await book.save();
        }

        // Add shipping charge
        const shipping = totalAmount > 499 ? 0 : 40;
        totalAmount += shipping;

        // Create order
        const estimatedDelivery = new Date();
        estimatedDelivery.setDate(estimatedDelivery.getDate() + 5 + Math.floor(Math.random() * 3)); // 5-7 days

        const order = new Order({
            user: req.user._id,
            items: orderItems,
            totalAmount,
            shippingAddress,
            paymentMethod,
            paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
            orderStatus: 'placed',
            trackingId: generateTrackingId(),
            estimatedDelivery,
            statusHistory: [{
                status: 'placed',
                timestamp: new Date(),
                note: 'Order placed successfully'
            }]
        });

        await order.save();

        // Clear cart
        cart.items = [];
        await cart.save();

        // Populate and return
        const populatedOrder = await Order.findById(order._id)
            .populate('items.book', 'title author coverImage price');

        res.status(201).json(populatedOrder);
    } catch (error) {
        console.error('Place order error:', error);
        res.status(500).json({ message: error.message || 'Failed to place order' });
    }
};

// Get user's orders
const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .populate('items.book', 'title author coverImage price')
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
    }
};

// Get single order details
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('items.book', 'title author coverImage price')
            .populate('user', 'fullName email');

        if (!order) return res.status(404).json({ message: 'Order not found' });

        // Only allow the order owner or admin to view
        if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to view this order' });
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch order', error: error.message });
    }
};

// Update order status (admin only)
const updateOrderStatus = async (req, res) => {
    try {
        const { status, note = '' } = req.body;

        const validStatuses = ['placed', 'processing', 'ready_to_ship', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        // Forward-only status validation
        const statusOrder = { 'placed': 0, 'processing': 1, 'ready_to_ship': 2, 'shipped': 3, 'out_for_delivery': 4, 'delivered': 5 };
        
        if (order.orderStatus === 'cancelled') {
            return res.status(400).json({ message: 'Cannot update a cancelled order' });
        }
        
        if (status !== 'cancelled') {
            if (statusOrder[status] <= statusOrder[order.orderStatus]) {
                return res.status(400).json({ message: 'Order status can only move forward and cannot go backwards' });
            }
        }

        order.orderStatus = status;
        order.statusHistory.push({
            status,
            timestamp: new Date(),
            note: note || `Order ${status}`
        });

        if (status === 'delivered') {
            order.paymentStatus = 'paid';
        }

        if (status === 'cancelled') {
            // Restore stock
            for (const item of order.items) {
                await StoreBook.findByIdAndUpdate(item.book, {
                    $inc: { stock: item.quantity }
                });
            }
        }

        await order.save();

        const updatedOrder = await Order.findById(order._id)
            .populate('items.book', 'title author coverImage price');

        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update order status', error: error.message });
    }
};

// Cancel order (user)
const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (['shipped', 'out_for_delivery', 'delivered', 'cancelled'].includes(order.orderStatus)) {
            return res.status(400).json({ message: 'Order cannot be cancelled at this stage' });
        }

        order.orderStatus = 'cancelled';
        order.statusHistory.push({
            status: 'cancelled',
            timestamp: new Date(),
            note: 'Cancelled by user'
        });

        // Restore stock
        for (const item of order.items) {
            await StoreBook.findByIdAndUpdate(item.book, {
                $inc: { stock: item.quantity }
            });
        }

        await order.save();

        const updatedOrder = await Order.findById(order._id)
            .populate('items.book', 'title author coverImage price');

        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: 'Failed to cancel order', error: error.message });
    }
};

// Get all orders (admin)
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('items.book', 'title author coverImage price')
            .populate('user', 'fullName email')
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
    }
};

// Create Razorpay order for store checkout
const createStoreRazorpayOrder = async (req, res) => {
    try {
        // Admin cannot place orders
        if (req.user.role === 'admin') {
            return res.status(403).json({ message: 'Admin accounts cannot purchase books' });
        }

        const cart = await Cart.findOne({ user: req.user._id }).populate('items.book');
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        let totalAmount = 0;
        for (const item of cart.items) {
            if (!item.book) return res.status(400).json({ message: 'A book in your cart is no longer available' });
            totalAmount += item.book.price * item.quantity;
        }

        const shipping = totalAmount > 499 ? 0 : 40;
        const finalAmount = totalAmount + shipping;

        const options = {
            amount: finalAmount * 100, // paise
            currency: 'INR',
            receipt: `store_${Date.now()}`,
            notes: { userId: req.user._id.toString() },
        };

        const order = await razorpay.orders.create(options);
        res.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        console.error('Store create Razorpay order error:', error);
        res.status(500).json({ message: error.message || 'Failed to create payment order' });
    }
};

// Verify Razorpay payment and place store order
const verifyStorePayment = async (req, res) => {
    try {
        // Admin cannot place orders
        if (req.user.role === 'admin') {
            return res.status(403).json({ message: 'Admin accounts cannot purchase books' });
        }

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, shippingAddress } = req.body;

        const sign = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(sign)
            .digest('hex');

        if (expectedSign !== razorpay_signature) {
            return res.status(400).json({ message: 'Payment verification failed' });
        }

        // Payment verified — now place the order
        const cart = await Cart.findOne({ user: req.user._id }).populate('items.book');
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        const orderItems = [];
        let totalAmount = 0;

        for (const cartItem of cart.items) {
            const book = cartItem.book;
            if (!book) return res.status(400).json({ message: 'Book not available' });
            if (book.stock < cartItem.quantity) {
                return res.status(400).json({ message: `Insufficient stock for "${book.title}"` });
            }
            orderItems.push({ book: book._id, quantity: cartItem.quantity, price: book.price });
            totalAmount += book.price * cartItem.quantity;
            book.stock -= cartItem.quantity;
            await book.save();
        }

        const shipping = totalAmount > 499 ? 0 : 40;
        totalAmount += shipping;

        const estimatedDelivery = new Date();
        estimatedDelivery.setDate(estimatedDelivery.getDate() + 5 + Math.floor(Math.random() * 3));

        const order = new Order({
            user: req.user._id,
            items: orderItems,
            totalAmount,
            shippingAddress,
            paymentMethod: 'online',
            paymentStatus: 'paid',
            orderStatus: 'placed',
            trackingId: generateTrackingId(),
            estimatedDelivery,
            statusHistory: [{ status: 'placed', timestamp: new Date(), note: 'Order placed via online payment' }]
        });

        await order.save();
        cart.items = [];
        await cart.save();

        const populatedOrder = await Order.findById(order._id)
            .populate('items.book', 'title author coverImage price');

        res.status(201).json(populatedOrder);
    } catch (error) {
        console.error('Store verify payment error:', error);
        res.status(500).json({ message: error.message || 'Payment verification failed' });
    }
};

module.exports = { placeOrder, getOrders, getOrderById, updateOrderStatus, cancelOrder, getAllOrders, createStoreRazorpayOrder, verifyStorePayment };
