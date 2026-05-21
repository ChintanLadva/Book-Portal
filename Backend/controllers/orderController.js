const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Book = require('../models/Book');

// Generate a random tracking ID
const generateTrackingId = () => {
    return 'BP' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
};

// Place a new order
const placeOrder = async (req, res) => {
    try {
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

            if (!book.isBuyable) {
                return res.status(400).json({ message: `"${book.title}" is not available for purchase` });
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
        res.status(500).json({ message: 'Failed to place order', error: error.message });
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

        const validStatuses = ['placed', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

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
                await Book.findByIdAndUpdate(item.book, {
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
            await Book.findByIdAndUpdate(item.book, {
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

module.exports = { placeOrder, getOrders, getOrderById, updateOrderStatus, cancelOrder, getAllOrders };
