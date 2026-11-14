# Whitefield Trading Co. L.L.C. — Product Showcase Website

A static, mobile-first product showcase website built for **Whitefield Trading Co. L.L.C.**, a Dubai-based trading and distribution partner for consumer electronics and accessories.

This website serves as a company and product showcase designed to capture high-intent wholesale and retail trade enquiries via **WhatsApp**, **email**, and a serverless **quote preparation form**. Every product displays **"Price on request"** with immediate inquiry pathways.

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm (v9+)

### Installation & Local Development
```bash
# 1. Install dependencies
npm install

# 2. Start the local development server (with hot module replacement)
npm run dev

# 3. Open your browser at:
# http://localhost:5173
```

### Production Build & Preview
```bash
# Build the production bundle into /dist
npm run build

# Preview the production build locally
npm run preview
```

---

## 🛠️ Tech Stack & Architecture

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS with custom brand design tokens
- **Routing**: React Router v7 (`/`, `/products`, `/products/:sku`, `/about`, `/contact`, `*`)
- **Data Layer**: TanStack Query v5 + Client-side CSV parsing of `/public/whitefield_products.csv`
- **Typography**: Local font packages (`@fontsource-variable/outfit`, `@fontsource-variable/dm-sans`, `@fontsource/ibm-plex-mono`) — zero external CDN dependencies
- **Icons**: `lucide-react`
- **Deployment Ready**: Out-of-the-box configuration for Vercel (`vercel.json`) and Netlify/Cloudflare (`public/_redirects`)

---

## 📦 How to Update Products

The entire product catalog is driven by a single CSV file located at:
```
public/whitefield_products.csv
```

### CSV Schema Requirements
The CSV parser strictly expects these 6 columns (case-insensitive headers):
1. `sku`: Unique product code (e.g., `W10002`)
2. `name`: Product title (supports double quotes and commas within quotes)
3. `brand`: Manufacturer brand name (e.g., `Apple`, `Sony`, `JBL`)
4. `category`: One of the 20 source category names
5. `model`: Optional manufacturer model number (empty fields are cleanly omitted from display)
6. `ean`: Optional 12/13-digit barcode / EAN (empty fields are cleanly omitted from display)

### To update the catalog:
1. Replace or edit `public/whitefield_products.csv`.
2. Ensure new rows follow the column headers.
3. Save the file. The browser automatically fetches and parses the updated CSV upon next page load or query invalidation — **no rebuild or code changes required**.

---

## 🗂️ Category Mapping

The 20 raw categories from the product inventory are mapped into **9 clean display categories** in the following defined order:

| # | Display Category | Source Inventory Categories | Representative Image |
|---|---|---|---|
| 1 | **Audio** | Audio Devices, Headphones, Speaker | `/assets/audio.webp` |
| 2 | **Cameras & Imaging** | Cameras, Camera Accessories | `/assets/camera.webp` |
| 3 | **Computing** | Laptops, Laptops Accessories, Software, Office Electronics, Keyboard | `/assets/laptop.webp` |
| 4 | **Gaming** | Gaming | `/assets/gaming.webp` |
| 5 | **Mobile** | Mobiles, Tablets | `/assets/mobile.webp` |
| 6 | **Mobile Accessories** | Mobile Accessories | `/assets/mobile.webp` |
| 7 | **Home & Personal Care** | Small Appliances, Personal Care, Capsule, Electronics | `/assets/watch.webp` |
| 8 | **Storage** | Storage | `/assets/laptop.webp` |
| 9 | **Wearables** | Wearables | `/assets/watch.webp` |

*Note: Each product card and detail page displays a "Representative image" badge to clearly communicate to trade buyers that category-representative imagery is shown.*

---

## 🎨 Brand Identity & Style Tokens

- **Brand Green**: `#033D21` (primary), `#07532D` (hover), `#022413` (darkest)
- **Accent Gold**: `#E0A950` (accent), `#F2C777` (light gold), `#9C6B1B` (labels), `#F5EDE0` (pill badge)
- **Backgrounds**: `#F9FBF9` (page background), `#FFFFFF` (cards), `#F0F4F1` (band)
- **Typography**:
  - Headings: **Outfit**
  - Body: **DM Sans**
  - SKUs & Specs: **IBM Plex Mono**
- **Accessibility & Motion**:
  - Universal gold focus ring (`ring-2 ring-[#E0A950]`) on all interactive buttons, links, inputs, and selects.
  - Respects `prefers-reduced-motion: reduce` across all animations and hover states.

---

## 🌐 Arabic RTL & Bilingual Readiness

The application includes an English ↔ Arabic toggle in the header:
- Sets `<html lang="ar" dir="rtl">` (or `en/ltr`).
- Translates core UI labels (Home, Products, About us, Contact, WhatsApp, Browse catalogue, Request a quote, Price on request, All products).
- Built using CSS logical properties (`start`/`end`, `ms-`/`me-`, `ps-`/`pe-`) so layouts mirror seamlessly.

---

## 💡 Ideas Adopted from UAE Reference Sites

As requested in Section 4 of the project specifications:

1. **Sharaf DG (`uae.sharafdg.com`)**:
   - Filter bar layout with instant combined live filtering across Category, Brand, Search keywords, and Sort options without page reloading.
2. **noon (`noon.com/uae-en`)**:
   - Compact, high-density product card structure showing clear brand hierarchy, model numbers, SKU identifiers, and prominent mobile search.
3. **iStyle (`istyle.ae`)**:
   - Clean, spacious product detail layout featuring breadcrumbs, key feature badges, specification tables that omit empty fields, and clear trade CTAs.
4. **Apple UAE (`apple.com/ae`)**:
   - Refined typography hierarchy, dark green gradient hero sections, and uncluttered white space.
5. **Grand Stores (`grandstores.ae`)**:
   - B2B distributor-focused messaging, featuring an all-brand partner showcase on the About page and WhatsApp trade desk direct-contact integrations.

---

## 🧪 Testing & Data Test IDs

Every interactive element includes explicit `data-testid` attributes for automated end-to-end testing (Playwright, Cypress, Vitest):
- Navigation: `nav-link-home`, `nav-link-products`, `nav-link-about`, `nav-link-contact`, `header-logo-link`
- Header Search: `header-search-input`, `header-search-submit`, `mobile-search-input`
- Language Toggle: `header-lang-toggle`, `mobile-lang-toggle`
- Catalog Filters: `filter-search-input`, `filter-category-select`, `filter-brand-select`, `filter-sort-select`, `filter-clear-btn`
- Product Cards: `product-card-{sku}`, `product-link-{sku}`, `product-whatsapp-{sku}`, `product-details-{sku}`
- Contact Form: `contact-form-name`, `contact-form-phone`, `contact-form-email`, `contact-form-product`, `contact-form-quantity`, `contact-form-message`, `contact-form-submit`
