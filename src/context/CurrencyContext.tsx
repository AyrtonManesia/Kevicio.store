import React, { createContext, useContext, useState, useEffect } from 'react';
import { CurrencyCode, CURRENCIES, convertPrice, formatConvertedPrice } from '../lib/currency';

interface CurrencyContextType {
  activeCurrency: CurrencyCode;
  setActiveCurrency: (code: CurrencyCode) => void;
  formatPrice: (basePrice: number) => string;
  convertPrice: (basePrice: number) => number;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children, defaultStoreCurrency = 'ARS' }: { children: React.ReactNode, defaultStoreCurrency?: CurrencyCode }) {
  // Try to load user preference from localStorage, fallback to store default
  const [activeCurrency, setActiveCurrencyState] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem('keVICIO_user_currency');
    if (saved && CURRENCIES[saved as CurrencyCode]) {
      return saved as CurrencyCode;
    }
    return defaultStoreCurrency;
  });

  // Whenever the store default changes, update the active currency if the user hasn't explicitly set one
  useEffect(() => {
    const saved = localStorage.getItem('keVICIO_user_currency');
    if (!saved && CURRENCIES[defaultStoreCurrency]) {
      setActiveCurrencyState(defaultStoreCurrency);
    }
  }, [defaultStoreCurrency]);

  const setActiveCurrency = (code: CurrencyCode) => {
    setActiveCurrencyState(code);
    localStorage.setItem('keVICIO_user_currency', code);
  };

  const contextValue = {
    activeCurrency,
    setActiveCurrency,
    formatPrice: (basePrice: number) => formatConvertedPrice(basePrice, activeCurrency),
    convertPrice: (basePrice: number) => convertPrice(basePrice, activeCurrency)
  };

  return (
    <CurrencyContext.Provider value={contextValue}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}
