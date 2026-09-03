import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, googleProvider } from '../services/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';

const AuthContext = createContext();
const API_URL = "http://localhost:5000/api/auth";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load user from localStorage and fetch fresh details on initial load
    useEffect(() => {
        const loadUser = async () => {
            const savedUser = localStorage.getItem('book_portal_user');
            if (savedUser) {
                const parsedUser = JSON.parse(savedUser);
                setUser(parsedUser);

                // Fetch fresh profile data to sync premium status & expiry
                try {
                    // API_URL here is for auth, we need user profile URL. Using absolute path for safety:
                    const response = await fetch('http://localhost:5000/api/users/profile', {
                        headers: { 'Authorization': `Bearer ${parsedUser.token}` }
                    });
                    if (response.ok) {
                        const freshData = await response.json();
                        freshData.token = parsedUser.token; // Preverse the token
                        setUser(freshData);
                        localStorage.setItem('book_portal_user', JSON.stringify(freshData));
                    }
                } catch (error) {
                    console.error('Failed to sync profile data on load:', error);
                }
            }
            setLoading(false);
        };
        loadUser();
    }, []);

    const login = async (email, password) => {
        // Step 1: Check if email exists in backend database
        const checkResponse = await fetch(`${API_URL}/check-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });
        const checkData = await checkResponse.json();

        if (!checkResponse.ok) {
            // Email not found or Google-only account
            const error = new Error(checkData.message);
            error.errorType = checkData.errorType;
            throw error;
        }

        // Step 2: Email exists and has password, now authenticate with Firebase
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;

        // Step 3: Sync with backend MongoDB
        const response = await fetch(`${API_URL}/firebase-sync`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                firebaseUid: firebaseUser.uid,
                email: firebaseUser.email,
                fullName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                profilePic: firebaseUser.photoURL || ''
            }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Login failed');

        setUser(data);
        localStorage.setItem('book_portal_user', JSON.stringify(data));
        return data;
    };

    const register = async (fullName, email, password, country) => {
        // Create user in Firebase
        await createUserWithEmailAndPassword(auth, email, password);

        // Also register with backend for MongoDB + JWT
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullName, email, password, country }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Registration failed');

        // Auto-login after registration
        setUser(data);
        localStorage.setItem('book_portal_user', JSON.stringify(data));
        return data;
    };

    const loginWithGoogle = async () => {
        // Google popup sign in via Firebase
        const result = await signInWithPopup(auth, googleProvider);
        const firebaseUser = result.user;

        // Sync with backend MongoDB
        const response = await fetch(`${API_URL}/firebase-sync`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                firebaseUid: firebaseUser.uid,
                email: firebaseUser.email,
                fullName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                profilePic: firebaseUser.photoURL || ''
            }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Google sign-in failed');

        setUser(data);
        localStorage.setItem('book_portal_user', JSON.stringify(data));
        return data;
    };

    const updateUser = (updatedData) => {
        const newUserData = { ...user, ...updatedData };
        setUser(newUserData);
        localStorage.setItem('book_portal_user', JSON.stringify(newUserData));
    };

    const logout = async () => {
        try {
            await signOut(auth);
        } catch (e) {
            // Firebase sign out may fail if not signed in via Firebase, ignore
        }
        setUser(null);
        localStorage.removeItem('book_portal_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, register, loginWithGoogle, updateUser, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
