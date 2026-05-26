import React, { useState, useRef, useEffect } from "react";
import { Mail, Lock, User, Eye, EyeOff, BookOpen, ArrowRight, ArrowLeft, Globe, ChevronDown, Search } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useMode } from "../context/ModeContext";
import { motion, AnimatePresence } from "framer-motion";
import ReactCountryFlag from "react-country-flag";

const countries = [
    { name: "Afghanistan", code: "AF" }, { name: "Albania", code: "AL" }, { name: "Algeria", code: "DZ" }, { name: "Andorra", code: "AD" }, { name: "Angola", code: "AO" },
    { name: "Argentina", code: "AR" }, { name: "Armenia", code: "AM" }, { name: "Australia", code: "AU" }, { name: "Austria", code: "AT" }, { name: "Azerbaijan", code: "AZ" },
    { name: "Bahamas", code: "BS" }, { name: "Bahrain", code: "BH" }, { name: "Bangladesh", code: "BD" }, { name: "Barbados", code: "BB" }, { name: "Belarus", code: "BY" },
    { name: "Belgium", code: "BE" }, { name: "Belize", code: "BZ" }, { name: "Benin", code: "BJ" }, { name: "Bhutan", code: "BT" }, { name: "Bolivia", code: "BO" },
    { name: "Bosnia and Herzegovina", code: "BA" }, { name: "Botswana", code: "BW" }, { name: "Brazil", code: "BR" }, { name: "Brunei", code: "BN" }, { name: "Bulgaria", code: "BG" },
    { name: "Burkina Faso", code: "BF" }, { name: "Burundi", code: "BI" }, { name: "Cabo Verde", code: "CV" }, { name: "Cambodia", code: "KH" }, { name: "Cameroon", code: "CM" },
    { name: "Canada", code: "CA" }, { name: "Central African Republic", code: "CF" }, { name: "Chad", code: "TD" }, { name: "Chile", code: "CL" }, { name: "China", code: "CN" },
    { name: "Colombia", code: "CO" }, { name: "Comoros", code: "KM" }, { name: "Congo", code: "CG" }, { name: "Costa Rica", code: "CR" }, { name: "Croatia", code: "HR" },
    { name: "Cuba", code: "CU" }, { name: "Cyprus", code: "CY" }, { name: "Czech Republic", code: "CZ" }, { name: "Denmark", code: "DK" }, { name: "Djibouti", code: "DJ" },
    { name: "Dominica", code: "DM" }, { name: "Dominican Republic", code: "DO" }, { name: "Ecuador", code: "EC" }, { name: "Egypt", code: "EG" }, { name: "El Salvador", code: "SV" },
    { name: "Equatorial Guinea", code: "GQ" }, { name: "Eritrea", code: "ER" }, { name: "Estonia", code: "EE" }, { name: "Eswatini", code: "SZ" }, { name: "Ethiopia", code: "ET" },
    { name: "Fiji", code: "FJ" }, { name: "Finland", code: "FI" }, { name: "France", code: "FR" }, { name: "Gabon", code: "GA" }, { name: "Gambia", code: "GM" },
    { name: "Georgia", code: "GE" }, { name: "Germany", code: "DE" }, { name: "Ghana", code: "GH" }, { name: "Greece", code: "GR" }, { name: "Grenada", code: "GD" },
    { name: "Guatemala", code: "GT" }, { name: "Guinea", code: "GN" }, { name: "Guinea-Bissau", code: "GW" }, { name: "Guyana", code: "GY" }, { name: "Haiti", code: "HT" },
    { name: "Honduras", code: "HN" }, { name: "Hungary", code: "HU" }, { name: "Iceland", code: "IS" }, { name: "India", code: "IN" }, { name: "Indonesia", code: "ID" },
    { name: "Iran", code: "IR" }, { name: "Iraq", code: "IQ" }, { name: "Ireland", code: "IE" }, { name: "Israel", code: "IL" }, { name: "Italy", code: "IT" },
    { name: "Jamaica", code: "JM" }, { name: "Japan", code: "JP" }, { name: "Jordan", code: "JO" }, { name: "Kazakhstan", code: "KZ" }, { name: "Kenya", code: "KE" },
    { name: "Kiribati", code: "KI" }, { name: "Kosovo", code: "XK" }, { name: "Kuwait", code: "KW" }, { name: "Kyrgyzstan", code: "KG" }, { name: "Laos", code: "LA" },
    { name: "Latvia", code: "LV" }, { name: "Lebanon", code: "LB" }, { name: "Lesotho", code: "LS" }, { name: "Liberia", code: "LR" }, { name: "Libya", code: "LY" },
    { name: "Liechtenstein", code: "LI" }, { name: "Lithuania", code: "LT" }, { name: "Luxembourg", code: "LU" }, { name: "Madagascar", code: "MG" }, { name: "Malawi", code: "MW" },
    { name: "Malaysia", code: "MY" }, { name: "Maldives", code: "MV" }, { name: "Mali", code: "ML" }, { name: "Malta", code: "MT" }, { name: "Marshall Islands", code: "MH" },
    { name: "Mauritania", code: "MR" }, { name: "Mauritius", code: "MU" }, { name: "Mexico", code: "MX" }, { name: "Micronesia", code: "FM" }, { name: "Moldova", code: "MD" },
    { name: "Monaco", code: "MC" }, { name: "Mongolia", code: "MN" }, { name: "Montenegro", code: "ME" }, { name: "Morocco", code: "MA" }, { name: "Mozambique", code: "MZ" },
    { name: "Myanmar", code: "MM" }, { name: "Namibia", code: "NA" }, { name: "Nauru", code: "NR" }, { name: "Nepal", code: "NP" }, { name: "Netherlands", code: "NL" },
    { name: "New Zealand", code: "NZ" }, { name: "Nicaragua", code: "NI" }, { name: "Niger", code: "NE" }, { name: "Nigeria", code: "NG" }, { name: "North Korea", code: "KP" },
    { name: "North Macedonia", code: "MK" }, { name: "Norway", code: "NO" }, { name: "Oman", code: "OM" }, { name: "Pakistan", code: "PK" }, { name: "Palau", code: "PW" },
    { name: "Palestine", code: "PS" }, { name: "Panama", code: "PA" }, { name: "Papua New Guinea", code: "PG" }, { name: "Paraguay", code: "PY" }, { name: "Peru", code: "PE" },
    { name: "Philippines", code: "PH" }, { name: "Poland", code: "PL" }, { name: "Portugal", code: "PT" }, { name: "Qatar", code: "QA" }, { name: "Romania", code: "RO" },
    { name: "Russia", code: "RU" }, { name: "Rwanda", code: "RW" }, { name: "Saint Kitts and Nevis", code: "KN" }, { name: "Saint Lucia", code: "LC" },
    { name: "Samoa", code: "WS" }, { name: "San Marino", code: "SM" }, { name: "Sao Tome and Principe", code: "ST" }, { name: "Saudi Arabia", code: "SA" },
    { name: "Senegal", code: "SN" }, { name: "Serbia", code: "RS" }, { name: "Seychelles", code: "SC" }, { name: "Sierra Leone", code: "SL" }, { name: "Singapore", code: "SG" },
    { name: "Slovakia", code: "SK" }, { name: "Slovenia", code: "SI" }, { name: "Solomon Islands", code: "SB" }, { name: "Somalia", code: "SO" }, { name: "South Africa", code: "ZA" },
    { name: "South Korea", code: "KR" }, { name: "South Sudan", code: "SS" }, { name: "Spain", code: "ES" }, { name: "Sri Lanka", code: "LK" }, { name: "Sudan", code: "SD" },
    { name: "Suriname", code: "SR" }, { name: "Sweden", code: "SE" }, { name: "Switzerland", code: "CH" }, { name: "Syria", code: "SY" }, { name: "Taiwan", code: "TW" },
    { name: "Tajikistan", code: "TJ" }, { name: "Tanzania", code: "TZ" }, { name: "Thailand", code: "TH" }, { name: "Timor-Leste", code: "TL" }, { name: "Togo", code: "TG" },
    { name: "Tonga", code: "TO" }, { name: "Trinidad and Tobago", code: "TT" }, { name: "Tunisia", code: "TN" }, { name: "Turkey", code: "TR" }, { name: "Turkmenistan", code: "TM" },
    { name: "Tuvalu", code: "TV" }, { name: "Uganda", code: "UG" }, { name: "Ukraine", code: "UA" }, { name: "United Arab Emirates", code: "AE" }, { name: "United Kingdom", code: "GB" },
    { name: "United States", code: "US" }, { name: "Uruguay", code: "UY" }, { name: "Uzbekistan", code: "UZ" }, { name: "Vanuatu", code: "VU" }, { name: "Vatican City", code: "VA" },
    { name: "Venezuela", code: "VE" }, { name: "Vietnam", code: "VN" }, { name: "Yemen", code: "YE" }, { name: "Zambia", code: "ZM" }, { name: "Zimbabwe", code: "ZW" }
];

const Register = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({ fullName: "", email: "", password: "", country: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [countryOpen, setCountryOpen] = useState(false);
    const [countrySearch, setCountrySearch] = useState("");
    const countryRef = useRef(null);
    const { register, loginWithGoogle } = useAuth();
    const { switchToRead } = useMode();
    const navigate = useNavigate();

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (countryRef.current && !countryRef.current.contains(e.target)) {
                setCountryOpen(false);
                setCountrySearch("");
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const selectedCountry = countries.find(c => c.name === formData.country);
    const filteredCountries = countries.filter(c => c.name.toLowerCase().includes(countrySearch.toLowerCase()));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Password Validation
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])/;
        if (!passwordRegex.test(formData.password)) {
            return setError("Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character.");
        }

        setLoading(true);
        try {
            await register(formData.fullName, formData.email, formData.password, formData.country);
            switchToRead();
            navigate("/");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignUp = async () => {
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
            {/* Left Side - Image Panel */}
            <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="hidden lg:block lg:w-1/2 bg-cover bg-center relative overflow-hidden"
                style={{ backgroundImage: `url('/register-illustration.png')` }}
            >
                {/* Back Button */}
                <Link to="/">
                    <motion.button
                        whileHover={{ scale: 1.1, x: -5 }}
                        whileTap={{ scale: 0.9 }}
                        className="absolute top-8 left-8 p-3 bg-white/20 backdrop-blur-md rounded-2xl shadow-xl border border-white/30 text-white hover:text-golden transition-colors group z-20"
                    >
                        <ArrowLeft size={24} />
                    </motion.button>
                </Link>

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10 flex flex-col justify-end p-16 z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.4 }}
                    >
                        <div className="w-16 h-1 bg-golden mb-6 rounded-full"></div>
                        <h2 className="text-white text-5xl font-black bodoni-branding drop-shadow-lg mb-4 leading-tight">
                            Join Our Global<br />Community
                        </h2>
                        <p className="text-gray-200 text-lg font-medium max-w-md drop-shadow-md">
                            Create an account to track your reading, share reviews, and discover new favorites.
                        </p>
                    </motion.div>
                </div>
            </motion.div>

            {/* Right Side - Register Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative overflow-y-auto">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="max-w-md w-full my-auto py-8"
                >
                    {/* Logo & Header */}
                    <div className="text-center mb-10 mt-12 lg:mt-0">
                        {/* Mobile Back Button (only shown when image panel is hidden) */}
                        <div className="lg:hidden absolute top-8 left-8">
                            <Link to="/">
                                <motion.button
                                    whileHover={{ scale: 1.1, x: -5 }}
                                    whileTap={{ scale: 0.9 }}
                                    className="p-3 bg-white rounded-2xl shadow-lg border border-gray-100 text-gray-400 hover:text-golden transition-colors group z-20"
                                >
                                    <ArrowLeft size={24} />
                                </motion.button>
                            </Link>
                        </div>
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="inline-block mb-6"
                        >
                            <span className="px-6 py-2 bg-golden/10 text-golden text-sm font-black uppercase tracking-[0.3em] rounded-full border border-golden/20">
                                Register
                            </span>
                        </motion.div>
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight bodoni-branding">
                            Join <span className="text-golden">Portal</span>
                        </h1>
                        <p className="text-gray-500 mt-3 font-medium">Create your account to start exploring.</p>
                    </div>

                    <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-gray-200/50 border border-gray-100">
                        {error && (
                            <div className="mb-6 px-4 py-3 bg-red-50 border border-red-100 text-red-600 text-sm font-bold rounded-2xl">
                                {error}
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Full Name */}
                            <div className="space-y-2">
                                <label className="block mb-2 text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-golden transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        placeholder="John Doe"
                                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50/50 border border-gray-100 focus:bg-white focus:border-golden focus:ring-4 focus:ring-golden/5 outline-none transition-all font-semibold text-gray-700"
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    />
                                </div>
                            </div>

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
                            </div>

                            {/* Country */}
                            <div className="space-y-2">
                                <label className="block mb-2 text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Country</label>
                                <div className="relative" ref={countryRef}>
                                    {/* Hidden required input for form validation */}
                                    <input type="text" required value={formData.country} onChange={() => { }} className="sr-only" tabIndex={-1} />

                                    {/* Trigger Button */}
                                    <button
                                        type="button"
                                        onClick={() => { setCountryOpen(!countryOpen); setCountrySearch(""); }}
                                        className={`w-full pl-4 pr-4 py-4 rounded-2xl bg-gray-50/50 border border-gray-100 focus:bg-white focus:border-golden focus:ring-4 focus:ring-golden/5 outline-none transition-all font-semibold cursor-pointer text-left flex items-center gap-3 ${countryOpen ? 'bg-white border-golden ring-4 ring-golden/5' : ''
                                            } ${formData.country ? 'text-gray-700' : 'text-gray-400'}`}
                                    >
                                        {selectedCountry ? (
                                            <>
                                                <ReactCountryFlag countryCode={selectedCountry.code} svg style={{ width: '1.4em', height: '1.4em', borderRadius: '3px' }} />
                                                <span className="flex-1">{selectedCountry.name}</span>
                                            </>
                                        ) : (
                                            <>
                                                <Globe className="w-5 h-5 text-gray-400" />
                                                <span className="flex-1">Select your country</span>
                                            </>
                                        )}
                                        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${countryOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {/* Dropdown */}
                                    <AnimatePresence>
                                        {countryOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                                                transition={{ duration: 0.15 }}
                                                className="absolute z-50 mt-2 w-full bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
                                            >
                                                {/* Search */}
                                                <div className="p-3 border-b border-gray-100">
                                                    <div className="relative">
                                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                        <input
                                                            type="text"
                                                            placeholder="Search country..."
                                                            value={countrySearch}
                                                            onChange={(e) => setCountrySearch(e.target.value)}
                                                            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-gray-50 border border-gray-100 text-sm font-medium text-gray-700 outline-none focus:border-golden focus:bg-white transition-all"
                                                            autoFocus
                                                        />
                                                    </div>
                                                </div>

                                                {/* Country List */}
                                                <div className="max-h-52 overflow-y-auto">
                                                    {filteredCountries.length > 0 ? filteredCountries.map((c) => (
                                                        <button
                                                            key={c.code}
                                                            type="button"
                                                            onClick={() => {
                                                                setFormData({ ...formData, country: c.name });
                                                                setCountryOpen(false);
                                                                setCountrySearch("");
                                                            }}
                                                            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-golden/5 transition-colors cursor-pointer ${formData.country === c.name ? 'bg-golden/10 text-golden' : 'text-gray-700'
                                                                }`}
                                                        >
                                                            <ReactCountryFlag countryCode={c.code} svg style={{ width: '1.3em', height: '1.3em', borderRadius: '2px' }} />
                                                            {c.name}
                                                        </button>
                                                    )) : (
                                                        <div className="p-4 text-center text-sm text-gray-400">No country found</div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02, translateY: -2 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={loading}
                                className={`w-full py-4 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-yellow-600/20 flex items-center justify-center gap-3 group mt-2 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                            >
                                {loading ? "Creating Account..." : "Create Account"}
                                {!loading && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
                            </motion.button>
                        </form>

                        {/* Divider */}
                        <div className="flex items-center gap-4 my-6">
                            <div className="flex-1 h-px bg-gray-200"></div>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Or</span>
                            <div className="flex-1 h-px bg-gray-200"></div>
                        </div>

                        {/* Google Sign-Up Button */}
                        <motion.button
                            whileHover={{ scale: 1.02, translateY: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleGoogleSignUp}
                            disabled={googleLoading}
                            className={`w-full py-4 bg-white border-2 border-gray-200 hover:border-golden/50 text-gray-700 rounded-2xl font-bold text-base shadow-lg hover:shadow-xl flex items-center justify-center gap-3 transition-all ${googleLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.24 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            {googleLoading ? "Signing Up..." : "Sign up with Google"}
                        </motion.button>

                        {/* Footer */}
                        <div className="mt-10 text-center">
                            <p className="text-sm text-gray-400 font-medium">
                                Already have an account?
                                <Link to="/login" className="ml-2 text-golden font-bold hover:underline">Sign in</Link>
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Register;
