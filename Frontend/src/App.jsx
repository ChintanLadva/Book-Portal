import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import AboutUs from './pages/AboutUs';
import Settings from './pages/Settings';
import Books from './pages/Books';
import BookDetails from './pages/BookDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import MyLibrary from './pages/MyLibrary';
import Premium from './pages/Premium';
import Payment from './pages/Payment';
import NotFound from './pages/NotFound';
import { AuthProvider, useAuth } from './context/AuthContext';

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

// Wrapper component to handle conditional layout based on current route
const knownRoutes = ['/', '/admin', '/books', '/settings', '/profile', '/my-library', '/premium', '/payment', '/aboutus'];

const AppLayout = ({ children }) => {
  const location = useLocation();
  const path = location.pathname;
  const isAuthPage = path === '/login' || path === '/register';
  const isKnownRoute = knownRoutes.includes(path) || path.startsWith('/books/');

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
      <Router>
        <ScrollToTop />
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
            <Route path="/books" element={<Books />} />
            <Route path="/aboutus" element={<AboutUs />} />
            <Route path="/books/:id" element={<BookDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/my-library" element={<ProtectedRoute><MyLibrary /></ProtectedRoute>} />
            <Route path="/premium" element={<Premium />} />
            <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppLayout>
      </Router>
    </AuthProvider>
  );
}

export default App;
