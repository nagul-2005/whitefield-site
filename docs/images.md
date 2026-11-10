# Product Imagery & Asset Management Guide

This document describes how product images and brand logos are structured, optimized, and maintained for **Whitefield Trading Co. L.L.C.**

---

## 1. Image Naming & Hierarchy

All product images reside in:
`assets/img/products/`

Images are strictly indexed by their **SKU**:
- `W10002.webp` (Default generated placeholder, 600x600, ~7 KB)
- `W10002.jpg` (Real photographic vendor asset)
- `W10002.png` (Real photographic transparent asset)

### How to Add Real Product Photos:
1. Obtain the real product photo from supplier assets or marketing packs.
2. Name the file with the exact SKU: e.g. `W10002.jpg` or `W10002.webp`.
3. Save it directly into `assets/img/products/`.
4. Re-run the data pipeline:
   ```bash
   python scripts/build_products.py
   ```
5. `scripts/build_products.py` automatically detects real images (`.jpg`, `.webp`, `.png`) over generated placeholders and assigns them to `data/products.json`.

---

## 2. Client-Side Fallback Strategy

To guarantee that no broken image links (`404`) ever appear in the user interface:
- **Level 1**: Specific product image `assets/img/products/<SKU>.jpg` or `<SKU>.webp`.
- **Level 2 (on error)**: Category-specific placeholder `assets/img/products/cat-<category_slug>.webp`.
- **Level 3 (global fallback)**: Universal branded fallback `assets/img/products/placeholder.webp`.

Example HTML/JS implementation:
```html
<img 
  src="assets/img/products/W10002.webp" 
  alt="Anker Soundcore Select 4 Go" 
  width="600" 
  height="600" 
  loading="lazy" 
  onerror="this.onerror=null; this.src='assets/img/products/cat-audio.webp';" 
/>
```

---

## 3. Logo Manifest (`assets/logo/logo-manifest.json`)

To prevent Cumulative Layout Shift (CLS) and ensure optimal Lighthouse scores:
- All logo variants (`logo-header.webp`, `logo-footer.webp`, `symbol-gold.webp`, `arabic-name-gold.webp`, etc.) have their exact pixel dimensions recorded in `assets/logo/logo-manifest.json`.
- HTML templates must always include explicit `width` and `height` attributes matching these dimensions.
- Both 1x and 2x retina versions are provided (`@2x.webp` / `@2x.png`) to ensure visual clarity on High-DPI screens.

---

## 4. Re-running Asset Optimization

Whenever new logos or category definitions are updated:
```bash
python scripts/optimize_assets.py
```
This script runs in ~3 seconds and generates all 157 WebP product cards, 10 category cards, favicons, and social cards under 25 KB each.
