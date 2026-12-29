import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import QuickViewModal from './components/QuickViewModal';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import WishlistPage from './pages/WishlistPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AccountPage from './pages/AccountPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

const PAGE_TITLES = {
  '/': 'MAA BOUTIQUE — Elegance in Every Thread',
  '/shop': 'Shop All Collections — MAA BOUTIQUE',
  '/wishlist': 'Your Wishlist — MAA BOUTIQUE',
  '/cart': 'Shopping Bag — MAA BOUTIQUE',
  '/checkout': 'Secure Checkout — MAA BOUTIQUE',
  '/about': 'Our Atelier Story — MAA BOUTIQUE',
  '/contact': 'Contact & Styling — MAA BOUTIQUE',
  '/account': 'My Account — MAA BOUTIQUE',
  '/reset-password': 'Reset Password — MAA BOUTIQUE',
  '/admin': 'Atelier Admin Dashboard — MAA BOUTIQUE',
};

function RouteEffects() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.title = PAGE_TITLES[pathname] || 'MAA BOUTIQUE — Luxury Women\'s Fashion';
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <StoreProvider>
            <RouteEffects />
            <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#382923]">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/product/:slug" element={<ProductDetailPage />} />
                  <Route path="/wishlist" element={<WishlistPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/account" element={<AccountPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
              <QuickViewModal />
              <Toast />
            </div>
          </StoreProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
