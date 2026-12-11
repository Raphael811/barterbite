import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import translations from '../data/translations';

const LanguageContext = createContext(null);

export const languages = [
  { id: 'en', labelKey: 'english', code: 'EN' },
  { id: 'yo', labelKey: 'yoruba', code: 'YO' },
  { id: 'ig', labelKey: 'igbo', code: 'IG' },
  { id: 'ha', labelKey: 'hausa', code: 'HA' },
];

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [userLocation, setUserLocation] = useState({ state: '', city: '' });

  useEffect(() => {
    try {
      const browserLanguage = navigator.language?.split('-')[0];
      if (['yo', 'ig', 'ha'].includes(browserLanguage)) setLanguage(browserLanguage);
    } catch {
      // navigator is unavailable in some test environments; English is fine.
    }
  }, []);

  const t = useCallback(
    (key) => translations[language]?.[key] ?? translations.en[key] ?? String(key),
    [language]
  );

  const value = useMemo(
    () => ({ language, setLanguage, t, userLocation, setUserLocation }),
    [language, t, userLocation]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
