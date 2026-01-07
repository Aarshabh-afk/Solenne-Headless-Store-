/**
 * Product Content Generator
 * Automatically generates engaging product descriptions and features
 * based on product type/category when Shopify data is missing
 */

const PRODUCT_TEMPLATES = {
  lamp: {
    features: [
      'Premium materials with minimalist design aesthetic',
      'Warm, adjustable ambient lighting',
      'Eco-conscious LED technology with low energy consumption',
      'Easy installation and modern form factor'
    ],
    special: 'This lamp is more than functional lighting—it\'s a design statement. Engineered for the discerning home, it brings focused illumination without visual clutter. The craftsmanship ensures durability that will outlast trends.'
  },
  watch: {
    features: [
      'Precision mechanical or quartz movement',
      'Sapphire crystal scratch-resistant face',
      'Water-resistant construction for daily wear',
      'Premium materials with timeless design'
    ],
    special: 'Every component is chosen with precision. The dial minimizes visual noise while the case is engineered for longevity. This is a timepiece that transcends fashion, becoming a heirloom piece you\'ll treasure for decades.'
  },
  shoe: {
    features: [
      'Premium leather or sustainable materials',
      'Ergonomic support for all-day comfort',
      'Durable sole engineered for performance',
      'Versatile design that pairs with any wardrobe'
    ],
    special: 'We obsess over the fit because your comfort is non-negotiable. The sole is engineered to absorb impact, the upper is crafted from the finest materials available, and every stitch is placed with intention.'
  },
  bag: {
    features: [
      'Hand-stitched or precision construction',
      'Premium leather or sustainable fabric',
      'Smart organizational compartments',
      'Designed to age beautifully with use'
    ],
    special: 'A bag this carefully made becomes part of your story. It\'s designed to be carried, lived with, and inherited. The construction ensures it will look better next year than this year.'
  },
  scarf: {
    features: [
      'Luxurious natural fiber blend',
      'Hand-finished edges',
      'Perfect weight and drape',
      'Hypoallergenic and sustainable'
    ],
    special: 'This scarf defies its lightness with substantial warmth. The weave moves with you, creating an effortless elegance that elevates any outfit. It\'s designed to be your everyday luxury.'
  },
  sunglasses: {
    features: [
      'UV400 protection with premium lenses',
      'Lightweight yet durable frame materials',
      'Precision-engineered optics',
      'Timeless design that transcends trends'
    ],
    special: 'Beyond protection, these sunglasses are about clarity—literal and figurative. The optics are precision-calibrated, the frame is engineered for comfort, and the design is deliberately timeless.'
  },
  home: {
    features: [
      'Handcrafted with attention to detail',
      'Premium natural materials',
      'Versatile aesthetic for any interior',
      'Built to last generations'
    ],
    special: 'Home decor this thoughtful becomes invisible—it simply belongs. Every piece is selected or crafted to enhance your space without demanding attention, creating an environment of quiet luxury.'
  },
  fashion: {
    features: [
      'Premium fabrics with superior quality',
      'Precision tailoring and construction',
      'Versatile design for multiple occasions',
      'Sustainable and ethical production'
    ],
    special: 'Luxury isn\'t about loud statements—it\'s about the confidence that comes from knowing something is perfectly made. This piece reflects that philosophy in every thread.'
  },
};

/**
 * Infer product type from title, category, or tags
 */
function inferProductType(product) {
  const text = `${product.name} ${product.category} ${(product.tags || []).join(' ')}`.toLowerCase();

  if (text.includes('lamp') || text.includes('light')) return 'lamp';
  if (text.includes('watch') || text.includes('timepiece')) return 'watch';
  if (text.includes('shoe') || text.includes('sneaker') || text.includes('boot') || text.includes('sandal')) return 'shoe';
  if (text.includes('bag') || text.includes('tote') || text.includes('backpack') || text.includes('purse') || text.includes('handbag')) return 'bag';
  if (text.includes('scarf') || text.includes('shawl')) return 'scarf';
  if (text.includes('sunglasses') || text.includes('glasses') || text.includes('aviator')) return 'sunglasses';
  if (text.includes('home') || text.includes('decor') || text.includes('vase') || text.includes('plant')) return 'home';
  if (text.includes('fashion') || text.includes('apparel') || text.includes('clothing')) return 'fashion';

  return 'fashion'; // Default
}

/**
 * Generate rich product content if missing from Shopify
 */
function generateProductContent(product) {
  const type = inferProductType(product);
  const template = PRODUCT_TEMPLATES[type] || PRODUCT_TEMPLATES.fashion;

  return {
    features: template.features,
    special: template.special,
    type,
  };
}

/**
 * Enrich a Shopify product with generated content if needed
 */
function enrichProduct(product) {
  const enriched = { ...product };

  // If features are missing or empty, generate them
  if (!enriched.features || enriched.features.length === 0) {
    const generated = generateProductContent(product);
    enriched.features = generated.features;
    enriched.productType = generated.type;
  }

  // If special description is missing, generate it
  if (!enriched.special) {
    const generated = generateProductContent(product);
    enriched.special = generated.special;
  }

  return enriched;
}

/**
 * Create meaningful short description if missing
 */
function generateShortDesc(product) {
  if (product.shortDesc) return product.shortDesc;

  const type = inferProductType(product);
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
}

export default {
  generateProductContent,
  enrichProduct,
  generateShortDesc,
  inferProductType,
  PRODUCT_TEMPLATES,
};
