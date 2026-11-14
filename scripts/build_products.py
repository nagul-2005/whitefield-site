import os
import re
import json
import pandas as pd

def clean_str(val):
    if pd.isna(val) or val is None:
        return ""
    s = str(val).strip()
    s = re.sub(r'\s+', ' ', s)
    if s.lower() in ['nan', 'none', 'null', 'undefined']:
        return ""
    return s

def clean_model(val):
    s = clean_str(val)
    if s.lower() in ['accssories', 'softwares', 'fortnite', 'n/a', 'na']:
        return ""
    return s

def clean_ean(val):
    s = clean_str(val)
    # Ensure EAN stays as digits string
    if s.endswith('.0'):
        s = s[:-2]
    return s

RAW_CAT_TO_CANONICAL = {
    'Audio Devices': 'Audio',
    'Headphones': 'Audio',
    'Speaker': 'Audio',
    'Laptops': 'Laptops & Accessories',
    'Laptops Accessories': 'Laptops & Accessories',
    'Keyboard': 'Laptops & Accessories',
    'Cameras': 'Cameras',
    'Camera Accessories': 'Camera Accessories',
    'Mobiles': 'Mobiles & Tablets',
    'Tablets': 'Mobiles & Tablets',
    'Mobile Accessories': 'Mobile Accessories',
    'Wearables': 'Wearables',
    'Gaming': 'Gaming',
    'Small Appliances': 'Home & Personal Care',
    'Personal Care': 'Home & Personal Care',
    'Capsule': 'Home & Personal Care',
    'Storage': 'Storage, Office & Software',
    'Office Electronics': 'Storage, Office & Software',
    'Software': 'Storage, Office & Software',
    'Electronics': 'Storage, Office & Software'
}

CAT_SLUGS = {
    'Audio': 'audio',
    'Laptops & Accessories': 'laptops-accessories',
    'Cameras': 'cameras',
    'Camera Accessories': 'camera-accessories',
    'Mobiles & Tablets': 'mobiles-tablets',
    'Mobile Accessories': 'mobile-accessories',
    'Wearables': 'wearables',
    'Gaming': 'gaming',
    'Home & Personal Care': 'home-personal-care',
    'Storage, Office & Software': 'storage-office-software'
}

CAT_IMAGES = {
    'audio': 'assets/img/categories/audio.webp',
    'laptops-accessories': 'assets/img/categories/laptops-accessories.webp',
    'cameras': 'assets/img/categories/cameras.webp',
    'camera-accessories': 'assets/img/categories/camera-accessories.webp',
    'mobiles-tablets': 'assets/img/categories/mobiles-tablets.webp',
    'mobile-accessories': 'assets/img/categories/mobile-accessories.webp',
    'wearables': 'assets/img/categories/wearables.webp',
    'gaming': 'assets/img/categories/gaming.webp',
    'home-personal-care': 'assets/img/categories/home-personal-care.webp',
    'storage-office-software': 'assets/img/categories/storage-office-software.webp'
}

def make_slug(text):
    text = text.lower()
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')

def extract_variant(name):
    # Colours or specs
    colors = ['Space Black', 'Silver', 'Space Grey', 'Midnight', 'Starlight', 'Blue', 'Black', 'White', 'Red', 'Purple', 'Pink', 'Green', 'Yellow', 'Gold', 'Titanium', 'Desert Titanium', 'Natural Titanium', 'Dark Blue', 'Teal', 'Lavender']
    for c in colors:
        if re.search(r'\b' + re.escape(c) + r'\b', name, re.IGNORECASE):
            return c
    if 'arabic' in name.lower() or 'english' in name.lower():
        if 'arabic' in name.lower() and 'english' in name.lower():
            return 'Arabic / English'
        elif 'arabic' in name.lower():
            return 'Arabic'
        elif 'english' in name.lower():
            return 'English'
    return ""

def make_short_name(name, brand, model):
    if len(name) <= 60:
        return name
    # Try splitting at comma or dash
    parts = re.split(r'[,–—|-]', name)
    first_part = parts[0].strip()
    if len(first_part) >= 20 and len(first_part) <= 65:
        return first_part
    words = name.split()
    short = ""
    for w in words:
        if len(short + " " + w) > 60:
            break
        short = (short + " " + w).strip()
    return short or name[:60]

def main():
    csv_path = 'data/raw/whitefield_products.csv'
    df = pd.read_csv(csv_path, dtype=str)

    # Load overrides
    overrides_path = 'data/category_overrides.json'
    overrides = {}
    if os.path.exists(overrides_path):
        with open(overrides_path, 'r', encoding='utf-8') as f:
            overrides = json.load(f)

    # Track warnings and transformations
    warnings = []
    changes = []
    
    seen_skus = set()
    products = []
    
    featured_skus = {
        'W10002', # Anker Soundcore Select 4 Go
        'W10003', # Anker Soundcore Select 4 Go
        'W10004', # Anker Soundcore Select 4 Go
        'W10105', # DJI Mic Mini
        'W10213', # JBL Charge 6 Blue
        'W10209', # JBL Charge 6 Purple
        'W10210', # JBL Charge 6 Red
        'W10212', # JBL Charge 6 White
        'W10419', # Sony WH-1000XM5
        'W10397', # Sony PlayStation 5 Slim
        'W10206', # Insta360 Luna
        'W10170'  # Fujifilm Instax Mini 12
    }

    for idx, row in df.iterrows():
        sku = clean_str(row.get('sku'))
        if not sku:
            raise ValueError(f"Missing SKU at row {idx}")
        if sku in seen_skus:
            raise ValueError(f"Duplicate SKU {sku} found at row {idx}")
        seen_skus.add(sku)

        raw_name = clean_str(row.get('name'))
        raw_brand = clean_str(row.get('brand'))
        raw_cat = clean_str(row.get('category'))
        raw_model = clean_str(row.get('model'))
        raw_ean = clean_str(row.get('ean'))

        # Brand fix
        brand = raw_brand
        if brand.lower() == 'hahmel':
            brand = 'Hahnel'
            changes.append(f"{sku}: Fixed brand 'Hahmel' -> 'Hahnel'")
        
        # Suspicious brand checks
        if 'fortnite' in raw_name.lower() or 'nintendo' in raw_name.lower():
            warnings.append(f"{sku}: Item '{raw_name}' listed under brand '{brand}'")
        if 'gift box' in raw_name.lower():
            warnings.append(f"{sku}: Gift box item listed under brand '{brand}'")

        # Category mapping & overrides
        if sku in overrides:
            cat = overrides[sku]
            changes.append(f"{sku}: Overrode category '{raw_cat}' -> '{cat}' via category_overrides.json")
        else:
            cat = RAW_CAT_TO_CANONICAL.get(raw_cat, raw_cat)
            if cat != raw_cat:
                changes.append(f"{sku}: Mapped raw category '{raw_cat}' -> '{cat}'")

        cat_slug = CAT_SLUGS.get(cat, make_slug(cat))

        # Model and EAN cleaning
        model = clean_model(raw_model)
        if raw_model and not model:
            changes.append(f"{sku}: Cleaned placeholder model '{raw_model}' to empty")
        
        ean = clean_ean(raw_ean)
        if raw_ean and not ean:
            changes.append(f"{sku}: Cleaned invalid EAN '{raw_ean}' to empty")

        variant = extract_variant(raw_name)
        short_name = make_short_name(raw_name, brand, model)
        slug = f"{make_slug(brand)}-{make_slug(short_name)}-{sku.lower()}"

        # Image selection: prioritize real assets/img/products/<sku>.webp
        img_sku_path = f"assets/img/products/{sku}.webp"
        if os.path.exists(img_sku_path):
            img_path = img_sku_path
        else:
            img_path = CAT_IMAGES.get(cat_slug, "assets/img/products/placeholder.webp")

        search_tokens = [raw_name.lower(), brand.lower(), cat.lower(), sku.lower()]
        if model:
            search_tokens.append(model.lower())
        if ean:
            search_tokens.append(ean.lower())
        if variant:
            search_tokens.append(variant.lower())
        search_text = " ".join(search_tokens)

        prod = {
            "sku": sku,
            "name": raw_name,
            "short_name": short_name,
            "brand": brand,
            "category": cat,
            "category_slug": cat_slug,
            "original_category": raw_cat,
            "slug": slug,
            "search_text": search_text,
            "image": img_path,
            "featured": sku in featured_skus
        }
        if model:
            prod["model"] = model
        if ean:
            prod["ean"] = ean
        if variant:
            prod["variant"] = variant

        products.append(prod)

    # Sort products deterministically by SKU
    products.sort(key=lambda x: x['sku'])

    # Write data/products.json
    os.makedirs('data', exist_ok=True)
    with open('data/products.json', 'w', encoding='utf-8') as f:
        json.dump(products, f, indent=2, ensure_ascii=False)
    print(f"Wrote data/products.json with {len(products)} products.")

    # Categories list with counts
    cat_counts = {}
    for p in products:
        c = p['category']
        cat_counts[c] = cat_counts.get(c, 0) + 1

    categories = []
    # Consistent canonical order
    canonical_order = [
        'Audio', 'Laptops & Accessories', 'Cameras', 'Camera Accessories',
        'Mobiles & Tablets', 'Mobile Accessories', 'Wearables', 'Gaming',
        'Home & Personal Care', 'Storage, Office & Software'
    ]
    for c in canonical_order:
        slug = CAT_SLUGS[c]
        categories.append({
            "name": c,
            "slug": slug,
            "count": cat_counts.get(c, 0),
            "image": CAT_IMAGES.get(slug, "")
        })

    with open('data/categories.json', 'w', encoding='utf-8') as f:
        json.dump(categories, f, indent=2, ensure_ascii=False)
    print(f"Wrote data/categories.json with {len(categories)} categories.")

    # Brands list with counts
    brand_counts = {}
    for p in products:
        b = p['brand']
        brand_counts[b] = brand_counts.get(b, 0) + 1

    brands = []
    for b in sorted(brand_counts.keys(), key=lambda x: (-brand_counts[x], x.lower())):
        brands.append({
            "name": b,
            "slug": make_slug(b),
            "count": brand_counts[b]
        })

    with open('data/brands.json', 'w', encoding='utf-8') as f:
        json.dump(brands, f, indent=2, ensure_ascii=False)
    print(f"Wrote data/brands.json with {len(brands)} brands.")

    # Generate docs/data-report.md
    os.makedirs('docs', exist_ok=True)
    missing_model = [p['sku'] for p in products if 'model' not in p]
    missing_ean = [p['sku'] for p in products if 'ean' not in p]

    report = f"""# Whitefield Products Data Report

Generated automatically by `scripts/build_products.py`.

## Summary
- **Total Products Processed**: {len(products)}
- **Unique Categories**: {len(categories)}
- **Unique Brands**: {len(brands)}
- **Missing Model**: {len(missing_model)} items ({', '.join(missing_model[:15])}{'...' if len(missing_model) > 15 else ''})
- **Missing EAN**: {len(missing_ean)} items ({', '.join(missing_ean[:15])}{'...' if len(missing_ean) > 15 else ''})

## Category Breakdown
| Category | Slug | Count |
| :--- | :--- | :--- |
"""
    for c in categories:
        report += f"| {c['name']} | `{c['slug']}` | {c['count']} |\n"

    report += "\n## Brand Breakdown (Top 15)\n| Brand | Count |\n| :--- | :--- |\n"
    for b in brands[:15]:
        report += f"| {b['name']} | {b['count']} |\n"

    report += f"\n## Data Cleanups and Category Overrides ({len(changes)} actions)\n"
    for ch in changes[:30]:
        report += f"- {ch}\n"
    if len(changes) > 30:
        report += f"- ... and {len(changes) - 30} more\n"

    report += f"\n## Suspicious Items and Warnings ({len(warnings)} logged)\n"
    for w in warnings:
        report += f"- ⚠️ {w}\n"

    with open('docs/data-report.md', 'w', encoding='utf-8') as f:
        f.write(report)
    print("Wrote docs/data-report.md")

    # Generate docs/category-mapping.md
    cat_mapping_doc = """# Category Mapping Rationale

Whitefield Trading Co. L.L.C. raw CSV data contained 20 overlapping and granular categories. These have been consolidated into exactly 10 professional trade departments.

## Mapping Table

| Canonical Category (10) | Raw Categories Merged (20) | Notes & Strategic Rationale |
| :--- | :--- | :--- |
| **Audio** | Audio Devices, Headphones, Speaker | Consolidates all personal, studio, and portable sound equipment. |
| **Laptops & Accessories** | Laptops, Laptops Accessories, Keyboard | Computing hardware and peripheral inputs for office and workstation setups. |
| **Cameras** | Cameras | Professional digital camera bodies, action cameras, and imaging sensors. |
| **Camera Accessories** | Camera Accessories | Lenses, wireless microphones, camera power adapters, and camera mounts. |
| **Mobiles & Tablets** | Mobiles, Tablets | Handheld mobile communication devices, smart tablets, and cellular hardware. |
| **Mobile Accessories** | Mobile Accessories | Screen protectors, charging cables, power banks, and protective cases. |
| **Wearables** | Wearables | Smartwatches, health trackers, and wearable companion hardware. |
| **Gaming** | Gaming | Consoles, wireless game controllers, gaming headsets, and interactive hardware. |
| **Home & Personal Care** | Small Appliances, Personal Care, Capsule | Consumer lifestyle appliances, shavers, oral care, and coffee machines. |
| **Storage, Office & Software** | Storage, Office Electronics, Software, Electronics | External SSDs, enterprise flash drives, label printers, and office utility gear. |

## Category Overrides Table
| SKU | Product Name | Original Raw Category | Clean Override Category | Reason |
| :--- | :--- | :--- | :--- | :--- |
| `W10236` | JBL Tune 530BT | Wearables | Audio | On-ear Bluetooth wireless headphones misfiled as wearable. |
| `W10257` | Motorola Moto Buds | Mobiles | Audio | True wireless earbuds misfiled under mobile phones. |
| `W10205` | Insta360 Luna | Wearables | Cameras | 360-degree action imaging camera misfiled under wearables. |
| `W10206` | Insta360 Luna Ultra Bundle | Wearables | Cameras | Imaging camera hardware misfiled under wearables. |
| `W10066` | Apple Magic Keyboard | Mobile Accessories | Laptops & Accessories | Full desktop / laptop typing peripheral. |
| `W10068` | Apple TV Siri Remote | Electronics | Storage, Office & Software | Media streaming remote control accessory. |
"""
    with open('docs/category-mapping.md', 'w', encoding='utf-8') as f:
        f.write(cat_mapping_doc)
    print("Wrote docs/category-mapping.md")

if __name__ == '__main__':
    main()
