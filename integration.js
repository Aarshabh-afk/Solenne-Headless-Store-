/**
 * Main Integration Module
 * Combines all systems: currency, products, categories, sections
 */

// Inline all systems for single-file HTML integration
// This will be injected directly into index.html as inline modules

/**
 * ============================================
 * CURRENCY SYSTEM
 * ============================================
 */

const CACHE_KEY = 'fx_rates_cache';
const CURRENCY_KEY = 'user_currency';
const CONSENT_KEY = 'cookie_consent';
const CACHE_DURATION = 8 * 60 * 60 * 1000; // 8 hours

const COUNTRY_CURRENCY_MAP = {
  IN: 'INR', GB: 'GBP', DE: 'EUR', FR: 'EUR', IT: 'EUR', ES: 'EUR', NL: 'EUR',
  BE: 'EUR', AT: 'EUR', CH: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN',
  CZ: 'CZK', AU: 'AUD', CA: 'CAD', JP: 'JPY', SG: 'SGD', HK: 'HKD', CN: 'CNY',
  BR: 'BRL', MX: 'MXN', AE: 'AED', SA: 'SAR', ZA: 'ZAR', US: 'USD',
};

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥', CAD: 'C$', AUD: 'A$',
  CHF: 'Fr', SEK: 'kr', NOK: 'kr', DKK: 'kr', PLN: 'zł', CZK: 'Kč', SGD: 'S$',
  HKD: 'HK$', CNY: '¥', BRL: 'R$', MXN: '$', AED: 'د.إ', SAR: 'ر.س', ZAR: 'R',
};

const CURRENCY_LOCALES = {
  USD: 'en-US', EUR: 'de-DE', GBP: 'en-GB', INR: 'en-IN', JPY: 'ja-JP',
  CAD: 'en-CA', AUD: 'en-AU', CHF: 'de-CH', SEK: 'sv-SE', NOK: 'nb-NO',
  DKK: 'da-DK', PLN: 'pl-PL', CZK: 'cs-CZ', SGD: 'en-SG', HKD: 'zh-HK',
  CNY: 'zh-CN', BRL: 'pt-BR', MXN: 'es-MX', AED: 'ar-AE', SAR: 'ar-SA', ZAR: 'en-ZA',
};

// Currency utilities
const CurrencySystem = {
  async getFXRates() {
    const cached = this.getCachedRates();
    if (cached) {
      console.log('💾 Using cached FX rates');
      return cached;
    }

    try {
      console.log('🔄 Fetching fresh FX rates...');
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const rates = data.rates;
      localStorage.setItem(CACHE_KEY, JSON.stringify({ rates, timestamp: Date.now() }));
      console.log('✅ FX rates cached successfully');
      return rates;
    } catch (error) {
      console.warn('⚠️ FX API error:', error.message);
      return this.getDefaultRates();
    }
  },

  getCachedRates() {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return null;
      const { rates, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp > CACHE_DURATION) {
        localStorage.removeItem(CACHE_KEY);
        return null;
      }
      return rates;
    } catch (e) {
      console.warn('Cache read error:', e.message);
      return null;
    }
  },

  getDefaultRates() {
    return {
      USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.5, JPY: 149.5, CAD: 1.36, AUD: 1.54,
      CHF: 0.88, SEK: 10.5, NOK: 10.8, DKK: 6.85, PLN: 4.0, CZK: 23.0, SGD: 1.35,
      HKD: 7.8, CNY: 7.2, BRL: 4.97, MXN: 16.9, AED: 3.67, SAR: 3.75, ZAR: 18.5,
    };
  },

  // Map a country code to our supported currency using strict rules
  mapCountryToCurrency(countryCode) {
    if (!countryCode) return 'USD';
    const cc = countryCode.toUpperCase();

    // EU member country codes mapped to EUR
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
  },

  async detectUserCurrency() {
    // Detection priority:
    // 1) IP-based via https://ipapi.co/json/ -> country_code
    // 2) navigator.language fallback
    // 3) default USD
    try {
      console.log('🌍 Detecting user location (ipapi.co)...');
      const response = await fetch('https://ipapi.co/json/');
      if (response && response.ok) {
        const data = await response.json();
        const countryCode = (data && (data.country_code || data.country)) ? (data.country_code || data.country) : null;
        if (countryCode) {
          const mapped = this.mapCountryToCurrency(countryCode);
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
        const mapped = this.mapCountryToCurrency(region);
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
  },

  convertPrice(usdPrice, targetCurrency, rates) {
    if (!rates[targetCurrency]) return usdPrice;
    return (usdPrice * rates[targetCurrency]).toFixed(2);
  },

  formatPrice(amount, currency) {
    const value = typeof amount === 'string' ? Number(amount) : amount;
    const locale = CURRENCY_LOCALES[currency] || navigator.language || 'en-US';
    try {
      return new Intl.NumberFormat(locale, { style: 'currency', currency: currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
    } catch (e) {
      const symbol = CURRENCY_SYMBOLS[currency] || currency;
      const formatted = (Math.round((value + Number.EPSILON) * 100) / 100).toFixed(2);
      if (['INR', 'JPY', 'CNY', 'PLN', 'CZK', 'SEK', 'NOK', 'DKK', 'ZAR'].includes(currency)) {
        return `${formatted} ${symbol}`;
      }
      return `${symbol}${formatted}`;
    }
  },

  detectCurrencyFromNavigator() {
    try {
      const lang = navigator.language || navigator.userLanguage || 'en-US';
      const parts = lang.split('-');
      const region = parts[1] ? parts[1].toUpperCase() : null;
      if (region && COUNTRY_CURRENCY_MAP[region]) return COUNTRY_CURRENCY_MAP[region];
      const languageOnly = parts[0].toLowerCase();
      if (languageOnly === 'en') return 'USD';
      if (languageOnly === 'fr' || languageOnly === 'de' || languageOnly === 'es' || languageOnly === 'it') return 'EUR';
      if (languageOnly === 'ja') return 'JPY';
      if (languageOnly === 'zh') return 'CNY';
      return 'USD';
    } catch (e) {
      return 'USD';
    }
  },

  async getUserCurrency() {
    const stored = localStorage.getItem(CURRENCY_KEY);
    if (stored) {
      console.log(`🎯 Using stored currency: ${stored}`);
      return stored;
    }

    const hasConsent = localStorage.getItem(CONSENT_KEY) === 'true';
    if (!hasConsent) {
      console.log('🚫 No cookie consent, defaulting to USD');
      return 'USD';
    }

    const detected = await this.detectUserCurrency();
    return detected;
  },

  setCurrency(currency) {
    localStorage.setItem(CURRENCY_KEY, currency);
    console.log(`💾 Currency set to: ${currency}`);
  },

  acceptCookies() {
    localStorage.setItem(CONSENT_KEY, 'true');
    console.log('✅ Cookies accepted');
    console.log('Cookies accepted');
  },

  rejectCookies() {
    localStorage.setItem(CONSENT_KEY, 'false');
    localStorage.setItem(CURRENCY_KEY, 'USD');
    console.log('❌ Cookies rejected, locked to USD');
  },

  hasCookieDecision() {
    return localStorage.getItem(CONSENT_KEY) !== null;
  },

  getAvailableCurrencies() {
    return Object.keys(CURRENCY_SYMBOLS).sort();
  },
};

/**
 * ============================================
 * PRODUCT CONTENT GENERATOR
 * ============================================
 */

const PRODUCT_TEMPLATES = {
  lamp: {
    features: ['Premium materials with minimalist design', 'Warm, adjustable ambient lighting', 'Eco-conscious LED technology', 'Easy installation'],
    special: 'This lamp is more than functional lighting—it\'s a design statement. Engineered for the discerning home, it brings focused illumination without visual clutter.'
  },
  watch: {
    features: ['Precision mechanical or quartz movement', 'Sapphire crystal scratch-resistant face', 'Water-resistant construction', 'Premium materials with timeless design'],
    special: 'Every component is chosen with precision. The dial minimizes visual noise while the case is engineered for longevity.'
  },
  shoe: {
    features: ['Premium leather or sustainable materials', 'Ergonomic support for all-day comfort', 'Durable sole engineered for performance', 'Versatile design'],
    special: 'We obsess over the fit because your comfort is non-negotiable. The sole is engineered to absorb impact, the upper is crafted from the finest materials.'
  },
  bag: {
    features: ['Hand-stitched or precision construction', 'Premium leather or sustainable fabric', 'Smart organizational compartments', 'Designed to age beautifully'],
    special: 'A bag this carefully made becomes part of your story. It\'s designed to be carried, lived with, and inherited.'
  },
  scarf: {
    features: ['Luxurious natural fiber blend', 'Hand-finished edges', 'Perfect weight and drape', 'Hypoallergenic and sustainable'],
    special: 'This scarf defies its lightness with substantial warmth. The weave moves with you, creating effortless elegance.'
  },
  sunglasses: {
    features: ['UV400 protection with premium lenses', 'Lightweight yet durable frame materials', 'Precision-engineered optics', 'Timeless design'],
    special: 'Beyond protection, these sunglasses are about clarity. The optics are precision-calibrated, the frame is engineered for comfort.'
  },
  home: {
    features: ['Handcrafted with attention to detail', 'Premium natural materials', 'Versatile aesthetic for any interior', 'Built to last generations'],
    special: 'Home decor this thoughtful becomes invisible—it simply belongs. Every piece enhances your space without demanding attention.'
  },
  fashion: {
    features: ['Premium fabrics with superior quality', 'Precision tailoring and construction', 'Versatile design for multiple occasions', 'Sustainable and ethical production'],
    special: 'Luxury isn\'t about loud statements—it\'s about the confidence that comes from knowing something is perfectly made.'
  },
};

const ProductContent = {
  inferProductType(product) {
    const text = `${product.name} ${product.category} ${(product.tags || []).join(' ')}`.toLowerCase();
    if (text.includes('lamp') || text.includes('light')) return 'lamp';
    if (text.includes('watch')) return 'watch';
    if (text.includes('shoe') || text.includes('sneaker') || text.includes('boot')) return 'shoe';
    if (text.includes('bag') || text.includes('tote') || text.includes('backpack') || text.includes('handbag')) return 'bag';
    if (text.includes('scarf')) return 'scarf';
    if (text.includes('sunglasses') || text.includes('glasses')) return 'sunglasses';
    if (text.includes('home') || text.includes('decor')) return 'home';
    return 'fashion';
  },

  generateProductContent(product) {
    const type = this.inferProductType(product);
    const template = PRODUCT_TEMPLATES[type] || PRODUCT_TEMPLATES.fashion;
    return { features: template.features, special: template.special, type };
  },

  enrichProduct(product) {
    const enriched = { ...product };
    if (!enriched.features || enriched.features.length === 0) {
      const gen = this.generateProductContent(product);
      enriched.features = gen.features;
      enriched.productType = gen.type;
    }
    if (!enriched.special) {
      const gen = this.generateProductContent(product);
      enriched.special = gen.special;
    }
    return enriched;
  },

  generateShortDesc(product) {
    if (product.shortDesc) return product.shortDesc;
    const type = this.inferProductType(product);
    const adjectives = {
      lamp: 'Sculptural lighting that transforms ambient space',
      watch: 'Precision timepiece for the discerning collector',
      shoe: 'Premium footwear engineered for comfort',
      bag: 'Artisanal carry-all designed to age beautifully',
      scarf: 'Luxurious wrap that elevates any ensemble',
      sunglasses: 'UV-protected style reimagined with clarity',
      home: 'Thoughtfully designed piece for your sanctuary',
      fashion: 'Premium apparel reflecting understated luxury',
    };
    return adjectives[type] || `Luxury ${type} crafted with meticulous attention to detail.`;
  },
};

/**
 * ============================================
 * CATEGORY SYSTEM
 * ============================================
 */

const CATEGORY_KEYWORDS = {
  Home: ['lamp', 'light', 'vase', 'decor', 'furniture', 'home', 'plant', 'kitchen'],
  Fashion: ['shirt', 'pants', 'jacket', 'dress', 'coat', 'apparel', 'clothing'],
  Shoes: ['shoe', 'sneaker', 'boot', 'sandal', 'loafer', 'pump', 'footwear'],
  Bags: ['bag', 'tote', 'backpack', 'purse', 'handbag', 'clutch'],
  Watches: ['watch', 'timepiece', 'chronograph'],
  Accessories: ['scarf', 'hat', 'belt', 'glove', 'sunglasses', 'glasses'],
};

const CategorySystem = {
  autoAssignCategory(product) {
    const text = `${product.name} ${product.category || ''} ${(product.tags || []).join(' ')}`.toLowerCase();
    const matches = {};
    for (const [cat, kws] of Object.entries(CATEGORY_KEYWORDS)) {
      const cnt = kws.filter(k => text.includes(k)).length;
      if (cnt > 0) matches[cat] = cnt;
    }
    if (Object.keys(matches).length > 0) {
      const top = Object.entries(matches).sort((a, b) => b[1] - a[1])[0][0];
      console.log(`📁 Auto-assigned ${product.name} → ${top}`);
      return top;
    }
    if (product.category && product.category !== 'Shopify Product') return product.category;
    return 'Fashion';
  },

  assignCategories(products) {
    return products.map(p => ({ ...p, category: this.autoAssignCategory(p) }));
  },

  getAvailableCategories() {
    return ['Watches', 'Shoes', 'Bags', 'Accessories', 'Fashion', 'Home'];
  },
};

/**
 * ============================================
 * PRODUCT SECTIONS
 * ============================================
 */

const ProductSections = {
  getBestSelling(products, limit = 4) {
    if (!products || products.length === 0) return [];
    const tagged = products.filter(p => p.tags?.includes('bestseller'));
    if (tagged.length > 0) {
      console.log(`⭐ Found ${tagged.length} bestseller-tagged products`);
      return tagged.slice(0, limit);
    }
    console.log('💡 Using heuristic for best sellers');
    return [...products].sort((a, b) => b.price - a.price).slice(0, limit);
  },

  getTrendingNow(products, limit = 4) {
    if (!products || products.length === 0) return [];
    const tagged = products.filter(p => p.tags?.includes('trending'));
    if (tagged.length > 0) {
      console.log(`🔥 Found ${tagged.length} trending-tagged products`);
      return tagged.slice(0, limit);
    }
    console.log('💡 Using heuristic for trending');
    return [...products].slice(0, limit);
  },

  getNewArrivals(products, limit = 4) {
    if (!products || products.length === 0) return [];
    const tagged = products.filter(p => p.tags?.includes('new'));
    if (tagged.length > 0) {
      console.log(`🆕 Found ${tagged.length} new-tagged products`);
      return tagged.slice(0, limit);
    }
    console.log('💡 Using heuristic for new arrivals');
    return [...products].reverse().slice(0, limit);
  },

  populateSections(products) {
    if (!products || products.length === 0) {
      return { bestSelling: [], trendingNow: [], newArrivals: [] };
    }

    const bestSelling = this.getBestSelling(products, 4);
    const bestSellingIds = new Set(bestSelling.map(p => p.id));

    const poolForTrending = products.filter(p => !bestSellingIds.has(p.id));
    const trendingNow = this.getTrendingNow(poolForTrending, 4);
    const trendingIds = new Set(trendingNow.map(p => p.id));

    const poolForNew = poolForTrending.filter(p => !trendingIds.has(p.id));
    const newArrivals = this.getNewArrivals(poolForNew, 4);

    console.log(`📊 Sections populated: ${bestSelling.length} bestsellers, ${trendingNow.length} trending, ${newArrivals.length} new`);

    return { bestSelling, trendingNow, newArrivals };
  },
};

// Export as global window objects for use in inline scripts
window.CurrencySystem = CurrencySystem;
window.ProductContent = ProductContent;
window.CategorySystem = CategorySystem;
window.ProductSections = ProductSections;

export default {
  CurrencySystem,
  ProductContent,
  CategorySystem,
  ProductSections,
};
