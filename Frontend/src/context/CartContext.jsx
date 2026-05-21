import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();
const API_URL = 'http://localhost:5000/api/cart';

export const CartProvider = ({ children }) => {
    const { user } = useAuth();
    const [cart, setCart] = useState({ items: [] });
    const [loading, setLoading] = useState(false);

    const getHeaders = useCallback(() => ({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user?.token}`
    }), [user?.token]);

    // Fetch cart from server
    const fetchCart = useCallback(async () => {
        if (!user?.token) return;
        setLoading(true);
        try {
            const res = await fetch(API_URL, { headers: getHeaders() });
            if (res.ok) {
                const data = await res.json();
                setCart(data);
            }
        } catch (error) {
            console.error('Failed to fetch cart:', error);
        } finally {
            setLoading(false);
        }
    }, [user?.token, getHeaders]);

    useEffect(() => {
        if (user?.token) {
            fetchCart();
        } else {
            setCart({ items: [] });
        }
    }, [user?.token, fetchCart]);

    const addToCart = async (bookId, quantity = 1) => {
        if (!user?.token) return null;
        try {
            const res = await fetch(`${API_URL}/add`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ bookId, quantity })
            });
            const data = await res.json();
            if (res.ok) {
                setCart(data);
                return data;
            }
            throw new Error(data.message);
        } catch (error) {
            console.error('Failed to add to cart:', error);
            throw error;
        }
    };

    const updateQuantity = async (bookId, quantity) => {
        if (!user?.token) return null;
        try {
            const res = await fetch(`${API_URL}/update`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify({ bookId, quantity })
            });
            const data = await res.json();
            if (res.ok) {
                setCart(data);
                return data;
            }
            throw new Error(data.message);
        } catch (error) {
            console.error('Failed to update cart:', error);
            throw error;
        }
    };

    const removeFromCart = async (bookId) => {
        if (!user?.token) return null;
        try {
            const res = await fetch(`${API_URL}/remove/${bookId}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            const data = await res.json();
            if (res.ok) {
                setCart(data);
                return data;
            }
            throw new Error(data.message);
        } catch (error) {
            console.error('Failed to remove from cart:', error);
            throw error;
        }
    };

    const clearCart = async () => {
        if (!user?.token) return null;
        try {
            const res = await fetch(`${API_URL}/clear`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            if (res.ok) {
                setCart({ items: [] });
            }
        } catch (error) {
            console.error('Failed to clear cart:', error);
        }
    };

    const cartItemCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
    const cartTotal = cart?.items?.reduce((sum, item) => sum + (item.book?.price || 0) * item.quantity, 0) || 0;

    return (
        <CartContext.Provider value={{
            cart, loading, cartItemCount, cartTotal,
            addToCart, updateQuantity, removeFromCart, clearCart, fetchCart
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
