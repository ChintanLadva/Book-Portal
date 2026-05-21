import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
// Shared Pages (accessible in both modes)
import Login from './pages/Login';
import Register from './pages/Register';
import AboutUs from './pages/AboutUs';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';

// Read Mode Pages
import Dashboard from './pages/read/Dashboard';
import Books from './pages/read/Books';
import BookDetails from './pages/read/BookDetails';
import MyLibrary from './pages/read/MyLibrary';
import Premium from './pages/read/Premium';
import Payment from './pages/read/Payment';
import AdminPanel from './pages/read/AdminPanel';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ModeProvider, useMode } from './context/ModeContext';
import { CartProvider } from './context/CartContext';

// Store Pages
import StoreDashboard from './pages/store/StoreDashboard';
import Cart from './pages/store/Cart';
import Checkout from './pages/store/Checkout';
import OrderConfirmation from './pages/store/OrderConfirmation';
import MyOrders from './pages/store/MyOrders';
import OrderTracking from './pages/store/OrderTracking';
import StoreBooks from './pages/store/StoreBooks';
import StoreAdminPanel from './pages/store/StoreAdminPanel';
import StoreBookDetails from './pages/store/StoreBookDetails';

// Role-based protection
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

// Mode-exclusive route guards
// Redirects to /store if user is in store mode
const ReadModeOnly = ({ children }) => {
  const { isStoreMode } = useMode();
  if (isStoreMode) return <Navigate to="/store" replace />;
  return children;
};

// Redirects to / if user is in read mode
const StoreModeOnly = ({ children }) => {
  const { isReadMode } = useMode();
  if (isReadMode) return <Navigate to="/" replace />;
  return children;
};

// Smart home route — shows Dashboard or StoreDashboard based on mode
const HomeRoute = () => {
  const { isStoreMode } = useMode();
  return isStoreMode ? <StoreDashboard /> : <Dashboard />;
};

// Wrapper component to handle conditional layout based on current route
const knownRoutes = ['/', '/admin', '/books', '/settings', '/profile', '/my-library', '/premium', '/payment', '/aboutus',
  '/store', '/store/cart', '/store/checkout', '/store/orders', '/store/admin'];

const AppLayout = ({ children }) => {
  const location = useLocation();
  const path = location.pathname;
  const isAuthPage = path === '/login' || path === '/register';
  const isKnownRoute = knownRoutes.includes(path) || path.startsWith('/books/') || path.startsWith('/store/');

  if (isAuthPage || !isKnownRoute) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <div className="flex-1 flex">
        <main className="flex-1 text-gray-800 font-sans">
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ModeProvider>
        <CartProvider>
          <Router>
            <ScrollToTop />
            <AppLayout>
              <Routes>
                {/* Smart Home — renders based on current mode */}
                <Route path="/" element={<HomeRoute />} />

                {/* Shared routes (accessible in both modes) */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/aboutus" element={<AboutUs />} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />

                {/* Read Mode Only Routes — redirect to /store if in store mode */}
                <Route path="/books" element={<ReadModeOnly><Books /></ReadModeOnly>} />
                <Route path="/books/:id" element={<ReadModeOnly><BookDetails /></ReadModeOnly>} />
                <Route path="/my-library" element={<ReadModeOnly><ProtectedRoute><MyLibrary /></ProtectedRoute></ReadModeOnly>} />
                <Route path="/premium" element={<ReadModeOnly><Premium /></ReadModeOnly>} />
                <Route path="/payment" element={<ReadModeOnly><ProtectedRoute><Payment /></ProtectedRoute></ReadModeOnly>} />

                {/* Store Mode Only Routes — redirect to / if in read mode */}
                <Route path="/store" element={<StoreModeOnly><StoreDashboard /></StoreModeOnly>} />
                <Route path="/store/books" element={<StoreModeOnly><StoreBooks /></StoreModeOnly>} />
                <Route path="/store/books/:id" element={<StoreModeOnly><StoreBookDetails /></StoreModeOnly>} />
                <Route path="/store/cart" element={<StoreModeOnly><ProtectedRoute><Cart /></ProtectedRoute></StoreModeOnly>} />
                <Route path="/store/checkout" element={<StoreModeOnly><ProtectedRoute><Checkout /></ProtectedRoute></StoreModeOnly>} />
                <Route path="/store/order-confirmed/:id" element={<StoreModeOnly><ProtectedRoute><OrderConfirmation /></ProtectedRoute></StoreModeOnly>} />
                <Route path="/store/orders" element={<StoreModeOnly><ProtectedRoute><MyOrders /></ProtectedRoute></StoreModeOnly>} />
                <Route path="/store/orders/:id" element={<StoreModeOnly><ProtectedRoute><OrderTracking /></ProtectedRoute></StoreModeOnly>} />
                <Route path="/store/admin" element={<StoreModeOnly><AdminRoute><StoreAdminPanel /></AdminRoute></StoreModeOnly>} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </AppLayout>
          </Router>
        </CartProvider>
      </ModeProvider>
    </AuthProvider>
  );
}

export default App;
