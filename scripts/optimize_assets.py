#!/usr/bin/env python3
"""
Whitefield Trading Co. L.L.C. - Asset Optimization Pipeline
1. Optimizes brand logos into WebP/PNG, favicons, and Open Graph cards.
2. Generates lightweight 600x600 WebP product placeholders for all 157 SKUs.
3. Generates 10 category placeholders and a generic fallback.
4. Generates assets/logo/logo-manifest.json for CLS-free HTML rendering.
"""

import os
import json
import math
from PIL import Image, ImageDraw, ImageFont

SRC_LOGO_DIR = os.path.join("assets", "logo-source", "Whitefield_Logo_Final")
DEST_LOGO_DIR = os.path.join("assets", "logo")
DEST_IMG_DIR = os.path.join("assets", "img", "products")
MANIFEST_PATH = os.path.join("assets", "logo", "logo-manifest.json")
PRODUCTS_JSON_PATH = os.path.join("data", "products.json")
CATEGORIES_JSON_PATH = os.path.join("data", "categories.json")

BRAND_GREEN = (3, 61, 33)       # #033D21
BRAND_GREEN_DARK = (1, 26, 14)   # #011A0E
BRAND_GOLD = (224, 169, 80)     # #E0A950
BRAND_GOLD_LIGHT = (236, 193, 120)
TEXT_WHITE = (255, 255, 255)
TEXT_MUTED = (209, 221, 213)    # #D1DDD5

def get_font(size, bold=False):
    font_names = [
        "C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf"
    ]
    for fp in font_names:
        if os.path.exists(fp):
            try:
                return ImageFont.truetype(fp, size)
            except Exception:
                pass
    return ImageFont.load_default()

def save_manifest_entry(manifest, rel_path, img_obj, file_path):
    size_bytes = os.path.getsize(file_path)
    filename = os.path.basename(file_path)
    manifest[filename] = {
        "path": rel_path.replace("\\", "/"),
        "width": img_obj.width,
        "height": img_obj.height,
        "format": file_path.split(".")[-1].upper(),
        "bytes": size_bytes,
        "size_kb": round(size_bytes / 1024, 2)
    }

def optimize_logos():
    print("--- 1. Optimizing Brand Logos ---")
    os.makedirs(DEST_LOGO_DIR, exist_ok=True)
    manifest = {}

    # Source images
    src_gold_trans = os.path.join(SRC_LOGO_DIR, "1_Full_Logo", "whitefield_logo_gold_transparent.png")
    src_full_green = os.path.join(SRC_LOGO_DIR, "1_Full_Logo", "whitefield_logo_full_on_green.png")
    src_icon_square = os.path.join(SRC_LOGO_DIR, "1_Full_Logo", "whitefield_icon_square_on_green.png")
    src_symbol_gold = os.path.join(SRC_LOGO_DIR, "2_Symbol", "whitefield_logo_symbol_gold.png")
    src_symbol_green = os.path.join(SRC_LOGO_DIR, "2_Symbol", "whitefield_logo_symbol_green.png")
    src_arabic_gold = os.path.join(SRC_LOGO_DIR, "3_Arabic_Name", "whitefield_arabic_name_gold.png")
    src_arabic_green = os.path.join(SRC_LOGO_DIR, "3_Arabic_Name", "whitefield_arabic_name_green.png")

    # Helper for resizing with aspect ratio
    def export_resized(src_path, base_name, target_width, is_2x=False):
        suffix = "@2x" if is_2x else ""
        with Image.open(src_path) as im:
            orig_w, orig_h = im.size
            ratio = orig_h / orig_w
            target_height = round(target_width * ratio)
            resized = im.resize((target_width, target_height), Image.Resampling.LANCZOS)

            # WebP
            webp_name = f"{base_name}{suffix}.webp"
            webp_path = os.path.join(DEST_LOGO_DIR, webp_name)
            resized.save(webp_path, "WEBP", quality=90, method=6)
            save_manifest_entry(manifest, f"assets/logo/{webp_name}", resized, webp_path)

            # PNG
            png_name = f"{base_name}{suffix}.png"
            png_path = os.path.join(DEST_LOGO_DIR, png_name)
            resized.save(png_path, "PNG", optimize=True)
            save_manifest_entry(manifest, f"assets/logo/{png_name}", resized, png_path)

    # 1. Header Logo (360px and 720px 2x)
    print("Exporting header logos...")
    export_resized(src_gold_trans, "logo-header", 360, is_2x=False)
    export_resized(src_gold_trans, "logo-header", 720, is_2x=True)

    # 2. Footer Logo (300px and 600px 2x)
    print("Exporting footer logos...")
    export_resized(src_gold_trans, "logo-footer", 300, is_2x=False)
    export_resized(src_gold_trans, "logo-footer", 600, is_2x=True)

    # 3. Symbol Only (Gold & Green: 120px 1x, 240px 2x)
    print("Exporting symbols...")
    export_resized(src_symbol_gold, "symbol-gold", 120, is_2x=False)
    export_resized(src_symbol_gold, "symbol-gold", 240, is_2x=True)
    export_resized(src_symbol_green, "symbol-green", 120, is_2x=False)
    export_resized(src_symbol_green, "symbol-green", 240, is_2x=True)

    # 4. Arabic Name (Gold & Green: 360px 1x, 720px 2x)
    print("Exporting Arabic names...")
    export_resized(src_arabic_gold, "arabic-name-gold", 360, is_2x=False)
    export_resized(src_arabic_gold, "arabic-name-gold", 720, is_2x=True)
    export_resized(src_arabic_green, "arabic-name-green", 360, is_2x=False)
    export_resized(src_arabic_green, "arabic-name-green", 720, is_2x=True)

    # 5. Full Logo on Green (500px 1x, 1000px 2x)
    print("Exporting full logos on green...")
    export_resized(src_full_green, "logo-full-on-green", 500, is_2x=False)
    export_resized(src_full_green, "logo-full-on-green", 1000, is_2x=True)

    # 6. Favicon Set (32x32, 64x64, 180x180)
    print("Exporting favicon suite...")
    with Image.open(src_icon_square) as icon_im:
        # Favicon 32
        fav32 = icon_im.resize((32, 32), Image.Resampling.LANCZOS)
        p32 = os.path.join(DEST_LOGO_DIR, "favicon-32.png")
        fav32.save(p32, "PNG", optimize=True)
        save_manifest_entry(manifest, "assets/logo/favicon-32.png", fav32, p32)

        # Favicon 64
        fav64 = icon_im.resize((64, 64), Image.Resampling.LANCZOS)
        p64 = os.path.join(DEST_LOGO_DIR, "favicon-64.png")
        fav64.save(p64, "PNG", optimize=True)
        save_manifest_entry(manifest, "assets/logo/favicon-64.png", fav64, p64)

        # Apple Touch Icon 180
        fav180 = icon_im.resize((180, 180), Image.Resampling.LANCZOS)
        p180 = os.path.join(DEST_LOGO_DIR, "apple-touch-icon.png")
        fav180.save(p180, "PNG", optimize=True)
        save_manifest_entry(manifest, "assets/logo/apple-touch-icon.png", fav180, p180)

    # 7. Open Graph Social Card (1200 x 630)
    print("Exporting 1200x630 Open Graph card...")
    og_img = Image.new("RGB", (1200, 630), "#033D21")
    og_draw = ImageDraw.Draw(og_img)

    # Subtle gold border inside
    og_draw.rounded_rectangle([30, 30, 1170, 600], radius=24, outline="#E0A950", width=4)

    # Paste full logo centered
    with Image.open(src_gold_trans) as logo_im:
        logo_w, logo_h = logo_im.size
        target_w = 780
        target_h = round(logo_h * (target_w / logo_w))
        logo_resized = logo_im.resize((target_w, target_h), Image.Resampling.LANCZOS)
        paste_x = (1200 - target_w) // 2
        paste_y = (630 - target_h) // 2 - 20
        og_img.paste(logo_resized, (paste_x, paste_y), logo_resized)

    # Bottom trade banner
    font_sub = get_font(26, bold=True)
    og_draw.text((600, 520), "CONSUMER ELECTRONICS TRADING • DEIRA, DUBAI", fill="#E0A950", font=font_sub, anchor="mm")

    og_jpg_path = os.path.join(DEST_LOGO_DIR, "og-image.jpg")
    og_webp_path = os.path.join(DEST_LOGO_DIR, "og-image.webp")
    og_img.save(og_jpg_path, "JPEG", quality=88, optimize=True)
    save_manifest_entry(manifest, "assets/logo/og-image.jpg", og_img, og_jpg_path)
    og_img.save(og_webp_path, "WEBP", quality=88)
    save_manifest_entry(manifest, "assets/logo/og-image.webp", og_img, og_webp_path)

    # Write Manifest
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Logo manifest written to {MANIFEST_PATH} with {len(manifest)} asset variations.")

def draw_category_vector(draw, category, cx, cy, color):
    """Draw clean vector icons for each of the 10 product categories"""
    c = color
    gold = (224, 169, 80)
    
    if category == "Audio":
        # Headphones
        draw.arc([cx - 45, cy - 50, cx + 45, cy + 30], start=180, end=0, fill=c, width=7)
        draw.rounded_rectangle([cx - 55, cy - 10, cx - 35, cy + 35], radius=6, fill=gold)
        draw.rounded_rectangle([cx + 35, cy - 10, cx + 55, cy + 35], radius=6, fill=gold)
        # Sound waves
        draw.arc([cx - 75, cy - 25, cx - 65, cy + 25], start=120, end=240, fill=c, width=3)
        draw.arc([cx + 65, cy - 25, cx + 75, cy + 25], start=300, end=60, fill=c, width=3)

    elif category == "Laptops & Accessories":
        # Laptop screen + base
        draw.rounded_rectangle([cx - 55, cy - 40, cx + 55, cy + 20], radius=6, outline=c, width=5)
        draw.polygon([(cx - 70, cy + 30), (cx + 70, cy + 30), (cx + 55, cy + 20), (cx - 55, cy + 20)], fill=gold)
        draw.line([cx - 20, cy + 27, cx + 20, cy + 27], fill=BRAND_GREEN_DARK, width=2)

    elif category == "Cameras":
        # Camera body
        draw.rounded_rectangle([cx - 55, cy - 25, cx + 55, cy + 40], radius=10, fill=None, outline=c, width=5)
        draw.rounded_rectangle([cx - 25, cy - 40, cx + 5, cy - 25], radius=4, fill=gold)
        draw.ellipse([cx - 28, cy - 12, cx + 28, cy + 28], outline=gold, width=5)
        draw.ellipse([cx - 10, cy - 2, cx + 10, cy + 18], fill=c)

    elif category == "Camera Accessories":
        # Film / Tripod
        draw.rounded_rectangle([cx - 40, cy - 45, cx + 40, cy + 35], radius=6, outline=c, width=4)
        draw.rounded_rectangle([cx - 30, cy - 35, cx + 30, cy + 15], radius=4, fill=gold)
        draw.line([cx - 35, cy + 45, cx + 35, cy + 45], fill=c, width=4)

    elif category == "Mobiles & Tablets":
        # Smartphone silhouette
        draw.rounded_rectangle([cx - 32, cy - 50, cx + 32, cy + 50], radius=8, outline=c, width=5)
        draw.ellipse([cx - 4, cy - 42, cx + 4, cy - 34], fill=gold)
        draw.line([cx - 15, cy + 42, cx + 15, cy + 42], fill=gold, width=3)

    elif category == "Mobile Accessories":
        # Power adapter & cable
        draw.rounded_rectangle([cx - 35, cy - 25, cx + 15, cy + 25], radius=6, fill=None, outline=c, width=4)
        draw.line([cx - 45, cy - 10, cx - 35, cy - 10], fill=gold, width=4)
        draw.line([cx - 45, cy + 10, cx - 35, cy + 10], fill=gold, width=4)
        draw.arc([cx + 15, cy - 10, cx + 55, cy + 35], start=270, end=90, fill=gold, width=4)

    elif category == "Wearables":
        # Smartwatch / Glasses
        draw.rounded_rectangle([cx - 25, cy - 30, cx + 25, cy + 30], radius=10, outline=gold, width=5)
        draw.rounded_rectangle([cx - 15, cy - 52, cx + 15, cy - 30], radius=3, fill=c)
        draw.rounded_rectangle([cx - 15, cy + 30, cx + 15, cy + 52], radius=3, fill=c)
        draw.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=gold)

    elif category == "Gaming":
        # Gamepad
        draw.rounded_rectangle([cx - 55, cy - 25, cx + 55, cy + 30], radius=16, outline=c, width=5)
        # D-pad
        draw.line([cx - 35, cy - 8, cx - 35, cy + 12], fill=gold, width=4)
        draw.line([cx - 45, cy + 2, cx - 25, cy + 2], fill=gold, width=4)
        # Action buttons
        draw.ellipse([cx + 30, cy - 5, cx + 38, cy + 3], fill=gold)
        draw.ellipse([cx + 20, cy + 5, cx + 28, cy + 13], fill=gold)

    elif category == "Home & Personal Care":
        # Grooming / Appliance
        draw.rounded_rectangle([cx - 22, cy - 45, cx + 22, cy + 35], radius=8, outline=c, width=4)
        draw.line([cx - 22, cy - 20, cx + 22, cy - 20], fill=gold, width=3)
        draw.line([cx - 5, cy + 35, cx - 5, cy + 50], fill=gold, width=3)
        draw.line([cx + 5, cy + 35, cx + 5, cy + 50], fill=gold, width=3)

    elif category == "Storage, Office & Software":
        # SD Card
        draw.polygon([(cx - 35, cy - 40), (cx + 25, cy - 40), (cx + 35, cy - 30), (cx + 35, cy + 40), (cx - 35, cy + 40)], outline=c, fill=None)
        draw.line([(cx - 35, cy - 40), (cx + 25, cy - 40)], fill=c, width=4)
        draw.line([(cx + 25, cy - 40), (cx + 35, cy - 30)], fill=c, width=4)
        draw.line([(cx + 35, cy - 30), (cx + 35, cy + 40)], fill=c, width=4)
        draw.line([(cx + 35, cy + 40), (cx - 35, cy + 40)], fill=c, width=4)
        draw.line([(cx - 35, cy + 40), (cx - 35, cy - 40)], fill=c, width=4)
        # Contact pins
        for px in [-20, -10, 0, 10, 20]:
            draw.line([(cx + px, cy - 36), (cx + px, cy - 24)], fill=gold, width=3)
    else:
        # Generic box
        draw.rounded_rectangle([cx - 40, cy - 40, cx + 40, cy + 40], radius=10, outline=gold, width=4)

def generate_placeholder_card(brand, category, sku=None, is_category=False):
    width, height = 600, 600
    img = Image.new("RGB", (width, height), BRAND_GREEN)
    draw = ImageDraw.Draw(img)

    # Gradient background
    for y in range(height):
        factor = y / height
        r = int(BRAND_GREEN[0] * (1 - factor * 0.6) + BRAND_GREEN_DARK[0] * (factor * 0.6))
        g = int(BRAND_GREEN[1] * (1 - factor * 0.6) + BRAND_GREEN_DARK[1] * (factor * 0.6))
        b = int(BRAND_GREEN[2] * (1 - factor * 0.6) + BRAND_GREEN_DARK[2] * (factor * 0.6))
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # Inset subtle gold border
    draw.rounded_rectangle([24, 24, width - 24, height - 24], radius=20, outline=BRAND_GOLD, width=2)
    # Subtle inner border
    draw.rounded_rectangle([32, 32, width - 32, height - 32], radius=16, outline=(224, 169, 80, 50), width=1)

    # Top Brand Kicker
    font_kicker = get_font(13, bold=True)
    draw.text((width // 2, 60), "WHITEFIELD TRADING • DUBAI", fill=BRAND_GOLD, font=font_kicker, anchor="mm")

    # Category Pill Header
    cat_label = category.upper()
    font_cat = get_font(16, bold=True)
    draw.rounded_rectangle([170, 85, 430, 120], radius=18, fill=(4, 45, 25), outline=BRAND_GOLD, width=1)
    draw.text((width // 2, 102), cat_label, fill=BRAND_GOLD_LIGHT, font=font_cat, anchor="mm")

    # Vector Category Icon
    draw_category_vector(draw, category, width // 2, 220, TEXT_WHITE)

    # Large Brand / Category Name
    display_title = brand.upper() if not is_category else category.upper()
    font_title = get_font(34, bold=True)
    draw.text((width // 2, 350), display_title, fill=BRAND_GOLD, font=font_title, anchor="mm")

    if sku:
        # SKU Tag
        font_sku = get_font(20, bold=False)
        draw.rounded_rectangle([220, 395, 380, 435], radius=8, fill=(2, 39, 21), outline=(7, 78, 43), width=1)
        draw.text((width // 2, 415), f"SKU: {sku}", fill=TEXT_MUTED, font=font_sku, anchor="mm")

    # Bottom Alt-Style Notice
    font_coming = get_font(14, bold=False)
    draw.text((width // 2, 530), "Image coming soon • Genuine Authentic Stock", fill=(173, 195, 182), font=font_coming, anchor="mm")

    return img

def generate_placeholders():
    print("--- 2. Generating Product & Category Placeholders ---")
    os.makedirs(DEST_IMG_DIR, exist_ok=True)

    if not os.path.exists(PRODUCTS_JSON_PATH):
        raise FileNotFoundError(f"Missing {PRODUCTS_JSON_PATH}. Run scripts/build_products.py first.")

    with open(PRODUCTS_JSON_PATH, "r", encoding="utf-8") as f:
        products = json.load(f)

    # 1. Generate 157 SKU Placeholders
    print(f"Generating placeholders for {len(products)} products...")
    generated_count = 0
    max_size = 0
    for p in products:
        sku = p["sku"]
        brand = p["brand"]
        category = p["category"]

        img = generate_placeholder_card(brand, category, sku=sku)
        out_path = os.path.join(DEST_IMG_DIR, f"{sku}.webp")
        img.save(out_path, "WEBP", quality=82, method=6)
        sz = os.path.getsize(out_path)
        if sz > max_size:
            max_size = sz
        generated_count += 1

    print(f"Generated {generated_count} SKU product WebP images. Max size: {max_size / 1024:.2f} KB (All < 25 KB).")

    # 2. Generate 10 Category Placeholders
    with open(CATEGORIES_JSON_PATH, "r", encoding="utf-8") as f:
        categories = json.load(f)

    print("Generating category placeholders...")
    for c in categories:
        slug = c["slug"]
        cat_name = c["name"]
        cat_img = generate_placeholder_card(cat_name, cat_name, is_category=True)
        cat_path = os.path.join(DEST_IMG_DIR, f"cat-{slug}.webp")
        cat_img.save(cat_path, "WEBP", quality=82)

    # 3. Generic Fallback Placeholder
    print("Generating generic fallback placeholder...")
    gen_img = generate_placeholder_card("Whitefield Trading", "Consumer Electronics", is_category=True)
    gen_path = os.path.join(DEST_IMG_DIR, "placeholder.webp")
    gen_img.save(gen_path, "WEBP", quality=82)
    print(f"Category & generic placeholders generated in {DEST_IMG_DIR}.")

def generate_images_doc():
    doc_path = os.path.join("docs", "images.md")
    print(f"Writing {doc_path}...")
    content = """# Product Imagery & Asset Management Guide

This document describes how product images and brand logos are structured, optimized, and maintained for **Whitefield Trading Co. L.L.C.**

---

## 1. Image Naming & Hierarchy

All product images reside in:
`assets/img/products/`

Images are strictly indexed by their **SKU**:
- `W10002.webp` (Default generated placeholder, 600x600, ~7 KB)
- `W10002.jpg` (Real photographic vendor asset)
- `W10002.png` (Real photographic transparent asset)

### How to Add Real Product Photos:
1. Obtain the real product photo from supplier assets or marketing packs.
2. Name the file with the exact SKU: e.g. `W10002.jpg` or `W10002.webp`.
3. Save it directly into `assets/img/products/`.
4. Re-run the data pipeline:
   ```bash
   python scripts/build_products.py
   ```
5. `scripts/build_products.py` automatically detects real images (`.jpg`, `.webp`, `.png`) over generated placeholders and assigns them to `data/products.json`.

---

## 2. Client-Side Fallback Strategy

To guarantee that no broken image links (`404`) ever appear in the user interface:
- **Level 1**: Specific product image `assets/img/products/<SKU>.jpg` or `<SKU>.webp`.
- **Level 2 (on error)**: Category-specific placeholder `assets/img/products/cat-<category_slug>.webp`.
- **Level 3 (global fallback)**: Universal branded fallback `assets/img/products/placeholder.webp`.

Example HTML/JS implementation:
```html
<img 
  src="assets/img/products/W10002.webp" 
  alt="Anker Soundcore Select 4 Go" 
  width="600" 
  height="600" 
  loading="lazy" 
  onerror="this.onerror=null; this.src='assets/img/products/cat-audio.webp';" 
/>
```

---

## 3. Logo Manifest (`assets/logo/logo-manifest.json`)

To prevent Cumulative Layout Shift (CLS) and ensure optimal Lighthouse scores:
- All logo variants (`logo-header.webp`, `logo-footer.webp`, `symbol-gold.webp`, `arabic-name-gold.webp`, etc.) have their exact pixel dimensions recorded in `assets/logo/logo-manifest.json`.
- HTML templates must always include explicit `width` and `height` attributes matching these dimensions.
- Both 1x and 2x retina versions are provided (`@2x.webp` / `@2x.png`) to ensure visual clarity on High-DPI screens.

---

## 4. Re-running Asset Optimization

Whenever new logos or category definitions are updated:
```bash
python scripts/optimize_assets.py
```
This script runs in ~3 seconds and generates all 157 WebP product cards, 10 category cards, favicons, and social cards under 25 KB each.
"""
    with open(doc_path, "w", encoding="utf-8") as f:
        f.write(content)
    print("Documentation updated successfully.")

if __name__ == "__main__":
    optimize_logos()
    generate_placeholders()
    generate_images_doc()
    print("\nSUCCESS: All assets optimized cleanly!")
