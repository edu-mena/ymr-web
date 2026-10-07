import React, { createContext, useContext, useCallback, useState } from 'react';

type Language = 'pt' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
});

export function useLanguage(): LanguageContextType {
  return useContext(LanguageContext);
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Lido de forma síncrona para evitar um primeiro render com o idioma errado
  // (e pedidos duplicados de conteúdo dependente do idioma).
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('ymr_language');
      return saved === 'pt' || saved === 'en' ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = useCallback((lang: Language) => {
    try { localStorage.setItem('ymr_language', lang); } catch { /* ignorar */ }
    setLanguageState(lang);
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}
