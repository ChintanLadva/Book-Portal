const Cart = require('../models/Cart');
const StoreBook = require('../models/StoreBook');

// Get user's cart
const getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.user._id })
            .populate('items.book', 'title author coverImage price mrp stock');

        if (!cart) {
            cart = { items: [], user: req.user._id };
        }

        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch cart', error: error.message });
    }
};

// Add item to cart
const addToCart = async (req, res) => {
    try {
        // Admin cannot add to cart or buy books
        if (req.user.role === 'admin') {
            return res.status(403).json({ message: 'Admin accounts cannot purchase books' });
        }

        const { bookId, quantity = 1 } = req.body;

        // Validate book exists in store_book collection
        const book = await StoreBook.findById(bookId);
        if (!book) return res.status(404).json({ message: 'Book not found in store' });
        if (book.stock < quantity) return res.status(400).json({ message: 'Insufficient stock' });

        let cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            cart = new Cart({ user: req.user._id, items: [] });
        }

        // Check if item already exists in cart
        const existingItem = cart.items.find(item => item.book.toString() === bookId);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.items.push({ book: bookId, quantity });
        }

        await cart.save();

        // Populate and return
        cart = await Cart.findById(cart._id)
            .populate('items.book', 'title author coverImage price mrp stock');

        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: 'Failed to add to cart', error: error.message });
    }
};

// Update cart item quantity
const updateCartItem = async (req, res) => {
    try {
        const { bookId, quantity } = req.body;

        if (quantity < 1) return res.status(400).json({ message: 'Quantity must be at least 1' });

        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart) return res.status(404).json({ message: 'Cart not found' });

        const item = cart.items.find(item => item.book.toString() === bookId);
        if (!item) return res.status(404).json({ message: 'Item not found in cart' });

        // Check stock
        const book = await StoreBook.findById(bookId);
        if (book.stock < quantity) return res.status(400).json({ message: 'Insufficient stock' });

        item.quantity = quantity;
        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate('items.book', 'title author coverImage price mrp stock');

        res.json(updatedCart);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update cart', error: error.message });
    }
};

// Remove item from cart
const removeFromCart = async (req, res) => {
    try {
        const { bookId } = req.params;

        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart) return res.status(404).json({ message: 'Cart not found' });

        cart.items = cart.items.filter(item => item.book.toString() !== bookId);
        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate('items.book', 'title author coverImage price mrp stock');

        res.json(updatedCart);
    } catch (error) {
        res.status(500).json({ message: 'Failed to remove from cart', error: error.message });
    }
};

// Clear cart
const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });
        if (cart) {
            cart.items = [];
            await cart.save();
        }
        res.json({ message: 'Cart cleared', items: [] });
    } catch (error) {
        res.status(500).json({ message: 'Failed to clear cart', error: error.message });
    }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
