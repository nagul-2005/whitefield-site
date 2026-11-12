# Whitefield Trading – Product Showcase Website

A 5-page static website for Whitefield Trading Co. L.L.C. (Deira, Dubai), built as the test task for the AI Engineer Intern role at Westland Roots LLP.

> **Confidential:** the product data in this project belongs to Whitefield Trading. This repository is private. Please do not share or publish it.

**Live preview:** https://whitefield-trading.vercel.app/

## Pages
| Page | File |
| --- | --- |
| Home | `index.html` |
| Products | `products.html` |
| Product detail | `product.html?sku=W10230` |
| About Us | `about.html` |
| Contact Us | `contact.html` |

There is also an internal AI review page, `review.html`, which is not linked in the menu.

## Features
- All 157 products load from `data/products.json` (nothing is hard-coded in HTML)
- Filter by category and brand, search by name, model or SKU, and sort A–Z
- "Price on request" and a pre-filled WhatsApp enquiry on every product
- Quote form with email and WhatsApp fallback
- AI-generated product content (title, description, features, tags) for all products, checked in code and approved by a human before it appears on the site
- Mobile-first layout, RTL-ready CSS, SEO tags and a sitemap

## Tech
Plain HTML, CSS and JavaScript (no frameworks). Python scripts prepare the data and are run on my computer only. The live site is fully static.

## Run locally
```bash
python -m http.server 8000
```
Open http://localhost:8000

## Folder overview
```
assets/   css, js, images, logos
data/     raw CSV, products.json, categories.json, AI content
scripts/  Python build and AI scripts
prompts/  AI prompt
docs/     data report, AI accuracy log, Lighthouse results
```

## Update the products
1. Put the new CSV in `data/raw/`
2. Run `python scripts/build_products.py`
3. Run `python scripts/generate_sitemap.py`

To add real photos, save them as `assets/img/products/<SKU>.webp` (or `.jpg`). A missing image falls back to a placeholder.

## Configuration
Edit `assets/js/config.js` to set the WhatsApp number, phone, email, form endpoint and the `INDEXABLE` flag. The WhatsApp and phone numbers are placeholders until the client confirms them.

## Data cleaning and categories
The 20 raw categories were merged into 10. The mapping, fixes (typos, junk model values, misfiled items) and questions for the client are in `docs/data-report.md` and `docs/category-mapping.md`.

## AI content pipeline
1. `scripts/extract_facts.py` pulls specs that are already stated in each product name
2. `scripts/generate_content.py` asks an LLM to write content using only those facts
3. Code checks the output (title length, feature and tag counts, any number not in the facts, risky claims)
4. I review and approve the content in `review.html`; only approved items show on the site

How it was checked is in `docs/ai-accuracy.md`.

Set the API key in a `.env` file (copy `.env.example`). The key is never committed.

## SEO and indexing
The preview is set to `noindex` on purpose because the data is confidential. To go live, set `INDEXABLE = true` in `config.js`, run `python scripts/generate_sitemap.py`, and redeploy.

## Lighthouse (mobile)
| Page | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| Home | _ | _ | _ | _ |
| Products | _ | _ | _ | _ |
| Product detail | _ | _ | _ | _ |
| About | _ | _ | _ | _ |
| Contact | _ | _ | _ | _ |

## Known limitations
- Phone and WhatsApp numbers are placeholders
- The contact form needs a real Formspree ID to send emails
- Product images are placeholders until real photos are added

## Deployment
Deployed on Vercel from a private GitHub repository.

Author: Nagul Pranav D
