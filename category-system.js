/**
 * Category Auto-Assignment System
 * Intelligently categorizes products based on:
 * - Shopify product type
 * - Tags
 * - Title keywords
 */

const CATEGORY_KEYWORDS = {
  Home: ['lamp', 'light', 'vase', 'decor', 'furniture', 'home', 'plant', 'kitchen', 'bedding', 'pillow', 'rug'],
  Fashion: ['shirt', 'pants', 'jacket', 'dress', 'coat', 'apparel', 'clothing', 'sweater', 'top', 'blouse'],
  Shoes: ['shoe', 'sneaker', 'boot', 'sandal', 'loafer', 'pump', 'heel', 'slipper', 'footwear'],
  Bags: ['bag', 'tote', 'backpack', 'purse', 'handbag', 'clutch', 'wallet', 'carry'],
  Watches: ['watch', 'timepiece', 'chronograph', 'smartwatch'],
  Accessories: ['scarf', 'hat', 'belt', 'glove', 'sunglasses', 'glasses', 'tie', 'jewelry'],
};

const CATEGORY_PRIORITY = ['Watches', 'Shoes', 'Bags', 'Accessories', 'Fashion', 'Home'];

/**
 * Auto-detect product category from various signals
 */
function autoAssignCategory(product) {
  const text = `${product.name} ${product.category || ''} ${(product.tags || []).join(' ')}`.toLowerCase();

  // Check each category for keyword matches
  const matches = {};
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const matchCount = keywords.filter(kw => text.includes(kw)).length;
    if (matchCount > 0) {
      matches[category] = matchCount;
    }
  }

  // Return category with most keyword matches, or fallback
  if (Object.keys(matches).length > 0) {
    const sorted = Object.entries(matches).sort((a, b) => b[1] - a[1]);
    const topCategory = sorted[0][0];
    console.log(`📁 Auto-assigned ${product.name} → ${topCategory}`);
    return topCategory;
  }

  // If existing category is valid, keep it
  if (product.category && product.category !== 'Shopify Product') {
    return product.category;
  }

  console.log(`📁 No category match for ${product.name}, defaulting to Fashion`);
  return 'Fashion';
}

/**
 * Batch assign categories to product list
 */
function assignCategories(products) {
  return products.map(p => ({
    ...p,
    category: autoAssignCategory(p),
  }));
}

/**
 * Get all available categories in priority order
 */
function getAvailableCategories() {
  return CATEGORY_PRIORITY;
}

/**
 * Validate that products match their assigned categories
 * (Helpful for debugging)
 */
function validateCategories(products) {
  const issues = [];
  products.forEach(p => {
    const assigned = autoAssignCategory(p);
    if (assigned !== p.category) {
      issues.push({
        product: p.name,
        current: p.category,
        suggested: assigned,
      });
    }
  });
  return issues;
}

export default {
  autoAssignCategory,
  assignCategories,
  getAvailableCategories,
  validateCategories,
  CATEGORY_KEYWORDS,
};
