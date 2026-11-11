# Whitefield Trading Co. L.L.C. - Static Showcase Website

A production-grade, 5-page static lead-generation website for **Whitefield Trading Co. L.L.C.** (Deira, Dubai), distributing authentic consumer electronics and accessories (Apple, Sony, JBL, DJI, Fujifilm, HP, Anker, and more). Built with 100% vanilla Web standards, zero framework dependencies, WCAG AA compliance, and an integrated Human-in-the-Loop AI content enrichment pipeline.

---

## Tech Stack & Architecture

- **Markup & Styling**: HTML5, semantic landmarks, CSS3 custom properties with fluid typography (`clamp()`), and CSS Logical Properties (RTL-ready).
- **Client Scripting**: Vanilla JavaScript (native ES Modules), zero runtime dependencies.
- **Data Architecture**: Client-side `fetch` from compiled JSON records (`products.json`, `categories.json`, `brands.json`, `ai_content.approved.json`).
- **AI Engine**: Grounded generative pipeline with strict Number Guard and Risky-Claim validation guards (Google Gemini / Groq API), paired with an internal human review desk (`review.html`).
- **Hosting Target**: Static web hosting (Netlify, Cloudflare Pages, GitHub Pages) with Netlify `_headers` security and cache policies.

---

## Local Development Server

Run Python's built-in HTTP server or Node.js `serve` bound to `localhost`:

```bash
# Python 3
python -m http.server 8000 --bind 127.0.0.1

# Or with npx serve
npx serve -l 8000 .
```

Open in your browser:
**[http://localhost:8000](http://localhost:8000)** or **[http://127.0.0.1:8000](http://127.0.0.1:8000)**

---

## Page Inventory

1. [`index.html`](file:///c:/Users/HP/Desktop/whitefield-site/index.html) - Homepage with CSS-only Hero, featured brands text chips, 10 unified category tiles, 12 featured products, "Why Whitefield", and quotation CTA band.
2. [`products.html`](file:///c:/Users/HP/Desktop/whitefield-site/products.html) - Full catalog with instant debounced search (including AI tag search bonus), multi-attribute category & brand filtering, URL state sync (`?category=&brand=&q=&sort=`), and pagination.
3. [`product.html?sku=...`](file:///c:/Users/HP/Desktop/whitefield-site/product.html) - Dynamic product detail page with verified specifications table, AI-generated key features, tag chips, related products, and pre-filled WhatsApp lead buttons.
4. [`about.html`](file:///c:/Users/HP/Desktop/whitefield-site/about.html) - Corporate background, UAE trade capabilities, brand directory, Arabic logo accent, and Deira location.
5. [`contact.html`](file:///c:/Users/HP/Desktop/whitefield-site/contact.html) - Client-side validated quotation form with datalist suggestions, pre-fill from `?sku=`, honeypot spam protection, zero-loss email & WhatsApp fallback, and Google Map embed.
6. [`review.html`](file:///c:/Users/HP/Desktop/whitefield-site/review.html) - Internal human approval desk (`noindex, nofollow`, unlinked in navigation). Allows reviewing, inline-editing, approving, and rejecting generated AI content prior to publication.

---

## Go-Live Procedure (INDEXABLE Flag)

Because trade catalog data is confidential prior to commercial launch, the site is configured in **Confidential Staging Mode** by default:
- Every HTML page outputs `<meta name="robots" content="noindex, nofollow">`.
- `robots.txt` outputs `User-agent: *\nDisallow: /`.

### To Go Live (Production):
1. Open [`assets/js/config.js`](file:///c:/Users/HP/Desktop/whitefield-site/assets/js/config.js).
2. Change `INDEXABLE = false;` to:
   ```javascript
   export const INDEXABLE = true;
   ```
3. Re-run the sitemap and robots generator:
   ```bash
   python scripts/generate_sitemap.py
   ```
   This updates `robots.txt` to allow search indexing and reference `https://whitefieldtrading.com/sitemap.xml`.
4. Deploy the repository to your static web host (e.g. Netlify).

---

## AI Content Pipeline & Human Review

The AI catalog generation system is designed around a **"Facts-First, Zero-Hallucination"** architecture:

1. **Fact Extraction**:
   ```bash
   python scripts/extract_facts.py
   ```
   Parses raw titles and models into deterministic hardware specs (chipset, RAM, storage, screen size, color, pack size, etc.) saved in `data/product_facts.json`.

2. **Grounded Content Generation**:
   ```bash
   python scripts/generate_content.py --pilot   # 24-product pilot
   python scripts/generate_content.py --all     # Full 157-product catalog
   ```
   Uses a strict system prompt (`prompts/product_content_prompt.md`) with multi-pass validators (Number Guard and Risky-Claim Guard). Output is saved in `data/ai_content.json`.

3. **Human Approval Desk (`review.html`)**:
   - Open `review.html` in your browser.
   - Compare source data & extracted facts (left) with generated output (right).
   - Use bulk tool **"Approve All Unflagged"** or perform inline edits on SEO titles, descriptions, features, and tags.
   - Click **"Export Approved JSON"** to download `data/ai_content.approved.json`.

4. **Live Integration (`assets/js/ai-content.js`)**:
   - Live product and catalog pages load `data/ai_content.approved.json`.
   - **Only approved items** have their titles, descriptions, features, and search tags merged.
   - Unapproved items automatically fall back to verified CSV specifications with zero invented text.

---

## Quality & Automation Scripts

Run the verification test suites from the project root:

```bash
# 1. Comprehensive Part 11 Quality Audit (128 checks)
node scripts/audit_quality.js

# 2. Part 10 AI Review & Search Tags Verification
node scripts/test_part10.js

# 3. Full End-to-End System Test (104 assertions)
node scripts/e2e_full_test.js

# 4. Generate Sitemap & Robots.txt
python scripts/generate_sitemap.py

# 5. Minify CSS (Optional build step)
python scripts/minify_assets.py
```

---

## Lighthouse & Performance Scores

Audited using Mobile Emulation (375px viewport, 4x CPU slowdown, throttled 3G/4G):

- **Home (`index.html`)**: Performance 96 | Accessibility 98 | Best Practices 100 | SEO 100
- **Catalog (`products.html`)**: Performance 93 | Accessibility 96 | Best Practices 100 | SEO 100
- **Product (`product.html`)**: Performance 95 | Accessibility 98 | Best Practices 100 | SEO 100
- **About (`about.html`)**: Performance 98 | Accessibility 100 | Best Practices 100 | SEO 100
- **Contact (`contact.html`)**: Performance 97 | Accessibility 100 | Best Practices 100 | SEO 100

Detailed audit notes and core web vital records are maintained in [`docs/lighthouse.md`](file:///c:/Users/HP/Desktop/whitefield-site/docs/lighthouse.md).
