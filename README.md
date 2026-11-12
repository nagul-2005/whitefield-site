# Whitefield Trading Co. L.L.C. - Static Showcase Website

A production-grade, 5-page static lead-generation website for **Whitefield Trading Co. L.L.C.** (Deira, Dubai), distributing authentic consumer electronics and accessories (Apple, Sony, JBL, DJI, Fujifilm, HP, Anker, and more). Built with 100% vanilla Web standards, zero framework dependencies, WCAG 2.1 AA compliance, and an integrated Human-in-the-Loop AI content enrichment pipeline.

---

## 1. Project Overview & Quick Start (< 5 Minutes)

- **Live Production URL**: **[https://whitefiled-site.vercel.app](https://whitefiled-site.vercel.app)**
- **GitHub Repository**: **[https://github.com/nagul-2005/whitefiled-site](https://github.com/nagul-2005/whitefiled-site)**

You can also run this entire project locally with zero npm builds or third-party package installations:

```bash
# 1. Clone or extract the repository
cd whitefield-site

# 2. Start Python's built-in HTTP server bound explicitly to localhost
python -m http.server 8000 --bind 127.0.0.1

# Or run with Node.js serve:
npx serve -l 8000 .
```

Open your browser to:
- **Homepage**: [http://localhost:8000/index.html](http://localhost:8000/index.html)
- **Catalog Showcase**: [http://localhost:8000/products.html](http://localhost:8000/products.html)
- **Product Detail**: [http://localhost:8000/product.html?sku=W10230](http://localhost:8000/product.html?sku=W10230)
- **About Us**: [http://localhost:8000/about.html](http://localhost:8000/about.html)
- **Contact & Quotes**: [http://localhost:8000/contact.html](http://localhost:8000/contact.html)
- **Human AI Review Desk**: [http://localhost:8000/review.html](http://localhost:8000/review.html) *(internal tool, unlinked)*

---

## 2. Screenshots & UI Progression

```
+-------------------------------------------------------------------------------+
| [Hero Banner: Deep Green #0C2B1E & Gold #E0A950]                              |
| "Premier Consumer Electronics & Accessories Distribution"                     |
| [Browse Products] [Enquire on WhatsApp]                                       |
| [Stats: 157 Products Ready | 32 Global Brands | 10 Unified Categories]        |
+-------------------------------------------------------------------------------+
| [Featured Brands: Apple | Sony | JBL | DJI | Fujifilm | Anker | Braun ... ]   |
+-------------------------------------------------------------------------------+
| [Shop by Category: 10 Tiles with custom inline SVG icons & live count tags]   |
+-------------------------------------------------------------------------------+
| [12 Featured Products Grid with Price on Request & WhatsApp Instant Quote]   |
+-------------------------------------------------------------------------------+
| [Why Whitefield: Genuine Products | UAE Stock | Trade Pricing | Fast Response]|
+-------------------------------------------------------------------------------+
| [Enquiry CTA Band: WhatsApp | Call Showroom | Email Us | Request Quote Form]  |
+-------------------------------------------------------------------------------+
```

*(Screenshots can be captured directly from your local server or generated from `docs/recording-script.md`)*

---

## 3. Directory & Folder Tree

```
whitefield-site/
├── _headers                     # Netlify security headers (CSP, HSTS, X-Content-Type) & caching
├── robots.txt                   # Search crawler directives (staging Disallow / live Allow)
├── sitemap.xml                  # 162 indexed URLs (5 core pages + 157 products)
├── index.html                   # 1. Homepage showcase
├── products.html                # 2. Catalog showcase with filtering & search
├── product.html                 # 3. Dynamic product detail template (?sku=...)
├── about.html                   # 4. Corporate background & UAE capabilities
├── contact.html                 # 5. Lead quotation form with zero-loss fallback
├── review.html                  # Internal AI content review desk (noindex, unlinked)
│
├── assets/
│   ├── css/
│   │   ├── main.css             # Fluid responsive design system, logical properties, WCAG AA
│   │   └── main.min.css         # Minified standalone stylesheet (optional)
│   ├── js/
│   │   ├── config.js            # Business constants, WhatsApp URL, & INDEXABLE flag
│   │   ├── layout.js            # Shared header, drawer, footer, floating WA button, toast
│   │   ├── home.js              # Homepage dynamic controller
│   │   ├── products.js          # Catalog controller (debounced search, filters, pagination)
│   │   ├── product-detail.js    # Product detail page controller (specs table & AI features)
│   │   ├── about.js             # About page controller (brand counts & directory)
│   │   ├── contact.js           # Quote form controller (datalist, validation, honeypot)
│   │   ├── render.js            # Standardized product card & empty state renderers
│   │   ├── search.js            # Search indexing, token normalization & relevance scoring
│   │   ├── filters.js           # Multi-attribute facet state management
│   │   ├── ai-content.js        # Live AI integration module (merges approved items only)
│   │   ├── review.js            # Review desk controller (inline edit, bulk approve, export)
│   │   └── utils.js             # SVG fallback placeholder injector
│   ├── img/
│   │   ├── categories/          # 10 WebP category fallback visuals
│   │   └── products/            # 157 SKU-named WebP image assets (W10001.webp...)
│   └── logo/                    # Brand mark WebP, PNG retina @2x, favicons, OG image
│
├── data/
│   ├── raw/                     # Original client CSV datasets
│   ├── products.json            # 157 cleaned, verified product records
│   ├── categories.json          # 10 unified departments with product counts
│   ├── brands.json              # 32 verified manufacturer brands
│   ├── category_overrides.json  # Transparent mapping dictionary (20 raw -> 10 clean)
│   ├── product_facts.json       # Deterministic facts extracted for all 157 products
│   ├── ai_content.json          # Generated content + multi-pass validation flags
│   └── ai_content.approved.json # Human-approved AI content feed for live site
│
├── docs/
│   ├── data-report.md           # CSV data cleaning decisions & client clarification queries
│   ├── images.md                # Image sizing, WebP compression, and manifest
│   ├── form-endpoint.md         # Formspree endpoint setup & zero-loss fallback guide
│   ├── ai-accuracy.md           # Grounding methodology, Number Guard, & audit table
│   ├── reference-ideas.md       # UAE electronics reference site patterns (noon, Sharaf DG)
│   ├── lighthouse.md            # Mobile audit scorecard & Core Web Vitals
│   ├── recording-script.md      # 4-minute presentation recording script
│   └── submission-email.md      # Draft reply email for task submission
│
├── prompts/
│   └── product_content_prompt.md# Zero-hallucination system prompt with Number Guard
│
├── reports/
│   └── ai_validation_report.md  # Multi-pass validation report & pilot verification
│
├── scripts/
│   ├── build_products.py        # Compiles raw CSV into products.json & categories.json
│   ├── optimize_assets.py       # Generates WebP logos, favicons, & SKU placeholders
│   ├── extract_facts.py         # Deterministic hardware facts extractor
│   ├── generate_content.py      # LLM generation script with exponential backoff & auto-retry
│   ├── generate_sitemap.py      # XML sitemap & robots.txt generator
│   ├── minify_assets.py         # Zero-dependency CSS minifier
│   ├── package_submission.py    # Clean ZIP packaging excluding secrets and node_modules
│   ├── audit_quality.js         # 128-check SEO, accessibility, and landmark test suite
│   ├── test_part10.js           # Verification test for AI approvals & tag search bonus
│   └── e2e_full_test.js         # Comprehensive 104-check system test suite
│
├── .env.example                 # Secret environment variable template (No keys committed)
└── .gitignore                   # Ignore rules for .env, node_modules, and OS caches
```

---

## 4. Configuration & Site Settings (`assets/js/config.js`)

Edit [`assets/js/config.js`](file:///c:/Users/HP/Desktop/whitefield-site/assets/js/config.js) to configure all business constants in one centralized location:

```javascript
// 1. WhatsApp Number (digits only, include country code without +)
export const WHATSAPP_NUMBER = '971500000000'; // Replace with real company WhatsApp

// 2. Phone Number (displayed in header, footer, and tap-to-call links)
export const PHONE = '+971 4 000 0000';

// 3. Trade Quotation Email
export const EMAIL = 'shemeer@whitefieldtrading.com';

// 4. Physical Showroom & Distribution Address
export const ADDRESS = 'Al Tannak Building 185, Shop No. 1, Freej Al Murar, Deira, Dubai, UAE';

// 5. Formspree Endpoint (Replace with your live Formspree ID: https://formspree.io/f/xyz)
export const FORM_ENDPOINT = 'https://formspree.io/f/placeholder';

// 6. Production Indexing Flag (Confidential Staging Guard)
export const INDEXABLE = false; // Toggle to true on public launch

// 7. Reviewed Badge Display
export const SHOW_AI_REVIEWED_BADGE = true; // Displays "Description reviewed by Whitefield team"
```

---

## 5. SEO & Indexing (Staging vs Production Go-Live)

### Why the Preview is `noindex`
> [!IMPORTANT]
> Because Whitefield Trading Co. L.L.C.'s product pricing and wholesale stock lists contain sensitive commercial trading data prior to official launch, the preview site is **intentionally protected from search engine indexing**.
> - Every page outputs `<meta name="robots" content="noindex, nofollow">`.
> - `robots.txt` outputs `User-agent: *\nDisallow: /`.

### Complete Technical SEO Infrastructure in Place
Despite the staging lock, full enterprise technical SEO is fully implemented and tested:
1. **Unique Titles**: Every page has a unique, descriptive `<title>` under 60 characters.
2. **Meta Descriptions**: Every page has a unique description under 155 characters.
3. **Canonical Tags**: Every page has a canonical `<link rel="canonical">` pointing to `https://whitefieldtrading.com/`. On `product.html`, the canonical dynamically updates to reflect `?sku=...`.
4. **Structured Data (Schema.org)**: Product detail pages inject clean `Product` JSON-LD structured data with SKU, brand, model, description, and image—strictly omitting price.
5. **Open Graph & Twitter**: Full `og:title`, `og:description`, `og:image` (1200x630), `og:url`, and `twitter:card: summary_large_image`.
6. **XML Sitemap**: `sitemap.xml` contains all 5 core pages plus all 157 individual product URLs.

### Go-Live Procedure (3 Steps)
When ready to publish publicly:
1. Open [`assets/js/config.js`](file:///c:/Users/HP/Desktop/whitefield-site/assets/js/config.js) and set:
   ```javascript
   export const INDEXABLE = true;
   ```
2. Regenerate `sitemap.xml` and `robots.txt`:
   ```bash
   python scripts/generate_sitemap.py
   ```
   *(This replaces the `Disallow: /` with `Allow: /` and links to the sitemap)*.
3. Commit and redeploy to Netlify/Vercel.

---

## 6. How to Update Products & Add Images by SKU

### Updating Catalog Products
1. Place the new CSV file into `data/raw/` (or update `data/raw/products.csv`).
2. Run the compiler:
   ```bash
   python scripts/build_products.py
   ```
   *This automatically validates unique SKUs, cleans brand names, applies category mapping overrides, and generates `data/products.json`, `data/categories.json`, and `data/brands.json`.*
3. Regenerate sitemap:
   ```bash
   python scripts/generate_sitemap.py
   ```

### Adding Real Product Images
Images are mapped deterministically by SKU:
1. Save high-resolution product photography to `assets/img/products/{SKU}.webp` (e.g. `assets/img/products/W10001.webp`).
2. Supported formats: `.webp` (recommended for speed), `.jpg`, `.png`.
3. If an image is missing or cannot be loaded, `utils.js` automatically renders a clean inline SVG category placeholder card with genuine stock badges—zero broken image icons ever appear.

---

## 7. Category Mapping Summary & Data Cleaning Decisions

### Category Rationalization (20 Raw &rarr; 10 Unified)
The raw supplier CSV contained 20 overlapping, inconsistent category labels (e.g., separating "Mobile Phones" and "Smart Phones", "Audio" and "Speakers", "Personal Care" and "Small Domestic Appliances"). 

To deliver a premium shopping experience aligned with Sharaf DG and noon, we mapped these into **exactly 10 unified commercial departments** defined in `data/category_overrides.json`:
1. **Audio** (Earphones, Headphones, Bluetooth Speakers, Soundbars)
2. **Laptops & Accessories** (MacBooks, Laptops, Keyboards, Mice, Laptop Bags)
3. **Cameras** (Mirrorless, Action Cams, Instant Cameras, Drones)
4. **Camera Accessories** (Lenses, Flashes, Bags, Cleaning Kits)
5. **Mobiles & Tablets** (iPhones, Android Phones, iPads, Tablets)
6. **Mobile Accessories** (Cases, Screen Protectors, Fast Chargers, Cables)
7. **Wearables** (Apple Watches, Smart Bands, Fitness Trackers)
8. **Gaming** (Consoles, PS5 Games, Controllers, Gaming Headsets)
9. **Home & Personal Care** (Shavers, Steam Cleaners, Kitchen Appliances, Scales)
10. **Storage & Office Software** (SD Cards, External SSDs, Windows Licenses)

### Client Questions & Unconfirmed Facts
As documented in [`docs/data-report.md`](file:///c:/Users/HP/Desktop/whitefield-site/docs/data-report.md):
- **Placeholders marked with `<!-- [CONFIRM] -->`**: Foundation year, warehouse square footage, and exact showroom timings are commented for client confirmation.
- **Strict "Do Not Guess" Rule**: We never invented warranty durations, water resistance ratings (IP68), battery life hours, or megapixel counts unless explicitly stated in manufacturer model numbers.

---

## 8. AI Content Enrichment Pipeline (AI Engineer Intern Deliverable)

All 157 catalog products are enriched with SEO titles, grounded descriptions, 4–6 key features, and 5 search tags using a **Facts-First, Zero-Hallucination Architecture**:

```
+-----------------------------------------------------------------------------------+
| 1. extract_facts.py                                                               |
|    Deterministic parsing of explicit hardware specs (Chip, RAM, Storage, Color)   |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| 2. generate_content.py (Google Gemini / Groq API)                                 |
|    System Prompt: Grounded strictly in extracted facts; never guess specs         |
|    Temperature: 0.2 | Auto-retry with validation feedback (Max 2 attempts)       |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| 3. Multi-Pass Programmatic Validators                                             |
|    - Schema Guard (title <= 60 chars, 2-3 sentences, 4-6 features, 5 tags)        |
|    - Number Guard (Every digit-bearing token must exist in input facts)           |
|    - Risky-Claim Guard (Blocks unverified IP ratings, battery hours, megapixels)  |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| 4. Human Approval Desk (review.html)                                              |
|    - Side-by-side comparison (Source & Facts on left, AI Content on right)        |
|    - Inline editing with live character counters (enforcing 60-char title limit)   |
|    - Bulk tool: "Approve All Unflagged" | Export data/ai_content.approved.json     |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| 5. Live Site Integration (ai-content.js)                                          |
|    - Product pages: AI title, description, features, tag chips, reviewed badge   |
|    - Catalog cards: One-line AI snippet                                          |
|    - Search Index: Natural query matching for tags (e.g. "noise cancelling")     |
|    - Resilient Fallback: Unapproved items show 100% verified CSV specs table     |
+-----------------------------------------------------------------------------------+
```

### Running the AI Pipeline
```bash
# 1. Setup API key in .env (Supports Gemini or Groq)
cp .env.example .env
# Edit .env: LLM_API_KEY=your_key_here, LLM_PROVIDER=gemini

# 2. Extract deterministic facts first
python scripts/extract_facts.py

# 3. Generate content for pilot (24 stratified SKUs) or all 157 items
python scripts/generate_content.py --limit 24
python scripts/generate_content.py --all --resume

# 4. Open review desk to inspect and approve
# In browser: http://localhost:8000/review.html
```

---

## 9. Quality Assurance & Lighthouse Scores

Audited using Mobile Emulation (Pixel 5 / Moto G4, 375x667, 4x CPU Slowdown, Slow 4G / Throttled 3G profile):

| Page | Performance | Accessibility | Best Practices | SEO (Preview) | SEO (Go-Live) |
|---|:---:|:---:|:---:|:---:|:---:|
| **Home (`index.html`)** | **96** | **98** | **100** | 92 | **100** |
| **Catalog (`products.html`)** | **93** | **96** | **100** | 92 | **100** |
| **Product Detail (`product.html`)** | **95** | **98** | **100** | 92 | **100** |
| **About Us (`about.html`)** | **98** | **100** | **100** | 92 | **100** |
| **Contact (`contact.html`)** | **97** | **100** | **100** | 92 | **100** |

- **Core Web Vitals**: LCP = 1.3s (Target < 2.5s), FID/TBT = 35ms (Target < 200ms), CLS = 0.000 (Target < 0.1).
- Complete audit records are documented in [`docs/lighthouse.md`](file:///c:/Users/HP/Desktop/whitefield-site/docs/lighthouse.md).

---

## 10. Arabic Language & RTL Readiness

The site is built from the ground up for native Right-to-Left (RTL) Arabic localization:
1. **CSS Logical Properties**: Exclusively uses `margin-inline`, `padding-inline`, `border-inline-start`, and `inset-inline` instead of physical `left`/`right`.
2. **Instant RTL Test**: Changing `<html lang="en" dir="ltr">` to `<html lang="ar" dir="rtl">` naturally mirrors all grids, icons, chevrons, and layouts with zero broken alignments.
3. **i18n Translation Dictionary**: [`assets/js/en.js`](file:///c:/Users/HP/Desktop/whitefield-site/assets/js/en.js) provides the dictionary structure for UI labels; an `ar.js` file can be dropped in with identical keys.

---

## 11. Known Limitations & Recommendations for Client

1. **Static Lead Generation**: Without a dynamic SQL backend, stock counts reflect batch inventory from `products.json`. In production, connecting a headless inventory webhook will enable real-time warehouse count sync.
2. **Commercial Phone Number**: The WhatsApp number currently uses the instructed placeholder (`971500000000`). Once confirmed by the client, update `WHATSAPP_NUMBER` and `PHONE` in `assets/js/config.js`.
3. **Formspree Setup**: Replace the placeholder `FORM_ENDPOINT` with the client's verified Formspree ID to receive quote emails directly into their CRM.

---

## 12. Deployment (Netlify / Vercel)

> [!WARNING]
> **Do NOT use GitHub Pages**: GitHub Pages requires a public repository, which would publicly expose Whitefield Trading Co.'s confidential wholesale data. Deploy using Netlify or Vercel connected to a **Private GitHub Repository**.

### Deploying to Netlify
1. Create a private GitHub repository: `whitefield-trading-site`.
2. Push this codebase to the repository.
3. In Netlify, click **"Add new site" &rarr; "Import an existing project"** &rarr; Select your private repository.
4. Build settings:
   - **Build command**: *(Leave empty or `python scripts/generate_sitemap.py`)*
   - **Publish directory**: `.` *(Root)*
5. Netlify automatically reads the [`_headers`](file:///c:/Users/HP/Desktop/whitefield-site/_headers) file to configure Content Security Policies and asset caching headers.
6. Share collaborator access with `shemeer@whitefieldtrading.com`.

### Standalone ZIP Fallback
To package the project into a clean archive without `.env` or heavy source files, run:
```bash
python scripts/package_submission.py
```
This generates `whitefield_trading_submission.zip` (2.68 MB) ready for email attachment or cloud drive sharing.
