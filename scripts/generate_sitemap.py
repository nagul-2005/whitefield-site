#!/usr/bin/env python3
"""
Sitemap and Robots.txt Generator
Whitefield Trading Co. L.L.C.

Generates sitemap.xml containing the 5 core pages and all 157 product detail URLs.
Respects the INDEXABLE flag from assets/js/config.js to output appropriate robots.txt.
"""

import os
import re
import json
import datetime
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
BASE_URL = "https://whitefieldtrading.com"
PRODUCTS_FILE = ROOT_DIR / "data" / "products.json"
CONFIG_FILE = ROOT_DIR / "assets" / "js" / "config.js"
SITEMAP_FILE = ROOT_DIR / "sitemap.xml"
ROBOTS_FILE = ROOT_DIR / "robots.txt"


def is_indexable() -> bool:
    """Check if site is marked INDEXABLE in config.js."""
    if not CONFIG_FILE.exists():
        return False
    content = CONFIG_FILE.read_text(encoding="utf-8")
    match = re.search(r"export\s+const\s+INDEXABLE\s*=\s*(true|false)", content)
    if match:
        return match.group(1).lower() == "true"
    return False


def generate_sitemap():
    """Build sitemap.xml with 5 core pages + 157 product URLs."""
    today = datetime.date.today().isoformat()
    
    # 5 primary pages
    core_pages = [
        {"loc": f"{BASE_URL}/", "priority": "1.0", "changefreq": "weekly"},
        {"loc": f"{BASE_URL}/products.html", "priority": "0.9", "changefreq": "daily"},
        {"loc": f"{BASE_URL}/about.html", "priority": "0.7", "changefreq": "monthly"},
        {"loc": f"{BASE_URL}/contact.html", "priority": "0.8", "changefreq": "monthly"},
        {"loc": f"{BASE_URL}/product.html", "priority": "0.5", "changefreq": "weekly"},
    ]

    # Load 157 products
    with open(PRODUCTS_FILE, "r", encoding="utf-8") as f:
        products = json.load(f)

    product_urls = []
    for p in products:
        sku = p.get("sku", "").strip()
        if sku:
            product_urls.append({
                "loc": f"{BASE_URL}/product.html?sku={sku}",
                "priority": "0.8",
                "changefreq": "weekly",
                "lastmod": today
            })

    # Assemble XML
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <!-- Core Static Pages -->'
    ]

    for page in core_pages:
        lines.append('  <url>')
        lines.append(f'    <loc>{page["loc"]}</loc>')
        lines.append(f'    <lastmod>{today}</lastmod>')
        lines.append(f'    <changefreq>{page["changefreq"]}</changefreq>')
        lines.append(f'    <priority>{page["priority"]}</priority>')
        lines.append('  </url>')

    lines.append('  <!-- 157 Product Detail URLs -->')
    for item in product_urls:
        lines.append('  <url>')
        lines.append(f'    <loc>{item["loc"]}</loc>')
        lines.append(f'    <lastmod>{item["lastmod"]}</lastmod>')
        lines.append(f'    <changefreq>{item["changefreq"]}</changefreq>')
        lines.append(f'    <priority>{item["priority"]}</priority>')
        lines.append('  </url>')

    lines.append('</urlset>')

    sitemap_content = '\n'.join(lines) + '\n'
    SITEMAP_FILE.write_text(sitemap_content, encoding="utf-8")
    print(f"Generated {SITEMAP_FILE.name} with {len(core_pages) + len(product_urls)} URLs ({len(core_pages)} core + {len(product_urls)} products).")


def generate_robots():
    """Generate robots.txt according to INDEXABLE state."""
    indexable = is_indexable()
    
    if indexable:
        content = f"""# Production Robots Configuration
# Whitefield Trading Co. L.L.C.
User-agent: *
Allow: /
Disallow: /review.html
Disallow: /data/*.approved.json

Sitemap: {BASE_URL}/sitemap.xml
"""
        print(f"Generated robots.txt (PRODUCTION mode: indexable=true).")
    else:
        content = f"""# Staging / Preview Environment
# Whitefield Trading Co. L.L.C.
# Commercial catalog data is confidential prior to go-live.
# Toggle INDEXABLE = true in assets/js/config.js and re-run scripts/generate_sitemap.py to enable indexing.
User-agent: *
Disallow: /

Sitemap: {BASE_URL}/sitemap.xml
"""
        print(f"Generated robots.txt (PREVIEW mode: indexable=false, Disallow: /).")

    ROBOTS_FILE.write_text(content, encoding="utf-8")


if __name__ == "__main__":
    generate_sitemap()
    generate_robots()
