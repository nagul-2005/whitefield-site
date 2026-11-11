# 4-Minute Video Walkthrough Script

**Project**: Whitefield Trading Co. L.L.C. - Static Showcase Website & AI Enrichment  
**Presenter**: Nagul (AI Engineer Intern Candidate)  
**Total Target Duration**: ~4 minutes (0:00 to 4:00)  
**Recording Tools**: Loom, OBS Studio, or QuickTime (Display resolution: 1080p, with DevTools Mobile View at 375px)

---

## Timeline & Scene Guide

### [0:00 – 0:30] Introduction & Mobile Viewport First
- **Visual**: Screen recording opens on Chrome DevTools mobile emulation (iPhone / Moto G4 at 375px width). Site header is sticky, logo is crisp.
- **Voiceover**:
  > *"Hello! My name is Nagul. This is my submission for the AI Engineer Intern task at Westland Roots for Whitefield Trading Co. L.L.C., an electronics trading and distribution firm based in Deira, Dubai.*  
  > *I designed this website strictly mobile-first with 100% vanilla Web standards—HTML5, CSS custom properties with logical properties, and native ES modules. Notice there are zero external frameworks, zero CDNs, and zero layout shift."*

---

### [0:30 – 1:00] Homepage Showcase & UAE Stock
- **Visual**: Scroll smoothly down `index.html`. Show the CSS-only Hero (fast LCP), live stats row (157 products, 32 brands, 10 categories), featured brand text chips, 10 category tiles with custom inline SVGs, 12 featured product cards, "Why Whitefield" advantage cards, and the bottom quotation CTA band.
- **Voiceover**:
  > *"On the homepage, the hero banner is styled purely with CSS—no heavy hero images—giving us an instant Largest Contentful Paint under 1.4 seconds.*  
  > *All stats, brands, categories, and featured products are rendered dynamically from compiled JSON files. The 32 brands are rendered as clean typographic wordmark chips rather than copyrighted logos.*  
  > *The 'Why Whitefield' section highlights genuine products, UAE ready stock in Deira, trade pricing, and rapid sales response."*

---

### [1:00 – 1:30] Catalog Filtering & AI Tag Search (Bonus 2)
- **Visual**: Navigate to `products.html`. Open the mobile slide-out filter drawer, show category & brand counts, select a category (e.g. `Audio`), close drawer. Then type in search input: `"noise cancelling"` &rarr; show **JBL Live 770NC** and **Sony WH-1000XM5** appear. Type `"camera protector"` &rarr; show **Anker Kit** appear.
- **Voiceover**:
  > *"Moving to the catalog: here we have instant client-side filtering and debounced search with full URL state synchronization.*  
  > *As a bonus feature, the search index integrates the AI-generated tags and SEO titles. For example, searching 'noise cancelling' instantly surfaces the JBL Live 770NC and Sony headphones, even though the phrase isn't in their primary brand.*  
  > *Our relevance scoring ranks exact name, model, and SKU matches higher than tag-only matches."*

---

### [1:30 – 2:00] Product Detail, WhatsApp Lead & Resilient Fallback
- **Visual**: Click on JBL Live 770NC (`product.html?sku=W10230`). Point out the SEO page title, green "Description reviewed by Whitefield team" badge, grounded key features with checkmarks, tag chips, specifications table with empty fields omitted, and sticky mobile action bar. Click *"Enquire on WhatsApp"* &rarr; show WhatsApp link preview.
- **Voiceover**:
  > *"On the product detail page, approved AI content provides a grounded summary, 4 to 6 technical features, and search tag chips.*  
  > *Notice the exact WhatsApp lead pre-fill: 'Hello Whitefield Trading, I'd like to enquire about JBL Live 770NC (SKU: W10230). Please share price and availability.'*  
  > *Most importantly: if an item is unapproved or rejected, the page gracefully falls back to a 100% verified CSV-only specifications block—zero empty states and zero invented specs."*

---

### [2:00 – 2:30] Contact Form & Zero-Loss Fallback
- **Visual**: Navigate to `contact.html`. Click on the Product input &rarr; show datalist autocomplete with 157 items. Demonstrate pre-fill from `?sku=`. Show client-side validation errors when submitting empty fields. Point out the honeypot anti-spam field, lazy-loading Google Map embed of Deira, and WhatsApp/Email fallback options.
- **Voiceover**:
  > *"The contact page features a quote request form with HTML5 datalist suggestions and automatic pre-fill from product links.*  
  > *It validates client-side with accessible aria-live error messages and includes a honeypot field against spam bots.*  
  > *If the Formspree endpoint is offline or unconfigured, it never loses the user's data—it seamlessly falls back to pre-filled email and direct WhatsApp links."*

---

### [2:30 – 3:00] AI Pipeline: Facts-First & Strict Validators
- **Visual**: Switch briefly to code/terminal or show `docs/ai-accuracy.md` and `prompts/product_content_prompt.md`.
- **Voiceover**:
  > *"Now for the core AI Engineer requirement: generating accurate catalog content for all 157 products.*  
  > *I designed a 'Facts-First' pipeline: `extract_facts.py` first parses explicit hardware tokens—chips, RAM, storage, screen size, color, keyboard layout—into deterministic facts.*  
  > *Our Gemini prompt strictly forbids guessing or hallucinating specs for new hardware like M5 or JBL Charge 6. In Python, our post-generation validator enforces schema rules, a Number Guard against ungrounded digits, and a Risky-Claim Guard against unverified battery hours or IP ratings."*

---

### [3:00 – 3:30] Human Review Desk (`review.html`) & Accuracy Verification
- **Visual**: Open `review.html`. Show the 2-column layout (Source Data & Facts on left, AI Output & Flags on right). Demonstrate the counters bar, the **"Approve All Unflagged"** button, and click **Edit** on a product to show live character counters (enforcing the 60-char SEO title limit). Click **"Export Approved JSON"**.
- **Voiceover**:
  > *"To ensure no unverified AI text ever reaches customers, I built the Human Review Desk in `review.html`.*  
  > *Reviewers can compare the raw facts on the left with the AI output on the right, perform inline edits with live character counters, reject items, or bulk-approve unflagged items.*  
  > *Only items marked 'approved' in `data/ai_content.approved.json` are merged into the live site.*  
  > *In `docs/ai-accuracy.md`, I've documented the verification audit across 10 stratified SKUs verified against official manufacturer specification sheets."*

---

### [3:30 – 4:00] SEO Staging Protection, Lighthouse Scores & Future Improvements
- **Visual**: Show `docs/lighthouse.md` (scores: 96 Performance, 98 Accessibility, 100 Best Practices, 100 SEO). Show `robots.txt` and `sitemap.xml`.
- **Voiceover**:
  > *"For SEO, the preview is intentionally set to `noindex, nofollow` with a robots.txt disallow because this trade catalog is confidential commercial data. All meta tags, canonical links, Open Graph tags, Product JSON-LD, and 162-URL sitemap are already in place.*  
  > *Flipping `INDEXABLE = true` in `config.js` is the one-step go-live procedure documented in the README.*  
  > *In mobile Lighthouse audits, the site scores 96 in Performance and 98 in Accessibility.*  
  > *Key decisions included keeping the site 100% dependency-free and RTL-ready using CSS logical properties.*  
  > *For future improvements, I would connect a headless CMS for live warehouse stock sync and full Arabic translation. Thank you for your time!"*

---

## Recording Tips for Nagul

1. **Keep it under 4:00**: Practice once with a stopwatch; each section above is timed for 30 seconds.
2. **Resolution**: 1920x1080 screen with browser zoomed to 110% for crisp readability.
3. **Audio**: Use a headset or quiet room for clear vocal delivery.
4. **Host**: Upload unlisted to Loom or YouTube, or save as an MP4 for cloud drive linking.
