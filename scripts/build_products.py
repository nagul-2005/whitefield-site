#!/usr/bin/env python3
"""
Whitefield Trading Co. L.L.C. - Product Data Pipeline
Converts raw CSV data into sanitized, validated JSON catalogs for client-side rendering.
"""

import os
import re
import json
import pandas as pd

RAW_CSV_PATH = os.path.join("data", "raw", "whitefield_products.csv")
PRODUCTS_JSON_PATH = os.path.join("data", "products.json")
CATEGORIES_JSON_PATH = os.path.join("data", "categories.json")
BRANDS_JSON_PATH = os.path.join("data", "brands.json")
CATEGORY_OVERRIDES_PATH = os.path.join("data", "category_overrides.json")
REPORT_MD_PATH = os.path.join("docs", "data-report.md")
MAPPING_MD_PATH = os.path.join("docs", "category-mapping.md")

# Exactly 10 target categories
RAW_TO_TARGET_CATEGORY = {
    "Audio Devices": "Audio",
    "Headphones": "Audio",
    "Speaker": "Audio",
    "Laptops": "Laptops & Accessories",
    "Laptops Accessories": "Laptops & Accessories",
    "Keyboard": "Laptops & Accessories",
    "Cameras": "Cameras",
    "Camera Accessories": "Camera Accessories",
    "Mobiles": "Mobiles & Tablets",
    "Tablets": "Mobiles & Tablets",
    "Mobile Accessories": "Mobile Accessories",
    "Wearables": "Wearables",
    "Gaming": "Gaming",
    "Small Appliances": "Home & Personal Care",
    "Personal Care": "Home & Personal Care",
    "Capsule": "Home & Personal Care",
    "Storage": "Storage, Office & Software",
    "Office Electronics": "Storage, Office & Software",
    "Software": "Storage, Office & Software",
    "Electronics": "Storage, Office & Software"
}

CATEGORY_SLUGS = {
    "Audio": "audio",
    "Laptops & Accessories": "laptops-accessories",
    "Cameras": "cameras",
    "Camera Accessories": "camera-accessories",
    "Mobiles & Tablets": "mobiles-tablets",
    "Mobile Accessories": "mobile-accessories",
    "Wearables": "wearables",
    "Gaming": "gaming",
    "Home & Personal Care": "home-personal-care",
    "Storage, Office & Software": "storage-office-software"
}

CATEGORY_DESCRIPTIONS = {
    "Audio": "High-fidelity portable speakers, wireless noise-cancelling headphones, and sound equipment.",
    "Laptops & Accessories": "Premium ultrabooks, AI-powered laptops, keyboards, and protective tech bags.",
    "Cameras": "Mirrorless cameras, 4K gimbal creators, instant cameras, and security optics.",
    "Camera Accessories": "Genuine instant film packs, stable tripods, camera bags, and maintenance gear.",
    "Mobiles & Tablets": "Flagship smartphones, pro tablets, feature phones, and smart remotes.",
    "Mobile Accessories": "MagSafe cases, fast charging adapters, and durable braided cables.",
    "Wearables": "Lifestyle designer eyewear and wearable smart accessories.",
    "Gaming": "Next-gen PlayStation consoles, DualSense wireless controllers, and title editions.",
    "Home & Personal Care": "Smart body scales, wet & dry epilators, beard trimmers, and coffee capsules.",
    "Storage, Office & Software": "Professional high-speed SDXC cards, original ink cartridges, and operating software."
}

# 10 Featured products representing key brands (Apple, Sony, JBL, Fujifilm, DJI, HP, Anker, Insta360)
FEATURED_SKUS = {
    "W10004",  # Anker Soundcore Select 4 Go (Audio)
    "W10022",  # Apple iPad Pro M4 13 In (Mobiles & Tablets)
    "W10045",  # Apple MacBook Air 15" M4 (Laptops & Accessories)
    "W10105",  # DJI Mic Mini 2 Tx + 1 Rx (Audio)
    "W10132",  # DJI Osmo Pocket 3 Creator Combo (Cameras)
    "W10156",  # Fujifilm Digital Camera X100vi (Cameras)
    "W10183",  # Fujifilm X-T50 Kit (Cameras)
    "W10200",  # HP OmniBook 7 Aero AI Laptop (Laptops & Accessories)
    "W10206",  # Insta360 Luna Ultra Leica Gimbal Camera (Cameras)
    "W10218",  # JBL Flip 7 Portable Speaker (Audio)
    "W10419",  # Sony WH-1000XM5 Wireless Headphones (Audio)
    "W10390",  # Sony Alpha ZV-E10K Mirrorless Camera (Cameras)
}

def clean_text(val):
    if val is None or pd.isna(val):
        return ""
    text = str(val)
    # Collapse double spaces & strip
    text = re.sub(r"\s+", " ", text).strip()
    return text

def slugify(text):
    text = clean_text(text).lower()
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[\s_]+", "-", text)
    text = re.sub(r"-+", "-", text).strip("-")
    return text

def parse_variant(name):
    # Parse obvious color/variant patterns
    patterns = [
        r"\((Red/White|White|Black|Cosmic Black|Sandstone \(Sand\)|Sand|Digital Lavender|Lavender|Beige|Special Edition|Arabic|English)\)",
        r"(?: - | – )([A-Za-z]+ \([A-Za-z ]+\))$",
        r"(?: - | – )([A-Za-z]+ [A-Za-z]+ \(Limited Edition\))$",
        r"(?: - | – )(Beige|Black|Blue|White|Purple|Pink|Squad|Red|Silver|Platinum|Forest Grey|Off White|Off-White|Alpine Green|Odyssey Gray|Glacier Silver|Posy Green|Gold|Green)$",
        r"\b(Space Black|Glacier Silver|Odyssey Gray|Forest Grey|Off White|Off-White|Alpine Green|Soft Pink|Sky Blue|Starlight)\b"
    ]
    for pat in patterns:
        m = re.search(pat, name, re.IGNORECASE)
        if m:
            variant_str = clean_text(m.group(1))
            # avoid parsing specs as variants
            if not any(token in variant_str.lower() for token in ["gb", "inch", "mm", "core", "wifi"]):
                return variant_str
    return ""

def generate_short_name(full_name, brand):
    name = clean_text(full_name)
    if len(name) <= 60:
        return name
    
    # 1. Strip trailing parenthetical if removing it brings length <= 60
    m_paren = re.search(r"^(.*?)\s*\([^)]+\)$", name)
    if m_paren and len(m_paren.group(1).strip()) <= 60 and len(m_paren.group(1).strip()) >= 15:
        return m_paren.group(1).strip()

    # 2. Try splitting at standard separators (–, -, —, ,)
    seps = [" – ", " - ", " — ", ", "]
    for sep in seps:
        if sep in name:
            parts = name.split(sep)
            candidate = parts[0].strip()
            if len(candidate) >= 15 and len(candidate) <= 60:
                return candidate
    
    # 3. Clean redundant marketing phrases
    simplified = name
    for phrase in [" Waterproof and Drop-Proof", " Premium", " Next Gen AI", " Over-Ear Adaptive Noise Cancelling"]:
        simplified = simplified.replace(phrase, "")
        if len(simplified) <= 60 and len(simplified) >= 15:
            # Recheck separators on simplified string
            for sep in seps:
                if sep in simplified:
                    cand = simplified.split(sep)[0].strip()
                    if len(cand) <= 60 and len(cand) >= 15:
                        return cand
            return simplified.strip()

    # 4. Fallback to cutting at word boundary before 60 chars
    words = name.split()
    short = ""
    for w in words:
        if len(f"{short} {w}".strip()) <= 57:
            short = f"{short} {w}".strip()
        else:
            break
    return f"{short}..."

def build_pipeline():
    print(f"Reading raw product data from {RAW_CSV_PATH} with pandas (dtype=str)...")
    if not os.path.exists(RAW_CSV_PATH):
        raise FileNotFoundError(f"Missing {RAW_CSV_PATH}")

    df = pd.read_csv(RAW_CSV_PATH, dtype=str, encoding="utf-8")
    total_raw_rows = len(df)
    print(f"Total raw rows: {total_raw_rows}")

    # 1. Verify Unique SKUs
    dup_skus = df[df["sku"].duplicated(keep=False)]
    if len(dup_skus) > 0:
        raise ValueError(f"DUPLICATE SKUs FOUND: {dup_skus['sku'].unique().tolist()}")
    print("SKU uniqueness verified: 0 duplicates.")

    # 2. Load Category Overrides
    category_overrides = {}
    if os.path.exists(CATEGORY_OVERRIDES_PATH):
        with open(CATEGORY_OVERRIDES_PATH, "r", encoding="utf-8") as f:
            category_overrides = json.load(f)
        print(f"Loaded {len(category_overrides)} category overrides from {CATEGORY_OVERRIDES_PATH}.")

    # Tracking lists for documentation
    changes_log = []
    missing_models = []
    missing_eans = []
    warnings_log = []
    overrides_log = []

    products = []
    category_counts = {cat: 0 for cat in CATEGORY_SLUGS.keys()}
    brand_counts = {}

    for idx, row in df.iterrows():
        sku = clean_text(row["sku"])
        raw_name = clean_text(row["name"])
        raw_brand = clean_text(row["brand"])
        raw_category = clean_text(row["category"])
        raw_model = clean_text(row.get("model", ""))
        raw_ean = clean_text(row.get("ean", ""))

        # Brand Cleanups
        brand = raw_brand
        if raw_brand == "Hahmel":
            brand = "Hahnel"
            changes_log.append({
                "sku": sku,
                "field": "brand",
                "before": raw_brand,
                "after": brand,
                "reason": "Corrected vendor typo 'Hahmel' to official brand name 'Hahnel'"
            })

        # Name & Casing Cleanups
        name = raw_name
        casing_fixes = [
            (r"\bDji\b", "DJI", "Standardized DJI acronym casing"),
            (r"\bPs5\b", "PS5", "Standardized PS5 acronym casing"),
            (r"\bGaming Cd\b", "Gaming CD", "Standardized CD acronym casing"),
            (r"\bZv-E10k\b", "ZV-E10K", "Standardized Sony camera model casing"),
            (r"Over -Ear", "Over-Ear", "Normalized hyphen spacing in 'Over-Ear'"),
            (r"Headphones-\s*Blue", "Headphones - Blue", "Normalized hyphen delimiter before color"),
            (r"Silk-pil", "Silk-épil", "Repaired character encoding for Braun Silk-épil"),
            (r"Black And Decker", "BLACK+DECKER", "Standardized official brand styling"),
        ]

        for pat, repl, reason in casing_fixes:
            if re.search(pat, name):
                old_val = name
                name = re.sub(pat, repl, name)
                if old_val != name:
                    changes_log.append({
                        "sku": sku,
                        "field": "name",
                        "before": old_val,
                        "after": name,
                        "reason": reason
                    })

        # Category Assignment & Overrides
        target_category = RAW_TO_TARGET_CATEGORY.get(raw_category)
        if not target_category:
            raise ValueError(f"Unknown raw category '{raw_category}' on SKU {sku}")

        if sku in category_overrides:
            override_cat = category_overrides[sku]
            if override_cat not in CATEGORY_SLUGS:
                raise ValueError(f"Invalid override category '{override_cat}' for SKU {sku}")
            overrides_log.append({
                "sku": sku,
                "name": name,
                "brand": brand,
                "original_category": raw_category,
                "mapped_category": target_category,
                "override_category": override_cat
            })
            target_category = override_cat

        category_counts[target_category] = category_counts.get(target_category, 0) + 1
        brand_counts[brand] = brand_counts.get(brand, 0) + 1

        # Model Sanitization:
        # Treat NaN, empty, 'accssories', 'softwares', and 'Fortnite' as empty model
        model = raw_model
        if raw_model.lower() in ["", "nan", "accssories", "softwares", "fortnite"]:
            if raw_model:
                changes_log.append({
                    "sku": sku,
                    "field": "model",
                    "before": raw_model,
                    "after": "(omitted)",
                    "reason": f"Sanitized invalid placeholder model value '{raw_model}'"
                })
            model = ""
            missing_models.append({"sku": sku, "name": name, "brand": brand, "category": target_category})

        # EAN Sanitization
        ean = raw_ean
        if raw_ean.lower() in ["", "nan"]:
            ean = ""
            missing_eans.append({"sku": sku, "name": name, "brand": brand, "category": target_category})

        # Suspicious Brand Detection (Log for client)
        if brand == "Sony":
            if "fortnite" in name.lower():
                warnings_log.append({
                    "sku": sku,
                    "brand": brand,
                    "issue": "Epic Games 'Fortnite' digital key voucher listed under Sony brand"
                })
            elif "nintendo" in name.lower():
                warnings_log.append({
                    "sku": sku,
                    "brand": brand,
                    "issue": "Nintendo Switch physical game title listed under Sony brand"
                })
            elif "gift box" in name.lower():
                warnings_log.append({
                    "sku": sku,
                    "brand": brand,
                    "issue": "Generic Gaming CD Gift Box peripheral listed under Sony brand"
                })

        # Derived fields
        short_name = generate_short_name(name, brand)
        variant = parse_variant(name)
        cat_slug = CATEGORY_SLUGS[target_category]
        brand_slug = slugify(brand)
        short_slug = slugify(short_name)
        if short_slug.startswith(brand_slug):
            prod_slug = f"{short_slug}-{sku.lower()}"
        else:
            prod_slug = f"{brand_slug}-{short_slug}-{sku.lower()}"

        search_tokens = [name, brand, model, sku, target_category]
        search_text = " ".join([t for t in search_tokens if t]).lower()

        # Image selection: prioritize real photo, then generated WebP placeholder, then category card
        img_rel_dir = os.path.join("assets", "img", "products")
        specific_jpg = f"{sku}.jpg"
        specific_webp = f"{sku}.webp"
        specific_png = f"{sku}.png"

        if os.path.exists(os.path.join(img_rel_dir, specific_jpg)):
            image_path = f"assets/img/products/{specific_jpg}"
        elif os.path.exists(os.path.join(img_rel_dir, specific_png)):
            image_path = f"assets/img/products/{specific_png}"
        elif os.path.exists(os.path.join(img_rel_dir, specific_webp)):
            image_path = f"assets/img/products/{specific_webp}"
        else:
            image_path = f"assets/img/products/cat-{cat_slug}.webp"

        category_fallback_img = f"assets/img/products/cat-{cat_slug}.webp"

        is_featured = sku in FEATURED_SKUS

        # Build clean product object (Rule 3: Omit empty keys instead of writing null)
        prod_obj = {
            "sku": sku,
            "name": name,
            "short_name": short_name,
            "brand": brand,
            "category": target_category,
            "category_slug": cat_slug,
            "original_category": raw_category,
            "slug": prod_slug,
            "search_text": search_text,
            "image": image_path,
            "category_image": category_fallback_img,
            "featured": is_featured
        }

        if model:
            prod_obj["model"] = model
        if ean:
            prod_obj["ean"] = ean
        if variant:
            prod_obj["variant"] = variant

        products.append(prod_obj)

    # 3. Build Categories JSON
    categories = []
    for cat_name, cat_slug in CATEGORY_SLUGS.items():
        categories.append({
            "name": cat_name,
            "slug": cat_slug,
            "count": category_counts.get(cat_name, 0),
            "description": CATEGORY_DESCRIPTIONS.get(cat_name, "")
        })

    # 4. Build Brands JSON (sorted by count descending, then alphabetical)
    brands = []
    for b_name in sorted(brand_counts.keys(), key=lambda b: (-brand_counts[b], b)):
        brands.append({
            "name": b_name,
            "slug": slugify(b_name),
            "count": brand_counts[b_name]
        })

    # Write JSON files with clean formatting
    print(f"Writing {len(products)} products to {PRODUCTS_JSON_PATH}...")
    with open(PRODUCTS_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(products, f, indent=2, ensure_ascii=False)

    print(f"Writing {len(categories)} categories to {CATEGORIES_JSON_PATH}...")
    with open(CATEGORIES_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(categories, f, indent=2, ensure_ascii=False)

    print(f"Writing {len(brands)} brands to {BRANDS_JSON_PATH}...")
    with open(BRANDS_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(brands, f, indent=2, ensure_ascii=False)

    # 5. Generate docs/data-report.md
    print(f"Generating data quality report at {REPORT_MD_PATH}...")
    featured_count = sum(1 for p in products if p.get("featured", False))
    generate_report(
        total_products=len(products),
        categories=categories,
        brands=brands,
        missing_models=missing_models,
        missing_eans=missing_eans,
        changes_log=changes_log,
        overrides_log=overrides_log,
        warnings_log=warnings_log,
        featured_count=featured_count
    )

    print("\n--- Pipeline Execution Summary ---")
    print(f"Products Processed: {len(products)}")
    print(f"Categories (Strictly 10): {len(categories)}")
    print(f"Brands: {len(brands)}")
    print(f"Featured Products: {featured_count}")
    print(f"Missing Models: {len(missing_models)} (omitted from JSON)")
    print(f"Missing EANs: {len(missing_eans)} (omitted from JSON)")
    print(f"Casing/Data Cleanups: {len(changes_log)}")
    print(f"Category Overrides: {len(overrides_log)}")
    print(f"Client Warnings: {len(warnings_log)}")
    print("SUCCESS: Data pipeline ran cleanly!")

def generate_report(total_products, categories, brands, missing_models, missing_eans, changes_log, overrides_log, warnings_log, featured_count):
    lines = [
        "# Whitefield Trading Co. L.L.C. - Product Data Audit Report",
        "",
        "> Generated automatically by `scripts/build_products.py`.",
        "",
        "## 1. Executive Summary",
        "",
        f"- **Total Products Processed**: {total_products}",
        f"- **Unique SKUs**: {total_products} (100% Unique, no duplicates)",
        f"- **Unified Categories**: {len(categories)} (Merged from 20 raw categories)",
        f"- **Active Brands**: {len(brands)}",
        f"- **Featured Showcase Items**: {featured_count} products across top brands",
        f"- **Missing Models**: {len(missing_models)} items (safely omitted from JSON output)",
        f"- **Missing EANs**: {len(missing_eans)} items (safely omitted from JSON output)",
        f"- **Client Data Warnings**: {len(warnings_log)} suspicious brand assignments flagged",
        "",
        "---",
        "",
        "## 2. Category Distribution (Unified into 10)",
        "",
        "| Category | Slug | Product Count | Description |",
        "| :--- | :--- | :---: | :--- |"
    ]

    for c in categories:
        lines.append(f"| **{c['name']}** | `{c['slug']}` | {c['count']} | {c['description']} |")

    lines.extend([
        "",
        "---",
        "",
        "## 3. Brand Distribution",
        "",
        "| Brand | Slug | Product Count | % of Catalog |",
        "| :--- | :--- | :---: | :---: |"
    ])

    for b in brands:
        pct = (b['count'] / total_products) * 100
        lines.append(f"| {b['name']} | `{b['slug']}` | {b['count']} | {pct:.1f}% |")

    lines.extend([
        "",
        "---",
        "",
        "## 4. Category Overrides Applied (`data/category_overrides.json`)",
        "",
        "Explicit SKU overrides applied to correct misfiled items in the raw supplier feed:",
        "",
        "| SKU | Product Name | Brand | Raw Category | Target Category |",
        "| :--- | :--- | :--- | :--- | :--- |"
    ])

    for o in overrides_log:
        lines.append(f"| `{o['sku']}` | {o['name']} | {o['brand']} | {o['original_category']} | **{o['override_category']}** |")

    lines.extend([
        "",
        "---",
        "",
        "## 5. Client Data Warnings: Suspicious Brand Assignments",
        "",
        "> [!WARNING]",
        "> Per core data integrity rules, brands were **not silently modified**. The following items have suspicious brand assignments in the supplier CSV and should be verified with the client:",
        "",
        "| SKU | Assigned Brand | Flagged Issue / Recommended Client Action |",
        "| :--- | :--- | :--- |"
    ])

    for w in warnings_log:
        lines.append(f"| `{w['sku']}` | **{w['brand']}** | {w['issue']} |")

    lines.extend([
        "",
        "---",
        "",
        "## 6. Data Cleaning & Normalization Log",
        "",
        "| SKU | Field | Before | After | Reason |",
        "| :--- | :--- | :--- | :--- | :--- |"
    ])

    for ch in changes_log:
        lines.append(f"| `{ch['sku']}` | `{ch['field']}` | `{ch['before']}` | `{ch['after']}` | {ch['reason']} |")

    lines.extend([
        "",
        "---",
        "",
        "## 7. Missing Field Audits",
        "",
        f"### Missing Models ({len(missing_models)} products)",
        "The following products have no manufacturer model number (or contained invalid placeholders like `'accssories'`, `'softwares'`, `'Fortnite'`) and have the `model` key safely omitted from JSON:",
        "",
        "| SKU | Brand | Category | Product Name |",
        "| :--- | :--- | :--- | :--- |"
    ])

    for m in missing_models:
        lines.append(f"| `{m['sku']}` | {m['brand']} | {m['category']} | {m['name']} |")

    lines.extend([
        "",
        f"### Missing EAN Barcodes ({len(missing_eans)} products)",
        "The following products have missing EAN barcodes in the raw CSV and have the `ean` key omitted from JSON:",
        "",
        "| SKU | Brand | Category | Product Name |",
        "| :--- | :--- | :--- | :--- |"
    ])

    for e in missing_eans:
        lines.append(f"| `{e['sku']}` | {e['brand']} | {e['category']} | {e['name']} |")

    with open(REPORT_MD_PATH, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")

if __name__ == "__main__":
    build_pipeline()
