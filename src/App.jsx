import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import AuthModal from './components/AuthModal';
import BottomNav from './components/BottomNav';
import CartBar from './components/CartBar';
import CartDrawer from './components/CartDrawer';
import CheckoutSheet from './components/CheckoutSheet';
import Navbar from './components/Navbar';
import { CampusProvider } from './contexts/CampusContext';
import { CartProvider } from './contexts/CartContext';
import { FirebaseProvider } from './contexts/FirebaseContext';
import Account from './pages/Account';
import Feed from './pages/Feed';
import Orders from './pages/Orders';
import Preview from './pages/Preview';
import SellerDashboard from './pages/SellerDashboard';
import Shop from './pages/Shop';

const NAV_PATHS = {
  feed: '/',
  orders: '/orders',
  seller: '/sell',
  account: '/account',
};

const Shell = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const go = useCallback(
    (target) => {
      if (target.name === 'shop') {
        navigate(`/shop/${target.shopId}`);
        return;
      }
      navigate(NAV_PATHS[target.name] ?? '/');
    },
    [navigate]
  );

  const active = location.pathname.startsWith('/shop')
    ? 'feed'
    : location.pathname.startsWith('/orders')
      ? 'orders'
      : location.pathname.startsWith('/sell')
        ? 'seller'
        : location.pathname.startsWith('/account')
          ? 'account'
          : 'feed';

  return (
    <div className="min-h-screen bg-gray-50 pb-16 text-gray-900 lg:pb-0">
      <Navbar onOpenCart={() => setCartOpen(true)} onOpenAuth={() => setAuthOpen(true)} onNavigate={go} />

      <Routes>
        <Route path="/" element={<Feed onOpenAuth={() => setAuthOpen(true)} />} />
        <Route path="/shop/:shopId" element={<Shop onOpenAuth={() => setAuthOpen(true)} />} />
        <Route path="/orders" element={<Orders onOpenAuth={() => setAuthOpen(true)} onOpenCart={() => setCartOpen(true)} />} />
        <Route path="/sell" element={<SellerDashboard onOpenAuth={() => setAuthOpen(true)} />} />
        <Route path="/account" element={<Account onOpenAuth={() => setAuthOpen(true)} />} />
        <Route path="/preview" element={<Preview />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <footer className="hidden border-t border-gray-200 bg-white lg:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 text-xs text-gray-500">
          <span>
            © {new Date().getFullYear()} BarterBite — student commerce, campus by campus.
          </span>
          <span className="flex items-center gap-3">
            <Link to="/preview" className="font-semibold text-brand-600 hover:underline">
              UI preview
            </Link>
            <span>Made in Nigeria 🇳🇬</span>
          </span>
        </div>
      </footer>

      <BottomNav active={active} onNavigate={go} />

      {!cartOpen && !checkoutOpen && <CartBar onOpen={() => setCartOpen(true)} />}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
        onBrowse={(shopId) => {
          setCartOpen(false);
          navigate(`/shop/${shopId}`);
        }}
      />

      <CheckoutSheet
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onViewOrders={() => navigate('/orders')}
      />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
};

const App = () => (
  <FirebaseProvider>
    <CampusProvider>
      <CartProvider>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </CartProvider>
    </CampusProvider>
  </FirebaseProvider>
);

export default App;
