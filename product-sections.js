/**
 * Product Section Logic
 * Intelligently populates:
 * - Best Selling
 * - Trending Now
 * - New Arrivals
 */

/**
 * Get products for "Best Selling" section
 * Strategy: Products with 'bestseller' tag, or high price + many products
 */
function getBestSelling(products, limit = 4) {
  if (!products || products.length === 0) return [];

  // First, try to find products with 'bestseller' tag
  const tagged = products.filter(p => p.tags?.includes('bestseller'));
  if (tagged.length > 0) {
    console.log(`⭐ Found ${tagged.length} bestseller-tagged products`);
    return tagged.slice(0, limit);
  }

  // Fallback: High-priced, diverse products (luxury heuristic)
  console.log('💡 Using heuristic for best sellers (high price + variety)');
  const sorted = [...products]
    .sort((a, b) => b.price - a.price)
    .slice(0, limit);
  
  return sorted;
}

/**
 * Get products for "Trending Now" section
 * Strategy: Products with 'trending' tag, or recently added
 */
function getTrendingNow(products, limit = 4) {
  if (!products || products.length === 0) return [];

  // First, try products tagged as 'trending'
  const tagged = products.filter(p => p.tags?.includes('trending'));
  if (tagged.length > 0) {
    console.log(`🔥 Found ${tagged.length} trending-tagged products`);
    return tagged.slice(0, limit);
  }

  // Fallback: Recently added products (use date if available)
  console.log('💡 Using heuristic for trending (recent additions)');
  const sorted = [...products]
    .sort((a, b) => {
      // If createdAt exists, use it; otherwise use reverse order
      const aDate = a.createdAt || a.id;
      const bDate = b.createdAt || b.id;
      return bDate > aDate ? 1 : -1;
    })
    .slice(0, limit);

  return sorted;
}

/**
 * Get products for "New Arrivals" section
 * Strategy: Products with 'new' tag, or latest products
 */
function getNewArrivals(products, limit = 4) {
  if (!products || products.length === 0) return [];

  // First, try products tagged as 'new'
  const tagged = products.filter(p => p.tags?.includes('new'));
  if (tagged.length > 0) {
    console.log(`🆕 Found ${tagged.length} new-tagged products`);
    return tagged.slice(0, limit);
  }

  // Fallback: Latest created products
  console.log('💡 Using heuristic for new arrivals (latest created)');
  const sorted = [...products]
    .sort((a, b) => {
      const aDate = a.createdAt || new Date(a.id).getTime();
      const bDate = b.createdAt || new Date(b.id).getTime();
      return bDate - aDate;
    })
    .slice(0, limit);

  return sorted;
}

/**
 * Populate all section products
 * Ensures no duplicates between sections
 */
function populateSections(products) {
  if (!products || products.length === 0) {
    return {
      bestSelling: [],
      trendingNow: [],
      newArrivals: [],
    };
  }

  const bestSelling = getBestSelling(products, 4);
  const bestSellingIds = new Set(bestSelling.map(p => p.id));

  // Remove best sellers from pool for trending
  const poolForTrending = products.filter(p => !bestSellingIds.has(p.id));
  const trendingNow = getTrendingNow(poolForTrending, 4);
  const trendingIds = new Set(trendingNow.map(p => p.id));

  // Remove both from pool for new arrivals
  const poolForNew = poolForTrending.filter(p => !trendingIds.has(p.id));
  const newArrivals = getNewArrivals(poolForNew, 4);

  console.log(`📊 Sections populated: ${bestSelling.length} bestsellers, ${trendingNow.length} trending, ${newArrivals.length} new`);

  return {
    bestSelling,
    trendingNow,
    newArrivals,
  };
}

/**
 * Check if product should appear in section
 * Useful for determining which products to show
 */
function isBestSeller(product) {
  return product.tags?.includes('bestseller');
}

function isTrending(product) {
  return product.tags?.includes('trending');
}

function isNew(product) {
  return product.tags?.includes('new');
}

export default {
  getBestSelling,
  getTrendingNow,
  getNewArrivals,
  populateSections,
  isBestSeller,
  isTrending,
  isNew,
};
