/**
 * Currency System Module
 * Handles currency detection, conversion, caching, and management
 * 
 * Features:
 * - Auto-detect user country from IP
 * - Fetch live FX rates from public API (with 6-12 hour cache)
 * - Convert prices client-side
 * - Persist user's manual currency selection
 * - Graceful error handling with USD fallback
 */

const CACHE_KEY = 'fx_rates_cache';
const CURRENCY_KEY = 'user_currency';
const CONSENT_KEY = 'cookie_consent';
const CACHE_DURATION = 8 * 60 * 60 * 1000; // 8 hours

// Currency code to country mapping
const COUNTRY_CURRENCY_MAP = {
  IN: 'INR', // India
  GB: 'GBP', // UK
  DE: 'EUR', // Germany
  FR: 'EUR', // France
  IT: 'EUR', // Italy
  ES: 'EUR', // Spain
  NL: 'EUR', // Netherlands
  BE: 'EUR', // Belgium
  AT: 'EUR', // Austria
  CH: 'CHF', // Switzerland
  SE: 'SEK', // Sweden
  NO: 'NOK', // Norway
  DK: 'DKK', // Denmark
  PL: 'PLN', // Poland
  CZ: 'CZK', // Czech Republic
  AU: 'AUD', // Australia
  CA: 'CAD', // Canada
  JP: 'JPY', // Japan
  SG: 'SGD', // Singapore
  HK: 'HKD', // Hong Kong
  CN: 'CNY', // China
  BR: 'BRL', // Brazil
  MX: 'MXN', // Mexico
  AE: 'AED', // UAE
  SA: 'SAR', // Saudi Arabia
  ZA: 'ZAR', // South Africa
};

const CURRENCY_SYMBOLS = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  JPY: '¥',
  CAD: 'C$',
  AUD: 'A$',
  CHF: 'Fr',
  SEK: 'kr',
  NOK: 'kr',
  DKK: 'kr',
  PLN: 'zł',
  CZK: 'Kč',
  SGD: 'S$',
  HKD: 'HK$',
  CNY: '¥',
  BRL: 'R$',
  MXN: '$',
  AED: 'د.إ',
  SAR: 'ر.س',
  ZAR: 'R',
};

// Locale mapping for proper Intl formatting (keeps grouping/decimals correct)
const CURRENCY_LOCALES = {
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
  INR: 'en-IN',
  JPY: 'ja-JP',
  CAD: 'en-CA',
  AUD: 'en-AU',
  CHF: 'de-CH',
  SEK: 'sv-SE',
  NOK: 'nb-NO',
  DKK: 'da-DK',
  PLN: 'pl-PL',
  CZK: 'cs-CZ',
  SGD: 'en-SG',
  HKD: 'zh-HK',
  CNY: 'zh-CN',
  BRL: 'pt-BR',
  MXN: 'es-MX',
  AED: 'ar-AE',
  SAR: 'ar-SA',
  ZAR: 'en-ZA',
};

/**
 * Get cached FX rates or fetch new ones if expired
 */
async function getFXRates() {
  const cached = getCachedRates();
  if (cached) {
    console.log('💾 Using cached FX rates');
    return cached;
  }

  try {
    console.log('🔄 Fetching fresh FX rates...');
    // Using exchangerate-api.com free tier (no auth required)
    const response = await fetch(
      'https://api.exchangerate-api.com/v4/latest/USD',
      { headers: { 'Accept': 'application/json' } }
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const rates = data.rates;

    // Cache the rates
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      rates,
      timestamp: Date.now(),
    }));

    console.log('✅ FX rates cached successfully');
    return rates;
  } catch (error) {
    console.error('⚠️ FX API error (using cached or defaults):', error.message);
    // Return defaults if API fails
    return getDefaultRates();
  }
}

/**
 * Get cached rates if still valid
 */
function getCachedRates() {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const { rates, timestamp } = JSON.parse(cached);
    const age = Date.now() - timestamp;

    if (age > CACHE_DURATION) {
      console.log('⏰ Cache expired, will fetch new rates');
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return rates;
  } catch (e) {
    console.warn('Cache read error:', e.message);
    return null;
  }
}

/**
 * Fallback rates (default conversions if API fails)
 */
function getDefaultRates() {
  return {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    INR: 83.5,
    JPY: 149.5,
    CAD: 1.36,
    AUD: 1.54,
    CHF: 0.88,
    SEK: 10.5,
    NOK: 10.8,
    DKK: 6.85,
    PLN: 4.0,
    CZK: 23.0,
    SGD: 1.35,
    HKD: 7.8,
    CNY: 7.2,
    BRL: 4.97,
    MXN: 16.9,
    AED: 3.67,
    SAR: 3.75,
    ZAR: 18.5,
  };
}

/**
 * Detect user's country from IP and map to currency
 */
async function detectUserCurrency() {
  // Map a country code to our supported currency using strict rules
  function mapCountryToCurrency(countryCode) {
    if (!countryCode) return 'USD';
    const cc = countryCode.toUpperCase();

    const EU_COUNTRIES = new Set(['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES']);

    if (cc === 'IN') return 'INR';
    if (cc === 'US') return 'USD';
    if (cc === 'GB') return 'GBP';
    if (EU_COUNTRIES.has(cc) || cc === 'EU') return 'EUR';
    if (cc === 'AE') return 'AED';
    if (cc === 'CA') return 'CAD';
    if (cc === 'AU') return 'AUD';
    if (cc === 'JP') return 'JPY';

    return 'USD';
  }

  try {
    console.log('🌍 Detecting user location (ipapi.co)...');
    const response = await fetch('https://ipapi.co/json/', { headers: { 'Accept': 'application/json' } });
    if (response && response.ok) {
      const data = await response.json();
      const countryCode = (data && (data.country_code || data.country)) ? (data.country_code || data.country) : null;
      if (countryCode) {
        const mapped = mapCountryToCurrency(countryCode);
        console.log(`Country detected: ${countryCode}`);
        console.log(`Currency set to: ${mapped}`);
        return mapped;
      }
    }
  } catch (err) {
    console.warn('⚠️ IP detection failed:', err && err.message ? err.message : err);
  }

  // Fallback to navigator.language
  try {
    const lang = (navigator.language || navigator.userLanguage || 'en-US');
    const parts = lang.split('-');
    const region = parts[1] ? parts[1].toUpperCase() : null;
    if (region) {
      const mapped = mapCountryToCurrency(region);
      console.log(`Country detected via navigator.language: ${region}`);
      console.log(`Currency set to: ${mapped}`);
      return mapped;
    }
  } catch (e) {
    // ignore
  }

  console.log('Country detected: (unknown)');
  console.log('Currency set to: USD');
  return 'USD';
}

/**
 * Convert price from USD to target currency
 */
function convertPrice(usdPrice, targetCurrency, rates) {
  if (!rates[targetCurrency]) {
    console.warn(`⚠️ No rate for ${targetCurrency}, using USD`);
    return usdPrice;
  }
  const rate = rates[targetCurrency];
  return (usdPrice * rate).toFixed(2);
}

/**
 * Format price with currency symbol
 */
function formatPrice(amount, currency) {
  // Ensure numeric value
  const value = typeof amount === 'string' ? Number(amount) : amount;
  const locale = CURRENCY_LOCALES[currency] || navigator.language || 'en-US';

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch (e) {
    // Fallback to simple formatting while preserving decimals
    const symbol = CURRENCY_SYMBOLS[currency] || currency;
    const formatted = (Math.round((value + Number.EPSILON) * 100) / 100).toFixed(2);
    if (['INR', 'JPY', 'CNY', 'PLN', 'CZK', 'SEK', 'NOK', 'DKK', 'ZAR'].includes(currency)) {
      return `${formatted} ${symbol}`;
    }
    return `${symbol}${formatted}`;
  }
}

/**
 * Detect currency from browser locale (synchronous, used after consent)
 */
function detectCurrencyFromNavigator() {
  try {
    const lang = navigator.language || navigator.userLanguage || 'en-US';
    const parts = lang.split('-');
    const region = parts[1] ? parts[1].toUpperCase() : null;
    if (region && COUNTRY_CURRENCY_MAP[region]) return COUNTRY_CURRENCY_MAP[region];
    // Fallback mapping based on language only
    const languageOnly = parts[0].toLowerCase();
    if (languageOnly === 'en') return 'USD';
    if (languageOnly === 'fr' || languageOnly === 'de' || languageOnly === 'es' || languageOnly === 'it') return 'EUR';
    if (languageOnly === 'ja') return 'JPY';
    if (languageOnly === 'zh') return 'CNY';
    return 'USD';
  } catch (e) {
    return 'USD';
  }
}

/**
 * Get user's selected currency (from localStorage or detect)
 */
async function getUserCurrency() {
  // Check if user already selected a currency
  const stored = localStorage.getItem(CURRENCY_KEY);
  if (stored) {
    console.log(`🎯 Using stored currency: ${stored}`);
    return stored;
  }

  // Check if user accepted cookies
  const hasConsent = localStorage.getItem(CONSENT_KEY) === 'true';
  if (!hasConsent) {
    console.log('🚫 No cookie consent, defaulting to USD');
    return 'USD';
  }

  // Auto-detect
  const detected = await detectUserCurrency();
  return detected;
}

/**
 * Set user's currency preference
 */
function setCurrency(currency) {
  localStorage.setItem(CURRENCY_KEY, currency);
  console.log(`💾 Currency set to: ${currency}`);
}

/**
 * Accept cookies and enable currency detection
 */
function acceptCookies() {
  localStorage.setItem(CONSENT_KEY, 'true');
  console.log('✅ Cookies accepted');
  console.log('Cookies accepted');
}

/**
 * Reject cookies and lock to USD
 */
function rejectCookies() {
  localStorage.setItem(CONSENT_KEY, 'false');
  localStorage.setItem(CURRENCY_KEY, 'USD');
  console.log('❌ Cookies rejected, locked to USD');
}

/**
 * Check if user has made a cookie decision
 */
function hasCookieDecision() {
  return localStorage.getItem(CONSENT_KEY) !== null;
}

/**
 * Get all available currencies sorted
 */
function getAvailableCurrencies() {
  return Object.keys(CURRENCY_SYMBOLS).sort();
}

export default {
  getFXRates,
  getCachedRates,
  detectUserCurrency,
  convertPrice,
  formatPrice,
  getUserCurrency,
  setCurrency,
  acceptCookies,
  rejectCookies,
  hasCookieDecision,
  getAvailableCurrencies,
  CURRENCY_SYMBOLS,
};
