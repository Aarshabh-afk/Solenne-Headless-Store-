# Migration Guide: React to Shopify Theme

## Overview

This theme has been converted from a React-based single-page application to a fully functional Shopify theme. All visual design, animations, and user interactions have been preserved.

## Key Conversions

### 1. React Components → Liquid Templates/Snippets

- **Header Component** → `sections/header.liquid`
- **Product Card** → `snippets/product-card.liquid`
- **Category Nav** → `snippets/category-nav.liquid`
- **Search Modal** → `snippets/search-modal.liquid`
- **Filter Panel** → `snippets/filter-panel.liquid`

### 2. React State → Shopify Cart API

- **Cart State** → Shopify Cart API (`/cart/add.js`, `/cart/change.js`, `/cart.js`)
- **Product Data** → Shopify Product Objects
- **Filtering** → URL Parameters + Liquid Filters

### 3. Framer Motion → CSS/JavaScript

- **Page Transitions** → CSS animations (`fade-in`, `slide-up`, `scale-in`)
- **Scroll Animations** → Intersection Observer API
- **Hover Effects** → CSS transitions
- **Background Parallax** → Vanilla JS scroll listeners

### 4. Product Data Mapping

Original product structure maps to Shopify as follows:

```javascript
// Original React
{
  id: 1,
  name: "Product Name",
  price: 180,
  category: "Shoes",
  tags: ["bestseller"],
  image: "url",
  features: ["feature1", "feature2"],
  special: "description"
}
```

```liquid
{% comment %} Shopify Equivalent {% endcomment %}
{{ product.id }}           → product.id
{{ product.title }}        → product.name
{{ product.price | money }} → product.price
{{ product.type }}         → product.category
{{ product.tags }}         → product.tags
{{ product.featured_image }} → product.image
{{ product.metafields.custom.features }} → product.features
{{ product.description }}  → product.special
```

## Setup Instructions

### Step 1: Upload Theme

1. Zip the `shopify-theme` folder
2. In Shopify Admin, go to **Online Store → Themes**
3. Click **Upload theme**
4. Select the zip file
5. Click **Publish**

### Step 2: Create Pages

1. Go to **Online Store → Pages**
2. Create page: **Categories** (handle: `categories`)
3. Create page: **About** (handle: `about`)

### Step 3: Set Up Products

1. **Product Types**: Use these types for categories:
   - Home
   - Fashion
   - Shoes
   - Bags
   - Watches

2. **Product Tags**: Add tags for collections:
   - `bestseller` - Appears in "Best Selling" section
   - `trending` - Appears in "Trending Now" section
   - `new` - Appears in "New Arrivals" section

3. **Product Metafields** (Optional):
   - Create metafield: `custom.features` (list of single line text)
   - Used for product feature bullets

### Step 4: Create Collections (Optional)

For better organization, create collections:
- **All Products** - Main collection (set as default)
- **Best Selling** - Products tagged `bestseller`
- **Trending** - Products tagged `trending`
- **New Arrivals** - Products tagged `new`

## Functionality Preserved

✅ **Header Navigation** - Shop, Categories, About links
✅ **Search Modal** - Product search functionality
✅ **Filter Panel** - Category, price, sort filters
✅ **Product Grid** - Responsive product cards
✅ **Product Detail Page** - Full product information
✅ **Add to Cart** - Shopify Cart API integration
✅ **Cart Page** - Full cart management (update qty, remove)
✅ **Cart Count** - Real-time cart count updates
✅ **Animations** - All hover effects and transitions
✅ **Background Effects** - Parallax background animations
✅ **Category Navigation** - Icon-based category selector
✅ **Featured Sections** - Best Selling, Trending, New Arrivals

## Differences from Original

1. **No Client-Side Routing** - Uses standard Shopify page navigation
2. **Filtering via URL** - Filters use URL parameters instead of React state
3. **Server-Side Rendering** - All content rendered server-side with Liquid
4. **Shopify Cart** - Uses Shopify's native cart system instead of custom state

## Testing Checklist

- [ ] Header navigation works
- [ ] Search modal opens/closes
- [ ] Filter panel opens/closes
- [ ] Products display correctly
- [ ] Product detail page loads
- [ ] Add to cart works
- [ ] Cart page displays items
- [ ] Quantity updates work
- [ ] Remove from cart works
- [ ] Cart count updates
- [ ] Animations work smoothly
- [ ] Mobile responsive
- [ ] Background effects animate on scroll

## Support

For Shopify theme documentation:
- https://shopify.dev/themes

For theme customization:
- Edit files in `assets/theme.css` for styling
- Edit files in `assets/theme.js` for functionality
- Edit Liquid templates for content structure
