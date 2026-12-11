import React, { useState } from 'react';
import AuthModal from './components/AuthModal';
import Navbar from './components/Navbar';
import { FirebaseProvider } from './contexts/FirebaseContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import Home from './pages/Home';

const Shell = () => {
  const { t } = useLanguage();
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <div id="top" className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar onSignIn={() => setAuthOpen(true)} />
      <Home />
      <footer className="border-t border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {t('appName')} — trade food, build community.</p>
          <p className="text-xs text-gray-400">Made in Nigeria 🇳🇬</p>
        </div>
      </footer>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
};

const App = () => (
  <LanguageProvider>
    <FirebaseProvider>
      <Shell />
    </FirebaseProvider>
  </LanguageProvider>
);

export default App;
