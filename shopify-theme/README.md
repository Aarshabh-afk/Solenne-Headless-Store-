# SOLENNE Shopify Theme

A luxury ecommerce theme converted from React to Shopify Liquid, preserving all original design, animations, and functionality.

## Theme Structure

```
shopify-theme/
├── assets/
│   ├── theme.css          # All styles (preserved from original)
│   └── theme.js           # Cart API & animations (vanilla JS)
├── config/
│   └── settings_schema.json
├── layouts/
│   └── theme.liquid       # Main layout
├── locales/
│   └── en.default.json
├── sections/
│   ├── header.liquid      # Header with navigation & icons
│   └── footer.liquid
├── snippets/
│   ├── category-nav.liquid
│   ├── filter-panel.liquid
│   ├── product-card.liquid
│   └── search-modal.liquid
└── templates/
    ├── index.liquid       # Shop page
    ├── product.liquid     # Product detail page
    ├── cart.liquid        # Cart page
    ├── page.categories.liquid
    └── page.about.liquid
```

## Installation

1. Zip the `shopify-theme` folder
2. Go to Shopify Admin → Online Store → Themes
3. Click "Upload theme" and select the zip file
4. Publish the theme

## Features

- **Pixel-perfect design preservation** - All original styling maintained
- **Shopify Cart API integration** - Full cart functionality using Shopify's native API
- **Vanilla JS animations** - Converted from Framer Motion to CSS/JS
- **Product filtering** - Category, price range, and sort filters
- **Search functionality** - Product search modal
- **Responsive design** - Mobile-friendly layouts
- **Background effects** - Parallax-style background animations

## Product Setup

To match the original product structure:

1. **Product Types**: Use product types to match categories (Home, Fashion, Shoes, Bags, Watches)
2. **Product Tags**: Use tags for collections:
   - `bestseller` - Shows in "Best Selling" section
   - `trending` - Shows in "Trending Now" section
   - `new` - Shows in "New Arrivals" section
3. **Product Metafields** (optional): Add `custom.features` metafield for product features list

## Pages Setup

Create two pages in Shopify Admin:
- **Categories** page (handle: `categories`)
- **About** page (handle: `about`)

## Customization

All styles are in `assets/theme.css`. The theme uses:
- Phosphor Icons (loaded via CDN)
- Custom CSS animations
- Glass morphism effects
- Gradient text effects

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile responsive
- Requires JavaScript enabled

## Notes

- Cart count updates automatically via AJAX
- Product filtering uses URL parameters
- All animations preserved from original React version
- No external dependencies except Phosphor Icons CDN
