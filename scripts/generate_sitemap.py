import json
import os
from datetime import datetime

def main():
    site_url = "https://whitefield-trading.vercel.app"
    today = datetime.now().strftime("%Y-%m-%d")

    pages = [
        {"url": f"{site_url}/", "changefreq": "daily", "priority": "1.0"},
        {"url": f"{site_url}/products.html", "changefreq": "daily", "priority": "0.9"},
        {"url": f"{site_url}/about.html", "changefreq": "weekly", "priority": "0.7"},
        {"url": f"{site_url}/contact.html", "changefreq": "weekly", "priority": "0.8"}
    ]

    with open('data/products.json', 'r', encoding='utf-8') as f:
        products = json.load(f)

    for p in products:
        pages.append({
            "url": f"{site_url}/product.html?sku={p['sku']}",
            "changefreq": "weekly",
            "priority": "0.8"
        })

    xml_lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    ]

    for page in pages:
        xml_lines.append('  <url>')
        xml_lines.append(f"    <loc>{page['url']}</loc>")
        xml_lines.append(f"    <lastmod>{today}</lastmod>")
        xml_lines.append(f"    <changefreq>{page['changefreq']}</changefreq>")
        xml_lines.append(f"    <priority>{page['priority']}</priority>")
        xml_lines.append('  </url>')

    xml_lines.append('</urlset>')

    with open('sitemap.xml', 'w', encoding='utf-8') as f:
        f.write('\n'.join(xml_lines))

    print(f"Generated sitemap.xml with {len(pages)} URLs.")

if __name__ == '__main__':
    main()
