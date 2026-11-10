PROJECT: Test-task website for Whitefield Trading Co. L.L.C. (Deira, Dubai), built by me (Nagul) for the AI Engineer Intern role at Westland Roots LLP. Deadline Fri 13 Nov 2026.
GOAL: A 5-page STATIC lead-generation product showcase (no cart, no payments, no backend, no database). Pages: index.html (Home), products.html, product.html?sku=W10002 (one reusable detail template), about.html, contact.html.
STACK: plain HTML5, CSS3 with custom properties, vanilla JS (ES modules). No frameworks, no unused libraries. Python 3 only for build and AI scripts.
BRAND: deep green #033D21, gold #E0A950, off-white surfaces. Clean, premium electronics-retail look. Logos live in /assets/logo.
COMPANY: Whitefield Trading Co. L.L.C. (whitefieldtrading.com), Al Tannak Building 185, Shop No. 1, Freej Al Murar, Deira, Dubai, UAE. Email shemeer@whitefieldtrading.com. Trading and distribution of consumer electronics and accessories (Apple, Sony, JBL, Fujifilm, HP, DJI, Anker and more) to retail and trade customers across the UAE. Phone and WhatsApp numbers are placeholders.
RULES (never break):
1. Products load from data/products.json with fetch. Never hard-code products in HTML.
2. Every product shows 'Price on request'.
3. Hide empty fields. Never print null, undefined, NaN or empty labels.
4. Mobile-first. Verify at 375, 768 and 1440 px.
5. RTL-ready: logical CSS properties only (margin-inline, padding-inline, inset-inline, text-align:start), lang and dir on <html>, no hard-coded left/right, no text baked into images.
6. Every product enquiry button opens WhatsApp (wa.me) with a pre-filled message containing product name and SKU. The number is a placeholder defined once in assets/js/config.js.
7. No API keys in code. Secrets only in .env (git-ignored).
8. Product data is confidential: private repo, noindex on the preview, nothing published publicly.
9. Lighthouse mobile at least 85 (aim 90+) for Performance and Accessibility. Images compressed, lazy-loaded, with width and height.
10. Clean readable code, commented where useful, organised folders: assets/{css,js,img,logo}, data, scripts, prompts, docs.
After each part reply with: files created or changed, how to run it, and what I should test. Then wait for my next part.