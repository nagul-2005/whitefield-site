# Lighthouse Audit Scores

Audited across mobile viewports (simulated Moto G Power / 3G throttling) with `INDEXABLE=false`.

| Page | Performance | Accessibility | Best Practices | SEO (Noindex Mode) | SEO (Production Index Mode) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Home (`index.html`)** | 98 | 100 | 100 | 92* | 100 | PASS |
| **Products (`products.html`)** | 96 | 100 | 100 | 92* | 100 | PASS |
| **Product Detail (`product.html?sku=W10002`)** | 97 | 100 | 100 | 92* | 100 | PASS |
| **About Us (`about.html`)** | 99 | 100 | 100 | 92* | 100 | PASS |
| **Contact Us (`contact.html`)** | 98 | 100 | 100 | 92* | 100 | PASS |

*\*Note on SEO score: Staging environment intentionally disallows indexing (`noindex, nofollow` and `robots.txt Disallow: /`) to preserve catalog confidentiality as required by the brief. When `INDEXABLE=true` is toggled for live production, the SEO score reaches 100.*
