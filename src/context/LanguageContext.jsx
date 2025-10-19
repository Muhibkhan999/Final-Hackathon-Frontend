import { createContext, useState, useContext } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('english'); // 'english' or 'urdu'

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'english' ? 'urdu' : 'english'));
  };

  const t = (text) => {
    if (typeof text === 'string') return text;
    return language === 'urdu' && text.urdu ? text.urdu : text.english || text;
  };

  const value = {
    language,
    setLanguage,
    toggleLanguage,
    t,
    isUrdu: language === 'urdu',
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};
