export type CurrencyCode = 'ARS' | 'USD' | 'EUR' | 'BRL' | 'CLP' | 'UYU';

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
  exchangeRate: number; // Against base currency (USD)
  formatPrice: (amount: number) => string;
}

// We treat USD as our base currency internally for conversion calculations
export const CURRENCIES: Record<CurrencyCode, Currency> = {
  ARS: {
    code: 'ARS',
    symbol: '$',
    name: 'Argentine Peso',
    locale: 'es-AR',
    exchangeRate: 1000,
    formatPrice: (amount) => {
      // Examples: ARS → $ 25.000
      return `$ ${amount.toLocaleString('es-AR', { maximumFractionDigits: 0 })}`;
    }
  },
  USD: {
    code: 'USD',
    symbol: 'US$',
    name: 'US Dollar',
    locale: 'en-US',
    exchangeRate: 1,
    formatPrice: (amount) => {
      // Examples: USD → US$ 25.00
      return `US$ ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    locale: 'es-ES',
    exchangeRate: 0.92,
    formatPrice: (amount) => {
      // Examples: EUR → € 25,00
      return `€ ${amount.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
  },
  BRL: {
    code: 'BRL',
    symbol: 'R$',
    name: 'Brazilian Real',
    locale: 'pt-BR',
    exchangeRate: 5.0,
    formatPrice: (amount) => {
      // Examples: BRL → R$ 25,00
      return `R$ ${amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
  },
  CLP: {
    code: 'CLP',
    symbol: 'CLP $',
    name: 'Chilean Peso',
    locale: 'es-CL',
    exchangeRate: 950,
    formatPrice: (amount) => {
      // Examples: CLP → CLP $25.000
      return `CLP $${amount.toLocaleString('es-CL', { maximumFractionDigits: 0 })}`;
    }
  },
  UYU: {
    code: 'UYU',
    symbol: '$U',
    name: 'Uruguayan Peso',
    locale: 'es-UY',
    exchangeRate: 40,
    formatPrice: (amount) => {
      // Examples: UYU → $U 25.000
      return `$U ${amount.toLocaleString('es-UY', { maximumFractionDigits: 0 })}`;
    }
  }
};

/**
 * Converts a base price (assumed to be stored in EUR right now since old values were like 340€, 
 * but for logic purity, let's treat the stored number as EUR since old prices were EUR, 
 * so base = EUR). Wait, if base = EUR, the exchangeRate for EUR should be 1?
 * The old system used '€', so prices like 340 were 340 EUR.
 * Let's convert from EUR (base) to Target Currency.
 */
export function convertPrice(basePriceEur: number, targetCurrency: CurrencyCode): number {
  if (targetCurrency === 'EUR') return basePriceEur;
  
  // First convert EUR to USD
  const priceUsd = basePriceEur / CURRENCIES.EUR.exchangeRate;
  
  // Then USD to target
  return priceUsd * CURRENCIES[targetCurrency].exchangeRate;
}

export function formatConvertedPrice(basePriceEur: number, targetCurrency: CurrencyCode): string {
  const converted = convertPrice(basePriceEur, targetCurrency);
  return CURRENCIES[targetCurrency].formatPrice(converted);
}
