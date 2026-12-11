import React, { useCallback, useState } from 'react';
import AuthModal from './components/AuthModal';
import BottomNav from './components/BottomNav';
import CartDrawer from './components/CartDrawer';
import CheckoutSheet from './components/CheckoutSheet';
import Navbar from './components/Navbar';
import { CampusProvider } from './contexts/CampusContext';
import { CartProvider } from './contexts/CartContext';
import { FirebaseProvider } from './contexts/FirebaseContext';
import Account from './pages/Account';
import Feed from './pages/Feed';
import Orders from './pages/Orders';
import SellerDashboard from './pages/SellerDashboard';
import Shop from './pages/Shop';

const Shell = () => {
  const [view, setView] = useState({ name: 'feed' });
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const navigate = useCallback((next) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openShop = useCallback(
    (shopId) => {
      navigate({ name: 'shop', shopId });
    },
    [navigate]
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-16 text-gray-900 lg:pb-0">
      <Navbar onOpenCart={() => setCartOpen(true)} onOpenAuth={() => setAuthOpen(true)} onNavigate={navigate} />

      {view.name === 'feed' && <Feed onNavigate={navigate} onOpenShop={openShop} />}
      {view.name === 'shop' && <Shop shopId={view.shopId} onBack={() => navigate({ name: 'feed' })} />}
      {view.name === 'orders' && <Orders onOpenAuth={() => setAuthOpen(true)} onNavigate={navigate} />}
      {view.name === 'seller' && <SellerDashboard onOpenAuth={() => setAuthOpen(true)} />}
      {view.name === 'account' && <Account onOpenAuth={() => setAuthOpen(true)} onNavigate={navigate} />}

      <footer className="hidden border-t border-gray-200 bg-white lg:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 text-xs text-gray-500">
          <span>© {new Date().getFullYear()} BarterBite — student commerce, campus by campus.</span>
          <span>Made in Nigeria 🇳🇬</span>
        </div>
      </footer>

      <BottomNav active={view.name} onNavigate={navigate} />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutSheet
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onViewOrders={() => navigate({ name: 'orders' })}
      />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
};

const App = () => (
  <FirebaseProvider>
    <CampusProvider>
      <CartProvider>
        <Shell />
      </CartProvider>
    </CampusProvider>
  </FirebaseProvider>
);

export default App;
