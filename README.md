# Whitefield Trading Co. L.L.C. - Static Showcase Website

A clean, 5-page static lead-generation product showcase for Whitefield Trading Co. L.L.C. (Deira, Dubai), trading consumer electronics and accessories (Apple, Sony, JBL, DJI, Fujifilm, HP, Anker, and more).

## Tech Stack
- HTML5 & CSS3 with CSS custom properties
- Vanilla JavaScript (ES modules)
- No frameworks or external UI dependencies

## Local Development Server

Run Python's built-in HTTP server from the project root:

```bash
# Start local server on port 8000
python -m http.server 8000
```

Then open your browser at:
[http://localhost:8000](http://localhost:8000)

## Page Inventory
1. `index.html` - Homepage with brand introduction & showcase
2. `products.html` - Catalog with client-side search & category/brand filtering
3. `product.html?sku=...` - Reusable product detail template with WhatsApp lead generation
4. `about.html` - Business background and UAE distribution capabilities
5. `contact.html` - Location details (Freej Al Murar, Deira) & direct quotation enquiry

## Project Structure
```
whitefield-site/
├── assets/
│   ├── css/
│   │   └── main.css         # Design system, CSS variables & responsive rules
│   ├── js/
│   │   ├── config.js        # Business constants & WhatsApp URL generator
│   │   └── main.js          # Shared client navigation & footer logic
│   ├── img/                 # Optimized product & UI imagery
│   └── logo/                # Brand identity logos and favicons
├── data/
│   ├── raw/                 # Original product source files (CSV)
│   └── products.json        # Compiled product catalog
├── docs/                    # Documentation
├── prompts/                 # AI engineering prompts
├── scripts/                 # Build & automation scripts (Python 3)
├── .env.example             # Secret environment variable template
├── .gitignore               # Git ignore rules
└── AGENT_RULES.md           # Core project rules & constraints
```
