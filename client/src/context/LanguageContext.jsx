import { createContext, useContext, useState } from 'react';
import { t } from '../utils/i18n.js';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en');

  const setLanguage = (l) => {
    setLang(l);
    localStorage.setItem('lang', l);
  };

  const translate = (key) => t(key, lang);

  return (
    <LanguageContext.Provider value={{ lang, setLanguage, t: translate }}>
      {children}
    </LanguageContext.Provider>
  );
}

const fallback = {
  lang: 'en',
  setLanguage: () => {},
  t: (key) => key,
};

export function useLanguage() {
  return useContext(LanguageContext) || fallback;
}
