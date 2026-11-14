# Whitefield Trading Co. L.L.C. - Web Application

A static web showcase and wholesale lead-generation application for **Whitefield Trading Co. L.L.C.**, an electronics trading and distribution company based in Deira, Dubai, United Arab Emirates.

Developed as a test task for the AI Engineer Intern role at Westland Roots LLP.

---

## 1. Project Overview
- **Type**: 5-Page Static Commercial Showcase (Vanilla HTML5, CSS3, ES Modules).
- **Brand Palette**: Deep Emerald (`#033D21`), Off-White (`#F6F4EF`), and Gold Accent (`#E0A950`).
- **Core Strategy**: A lead-generation catalog showing "Price on request" on all items with direct WhatsApp enquiry buttons, formal RFQ quote forms, and tap-to-call phone lines.
- **Data Source**: 157 commercial electronics items dynamically parsed from `data/raw/whitefield_products.csv`.
- **Live Deployment**: [https://whitefield-trading.vercel.app](https://whitefield-trading.vercel.app)

---

## 2. Directory Tree
```text
whitefield-site/
├── .env.example               # Template for LLM API keys (git-ignored)
├── .gitignore                  # Enforces secrets, caches & node_modules exclusion
├── README.md                   # Complete architectural guide
├── index.html                  # Home page
├── products.html               # Products catalogue with multi-filter sidebar & search
├── product.html                # Reusable product detail template (?sku=W10002)
├── about.html                  # Company story, trading pillars & showroom
├── contact.html                # Lead RFQ form with mailto/WhatsApp fallback & Google Map
├── review.html                 # Offline AI content review and approval tool
├── robots.txt                  # Robots exclusion configuration
├── sitemap.xml                 # XML sitemap with all 161 URLs
├── vercel.json                 # Production caching and security headers
├── assets/
│   ├── css/
│   │   ├── main.css            # Base design system & custom properties
│   │   ├── tailwind.css        # Responsive layout utilities
│   │   └── main.min.css        # Production minified bundle
│   ├── img/
│   │   ├── categories/         # 10 photographic category department assets
│   │   ├── hero/               # Hero photography
│   │   └── products/           # 157 studio WebP product assets (<SKU>.webp)
│   ├── js/
│   │   ├── config.js           # Central constants (WhatsApp, Phone, Email, Form, INDEXABLE)
│   │   ├── layout.js           # Shared header, footer, drawer & live search engine
│   │   ├── render.js           # Reusable product card renderer
│   │   ├── search.js           # Alphanumeric token normalization search engine
│   │   ├── home.js             # Home page logic
│   │   ├── products.js         # Products catalog & filtering logic
│   │   ├── product-detail.js   # Detail page logic & JSON-LD generator
│   │   ├── about.js            # About page logic
│   │   ├── contact.js          # Contact form handler & fallbacks
│   │   └── i18n/
│   │       └── en.js           # English UI dictionary
│   └── logo/                   # Optimized WebP/PNG brand logos & favicons
├── data/
│   ├── raw/
│   │   └── whitefield_products.csv  # 157 original raw CSV records
│   ├── category_overrides.json # Manual SKU fixes for misfiled products
│   ├── products.json           # Cleaned 157-product catalog
│   ├── categories.json         # 10 consolidated trade categories with counts
│   ├── brands.json             # 32 catalog brands with counts
│   ├── product_facts.json      # Extracted deterministic technical tokens
│   ├── ai_content.json         # Generated AI marketing metadata
│   └── ai_content.approved.json # Human-approved AI content
├── docs/
│   ├── ai-accuracy.md          # Verification audit table (10 sample SKUs)
│   ├── category-mapping.md     # 20-to-10 category consolidation rationale
│   ├── data-report.md          # ETL data pipeline execution report
│   ├── images.md               # Asset optimization guide
│   ├── lighthouse.md           # Mobile performance audit scores (90+)
│   ├── open-questions.md       # Client [CONFIRM] questions & placeholders
│   ├── recording-script.md     # 4-minute walkthrough video script
│   └── submission-email.md     # Submission cover email
├── prompts/
│   └── product_content_prompt.md # Strict anti-hallucination system prompt
├── reports/
│   └── ai_validation_report.md # AI guardrail validation report
└── scripts/
    ├── build_products.py       # ETL data pipeline script
    ├── extract_facts.py        # Deterministic fact extraction script
    ├── generate_content.py     # Gemini content generator with guardrails
    ├── generate_sitemap.py     # XML sitemap generator
    └── minify_assets.py        # CSS minification script
```

---

## 3. Running Locally
No Node.js, build step, or server configuration required. Simply run standard Python HTTP server:

```bash
# Navigate to the project root
cd whitefield-site

# Start a local web server on port 8000
python -m http.server 8000
```
Open your browser to `http://localhost:8000`.

---

## 4. How to Update Products & Images
1. **Update Catalog CSV**: Replace `data/raw/whitefield_products.csv`.
2. **Re-run ETL Pipeline**:
   ```bash
   python scripts/build_products.py
   ```
   This regenerates `data/products.json`, `data/categories.json`, and `data/brands.json`.
3. **Add Real Photos**: Save high-resolution images to `assets/img/products/<SKU>.webp` (or `.jpg`, `.png`). The build script automatically detects them and binds them to the product record.

---

## 5. Site Configuration (`assets/js/config.js`)
All global parameters are managed in `assets/js/config.js`:
- `WHATSAPP_NUMBER`: Set to client's official WhatsApp number (e.g. `971500000000`).
- `PHONE`: Official landline or trading desk number (e.g. `+971 4 000 0000`).
- `EMAIL`: Sales desk email (`shemeer@whitefieldtrading.com`).
- `FORM_ENDPOINT`: Formspree or custom POST endpoint URL.
- `INDEXABLE`: Boolean (`false` for staging/preview; set to `true` to enable search engine indexing).

---

## 6. AI Content Pipeline & Human-in-the-Loop Review
To generate or re-validate AI content:
```bash
# Extract facts from catalog data
python scripts/extract_facts.py

# Generate AI metadata using Gemini API
python scripts/generate_content.py --all
```
Open `review.html` in your browser to inspect character counts, view flags, approve/reject records, and export `data/ai_content.approved.json`.

---

## 7. Bilingual Arabic (العربية) Support
The application is architected for internationalization:
1. All styling uses **CSS Logical Properties** (`margin-inline`, `padding-inline`, `text-align: start`, `border-inline-start`).
2. Toggling `dir="rtl"` and `lang="ar"` on the `<html>` root flawlessly mirrors the complete layout without CSS overrides.
3. String dictionaries reside in `assets/js/i18n/en.js`. An `assets/js/i18n/ar.js` file can be dropped in with zero code changes.

---

## 8. Git Commit Author
Authored by: `Nagul Pranav D <drenugadevidurai@gmail.com>`
