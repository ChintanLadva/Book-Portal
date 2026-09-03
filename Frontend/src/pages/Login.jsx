import React, { useState } from "react";
import { Mail, Lock, Eye, EyeOff, BookOpen, ArrowRight, ArrowLeft } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useMode } from "../context/ModeContext";
import { motion } from "framer-motion";
import { auth } from '../services/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({ email: "", password: "", });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [resetEmailSending, setResetEmailSending] = useState(false);
    const { login, loginWithGoogle } = useAuth();
    const { switchToRead } = useMode();
    const navigate = useNavigate();
    const location = useLocation();
    const [successMessage, setSuccessMessage] = useState(location.state?.message || "");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const user = await login(formData.email, formData.password);
            switchToRead();
            navigate("/");
        } catch (err) {
            if (err.errorType === 'EMAIL_NOT_FOUND') {
                setError("No account found with this email");
            } else if (err.errorType === 'GOOGLE_ACCOUNT') {
                setError("This account uses Google Sign-In. Please login with Google.");
            } else if (err.code === 'auth/invalid-credential' || (err.message && err.message.includes('auth/invalid-credential'))) {
                setError("Your Password is incorrect");
            } else {
                setError(err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async () => {
        if (!formData.email) {
            setError("Please enter your email address first.");
            return;
        }

        setError("");
        setSuccessMessage("");
        setResetEmailSending(true);

        try {
            await sendPasswordResetEmail(auth, formData.email);
            setSuccessMessage(`Password reset link sent to ${formData.email}!`);
        } catch (err) {
            let errorMsg = 'Failed to send reset email.';
            if (err.code === 'auth/user-not-found') {
                errorMsg = 'No account found with this email.';
            } else if (err.code === 'auth/too-many-requests') {
                errorMsg = 'Too many attempts. Please try again later.';
            } else if (err.code === 'auth/invalid-email') {
                errorMsg = 'Invalid email address.';
            }
            setError(errorMsg);
        } finally {
            setResetEmailSending(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setError("");
        setGoogleLoading(true);
        try {
            await loginWithGoogle();
            switchToRead();
            navigate("/");
        } catch (err) {
            setError(err.message);
        } finally {
            setGoogleLoading(false);
        }
    };

    return (
        <div className="h-screen w-full flex bg-gray-50/50 overflow-hidden">
            {/* Left Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative overflow-y-auto">
                {/* Back Button */}
                <Link to="/">
                    <motion.button
                        whileHover={{ scale: 1.1, x: -5 }}
                        whileTap={{ scale: 0.9 }}
                        className="absolute top-8 left-8 p-3 bg-white rounded-2xl shadow-xl border border-gray-100 text-gray-400 hover:text-golden transition-colors group z-10"
                    >
                        <ArrowLeft size={24} />
                    </motion.button>
                </Link>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="max-w-md w-full my-auto"
                >
                    {/* Logo & Header */}
                    <div className="text-center mb-10 mt-12 lg:mt-0">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="inline-block mb-6"
                        >
                            <span className="px-6 py-2 bg-golden/10 text-golden text-sm font-black uppercase tracking-[0.3em] rounded-full border border-golden/20">
                                Login
                            </span>
                        </motion.div>
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight bodoni-branding">
                            Book<span className="text-golden">Portal</span>
                        </h1>
                        <p className="text-gray-500 mt-3 font-medium">Welcome back! Please enter your details.</p>
                    </div>

                    <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-gray-200/50 border border-gray-100">
                        {successMessage && (
                            <div className="mb-6 px-4 py-3 bg-green-50 border border-green-100 text-green-600 text-sm font-bold rounded-2xl">
                                {successMessage}
                            </div>
                        )}
                        {error && (
                            <div className="mb-6 px-4 py-3 bg-red-50 border border-red-100 text-red-600 text-sm font-bold rounded-2xl">
                                {error}
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Email */}
                            <div className="space-y-2">
                                <label className="block mb-2 text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-golden transition-colors" />
                                    <input
                                        type="email"
                                        required
                                        value={formData.email}
                                        placeholder="your@email.com"
                                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50/50 border border-gray-100 focus:bg-white focus:border-golden focus:ring-4 focus:ring-golden/5 outline-none transition-all font-semibold text-gray-700 lowercase"
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value.toLowerCase() })}
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="space-y-2">
                                <label className="block mb-2 text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-golden transition-colors" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        placeholder="••••••••"
                                        className="w-full pl-12 pr-12 py-4 rounded-2xl bg-gray-50/50 border border-gray-100 focus:bg-white focus:border-golden focus:ring-4 focus:ring-golden/5 outline-none transition-all font-semibold text-gray-700"
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-golden transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                                <div className="text-right">
                                    <button
                                        type="button"
                                        onClick={handleForgotPassword}
                                        disabled={resetEmailSending}
                                        className="text-xs text-gray-400 font-bold hover:text-golden transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {resetEmailSending ? "Sending..." : "Forgot Password?"}
                                    </button>
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02, translateY: -2 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={loading}
                                className={`w-full py-4 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-yellow-600/20 flex items-center justify-center gap-3 group ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                            >
                                {loading ? "Signing In..." : "Sign In"}
                                {!loading && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
                            </motion.button>
                        </form>

                        {/* Divider */}
                        <div className="flex items-center gap-4 my-6">
                            <div className="flex-1 h-px bg-gray-200"></div>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Or</span>
                            <div className="flex-1 h-px bg-gray-200"></div>
                        </div>

                        {/* Google Sign-In Button */}
                        <motion.button
                            whileHover={{ scale: 1.02, translateY: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleGoogleSignIn}
                            disabled={googleLoading}
                            className={`w-full py-4 bg-white border-2 border-gray-200 hover:border-golden/50 text-gray-700 rounded-2xl font-bold text-base shadow-lg hover:shadow-xl flex items-center justify-center gap-3 transition-all ${googleLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.24 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            {googleLoading ? "Signing In..." : "Sign in with Google"}
                        </motion.button>

                        {/* Footer */}
                        <div className="mt-10 text-center">
                            <p className="text-sm text-gray-400 font-medium">
                                New here?
                                <Link to="/register" className="ml-2 text-golden font-bold hover:underline">Create an account</Link>
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Right Side - Image Panel */}
            <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="hidden lg:block lg:w-1/2 bg-cover bg-center relative overflow-hidden"
                style={{ backgroundImage: `url('/login-illustration.png')` }}
            >
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10 flex flex-col justify-end p-16">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.4 }}
                    >
                        <div className="w-16 h-1 bg-golden mb-6 rounded-full"></div>
                        <h2 className="text-white text-5xl font-black bodoni-branding drop-shadow-lg mb-4 leading-tight">
                            Welcome Back to<br />Your Library
                        </h2>
                        <p className="text-gray-200 text-lg font-medium max-w-md drop-shadow-md">
                            Continue your journey through our vast collection of literature, knowledge, and compelling stories.
                        </p>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
