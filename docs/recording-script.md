# 4-Minute Walkthrough Recording Script

**Project**: Whitefield Trading Co. L.L.C. Website  
**Presenter**: Nagul Pranav D  
**Target Duration**: 04:00 minutes  

---

### [00:00 - 00:45] 1. Architecture & Design System Overview
- **Visual**: Show Home page (`index.html`) at desktop resolution (1440px).
- **Audio**: "Welcome. Here is the new production site for Whitefield Trading Co. L.L.C., built from scratch as a high-performance 5-page static web application. It follows a restrained palette of deep emerald `#033D21`, off-white surface `#F6F4EF`, and gold accent `#E0A950`.
- Notice the top utility bar, sticky navigation with live search, the hero section with Dubai regional hub badge, the 32-brand text strip, and the 10 photographic category departments."

---

### [00:45 - 01:30] 2. Product Catalog, Filtering & Instant Search
- **Visual**: Navigate to Products (`products.html`).
- **Audio**: "The catalog loads all 157 commercial SKUs dynamically via asynchronous fetch from JSON with zero null or empty fields.
- Let's filter by category 'Audio' — instant reactivity with live active-filter chips.
- Let's search 'XM5' or 'M4' — the search engine normalizes alphanumeric tokens, so punctuation like hyphens doesn't break queries.
- Notice the 4-column aligned product grid, SKU tabular numbers, representative badges, and full-width WhatsApp buttons."

---

### [01:30 - 02:15] 3. Reusable Product Detail & Lead Generation
- **Visual**: Click any product to open `product.html?sku=W10002` (Anker Soundcore) or `W10022` (Apple iPad Pro).
- **Audio**: "Every product renders through a single reusable detail template driven by URL query parameters.
- Empty specifications like missing models or EANs are hidden cleanly.
- The WhatsApp enquiry button pre-fills the exact SKU and product title.
- We also have a 'Request a quote' button that carries the SKU to the contact form, a copy-link helper, and related products from the same category."

---

### [02:15 - 03:00] 4. About, Contact & Fallback Lead Handlers
- **Visual**: Switch to `about.html` and `contact.html`.
- **Audio**: "The About page articulates Whitefield's Deira trading model, wholesale distribution pillars, and brand representations.
- On Contact, we have a complete RFQ lead form with product datalist autocomplete. If the online endpoint is offline, an automatic fallback reveals pre-filled WhatsApp and mailto links.
- Below is an interactive Google Maps embed for our Freej Al Murar showroom."

---

### [03:00 - 03:45] 5. AI Engineering Pipeline & Review Page
- **Visual**: Open `review.html`.
- **Audio**: "For Phase 8, we built an AI engineering pipeline with Google Gemini.
- `extract_facts.py` extracts verified technical tokens from the catalog strings.
- `generate_content.py` generates concise SEO titles, meta descriptions, and bullet points while strictly enforcing anti-hallucination guardrails against unverified battery hours or megapixels.
- In this offline `review.html` portal, reviewers can inspect facts, character counters, edit copy, approve records, and export approved JSON."

---

### [03:45 - 04:00] 6. Mobile Responsiveness & Closing
- **Visual**: Toggle browser DevTools to iPhone / 375px mobile view.
- **Audio**: "Finally, the entire site is mobile-first: hamburger drawer, 44px touch targets, sticky bottom action bar on product detail, and full RTL bilingual readiness for Arabic. Thank you."
