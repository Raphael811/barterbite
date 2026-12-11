import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { languages, useLanguage } from '../contexts/LanguageContext';

const Navbar = ({ onSignIn }) => {
  const { user, signOutUser } = useAuth();
  const { t, language, setLanguage } = useLanguage();

  const displayName = user?.displayName || (user?.isAnonymous ? t('demoMode') : user?.email?.split('@')[0]);

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <a href="#top" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-emerald-700">
          <span aria-hidden="true">🍲</span>
          {t('appName')}
        </a>

        <div className="ml-auto flex items-center gap-2">
          <label className="sr-only" htmlFor="language-select">
            {t('language')}
          </label>
          <select
            id="language-select"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-700"
          >
            {languages.map((option) => (
              <option key={option.id} value={option.id}>
                {t(option.labelKey)}
              </option>
            ))}
          </select>

          {user ? (
            <>
              <span className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800 sm:flex">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                  {displayName?.[0]?.toUpperCase() ?? 'G'}
                </span>
                {displayName}
              </span>
              <button
                type="button"
                onClick={signOutUser}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100"
              >
                {t('logout')}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              {t('login')}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
