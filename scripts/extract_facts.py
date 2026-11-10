#!/usr/bin/env python3
"""
scripts/extract_facts.py
-------------------------
STEP 1: FACTS FIRST
Extracts strictly verified, grounded facts from product names and models:
- chip
- RAM
- storage
- screen size
- colour
- keyboard layout (Arabic/English)
- pack size
- generation
- platform (PS5, Xbox, Switch, etc.)
- bundle contents

Saves results to data/product_facts.json and returns a facts dictionary keyed by SKU.
"""

import json
import re
from pathlib import Path

# Paths
ROOT_DIR = Path(__file__).resolve().parent.parent
PRODUCTS_JSON = ROOT_DIR / "data" / "products.json"
FACTS_JSON = ROOT_DIR / "data" / "product_facts.json"

# Regex definitions
CHIP_PATTERNS = [
    r"\b(M[1-5](?:\s+(?:Pro|Max|Ultra))?)\b",
    r"\b(Core\s+i[3579](?:-[0-9]{4,5}[A-Z]*)?)\b",
    r"\b(Core\s+Ultra\s+[579](?:\s+[0-9]+[A-Z]*)?)\b",
    r"\b(Ryzen\s+[3579](?:\s+[0-9]+[A-Z]*)?)\b",
    r"\b(Snapdragon\s+[0-9]+(?:\s+Gen\s+[0-9]+)?)\b",
    r"\b(Tensor\s+G[0-9]+)\b",
    r"\b(A1[4-9](?:\s+Pro)?)\b",
    r"\b(H[12]|W1)\s+chip\b",
]

COLOUR_NAMES = [
    "Space Grey", "Space Gray", "Space Black", "Midnight", "Starlight",
    "Silver", "Gold", "Rose Gold", "Black", "White", "Natural Titanium",
    "Desert Titanium", "Black Titanium", "White Titanium", "Blue Titanium",
    "Graphite", "Deep Purple", "Sierra Blue", "Alpine Green", "Sky Blue",
    "Red", "Yellow", "Green", "Pink", "Purple", "Teal", "Ultramarine",
    "Charcoal", "Navy", "Olive", "Orange", "Beige", "Grey", "Gray", "Blue"
]

KEYBOARD_PATTERNS = [
    r"\b(Arabic\s*/\s*English|English\s*/\s*Arabic|Arabic\s*&\s*English|English\s*&\s*Arabic|En\s*/\s*Ar|Ar\s*/\s*En)\b",
    r"\b(Arabic\s+Keyboard|English\s+Keyboard)\b",
    r"\b(Arabic|English)\s+Layout\b",
]

PLATFORM_PATTERNS = [
    r"\b(PS5|PlayStation\s*5)\b",
    r"\b(PS4|PlayStation\s*4)\b",
    r"\b(Xbox\s+Series\s+[XS]|Xbox\s+One|Xbox)\b",
    r"\b(Nintendo\s+Switch|Switch\s+OLED|Switch\s+Lite|Switch)\b",
    r"\b(PC|Windows|macOS|iOS|Android)\b",
]

PACK_PATTERNS = [
    r"\b(\d+)\s*[-]?\s*pack\b",
    r"\bpack\s+of\s+(\d+)\b",
    r"\b(\d+)\s*(?:pcs|pieces|units)\b",
    r"\b(\d+)[Xx]\b",
]

SCREEN_PATTERNS = [
    r"\b(\d{1,2}(?:\.\d{1,2})?)\s*(?:-inch|\"|inch|in\b)",
]

GEN_PATTERNS = [
    r"\b(\d+)(?:st|nd|rd|th)?\s*gen(?:eration)?\b",
    r"\bgen\s*(\d+)\b",
    r"\bseries\s*(\d+)\b",
]

BUNDLE_PATTERNS = [
    r"\b(Fly\s+More\s+Combo)\b",
    r"\b(Creator\s+Combo)\b",
    r"\bwith\s+([^,;]+)",
    r"\bkit\s+([^,;]+)",
]


def extract_facts_from_text(name: str, model: str = "", category: str = "") -> dict:
    """Extract strictly verified facts from product text without guessing."""
    combined = f"{name} {model}".strip()
    facts = {}
    facts_list = []

    # 1. Chip
    for pat in CHIP_PATTERNS:
        m = re.search(pat, combined, re.IGNORECASE)
        if m:
            chip_val = m.group(1).strip()
            facts["chip"] = chip_val
            facts_list.append(f"Chip: {chip_val}")
            break

    # 2. RAM and Storage detection
    # Common formats: "16GB/512GB", "16GB RAM", "512GB SSD", "8GB Unified Memory"
    ram_m = re.search(r"\b(\d+)\s*(?:GB|gb)\s*(?:RAM|ram|Unified(?:\s+Memory)?)\b", combined)
    if ram_m:
        ram_val = f"{ram_m.group(1)}GB"
        facts["ram"] = ram_val
        facts_list.append(f"RAM: {ram_val}")
    else:
        # Check dual spec pattern e.g. "8GB/256GB" or "16GB/1TB"
        dual_m = re.search(r"\b(\d+)\s*(?:GB|gb)\s*/\s*(\d+)\s*(GB|gb|TB|tb)\b", combined)
        if dual_m:
            ram_val = f"{dual_m.group(1)}GB"
            stor_val = f"{dual_m.group(2)}{dual_m.group(3).upper()}"
            facts["ram"] = ram_val
            facts["storage"] = stor_val
            facts_list.append(f"RAM: {ram_val}")
            facts_list.append(f"Storage: {stor_val}")

    # Storage (if not already found in dual spec)
    if "storage" not in facts:
        stor_m = re.search(r"\b(\d+)\s*(?:GB|gb|TB|tb)\s*(?:SSD|Storage|ROM|NVMe|Flash|Storage)?\b", combined)
        # Verify it's not the RAM we already matched
        if stor_m:
            num = stor_m.group(1)
            unit = "TB" if "tb" in stor_m.group(0).lower() else "GB"
            val = f"{num}{unit}"
            # Don't duplicate if matched RAM
            if val != facts.get("ram"):
                # If high capacity (>= 64GB or TB), usually storage
                if unit == "TB" or int(num) >= 64 or "ssd" in combined.lower() or "storage" in combined.lower():
                    facts["storage"] = val
                    facts_list.append(f"Storage: {val}")

    # 3. Screen size
    for pat in SCREEN_PATTERNS:
        m = re.search(pat, combined, re.IGNORECASE)
        if m:
            size_val = f"{m.group(1)}-inch"
            facts["screen_size"] = size_val
            facts_list.append(f"Screen Size: {size_val}")
            break

    # 4. Colour
    for c in COLOUR_NAMES:
        # Match whole word
        pattern = r"\b" + re.escape(c) + r"\b"
        if re.search(pattern, combined, re.IGNORECASE):
            facts["colour"] = c
            facts_list.append(f"Colour: {c}")
            break

    # 5. Keyboard Layout
    for pat in KEYBOARD_PATTERNS:
        m = re.search(pat, combined, re.IGNORECASE)
        if m:
            kb_val = m.group(1).strip()
            # Normalize Arabic/English
            if any(k in kb_val.lower() for k in ["arabic", "ar"]) and any(k in kb_val.lower() for k in ["english", "en"]):
                kb_val = "Arabic/English"
            facts["keyboard_layout"] = kb_val
            facts_list.append(f"Keyboard Layout: {kb_val}")
            break

    # 6. Pack size
    for pat in PACK_PATTERNS:
        m = re.search(pat, combined, re.IGNORECASE)
        if m:
            pack_val = f"{m.group(1)}-pack"
            facts["pack_size"] = pack_val
            facts_list.append(f"Pack Size: {pack_val}")
            break

    # 7. Generation
    for pat in GEN_PATTERNS:
        m = re.search(pat, combined, re.IGNORECASE)
        if m:
            gen_val = m.group(1) or m.group(0)
            gen_clean = f"Gen {gen_val}" if gen_val.isdigit() else gen_val
            facts["generation"] = gen_clean
            facts_list.append(f"Generation: {gen_clean}")
            break

    # 8. Platform
    for pat in PLATFORM_PATTERNS:
        m = re.search(pat, combined, re.IGNORECASE)
        if m:
            plat_val = m.group(1).strip()
            if plat_val.upper() in ["PS5", "PLAYSTATION 5"]:
                plat_val = "PS5"
            elif plat_val.upper() in ["PS4", "PLAYSTATION 4"]:
                plat_val = "PS4"
            facts["platform"] = plat_val
            facts_list.append(f"Platform: {plat_val}")
            break

    # 9. Bundle contents
    for pat in BUNDLE_PATTERNS:
        m = re.search(pat, combined, re.IGNORECASE)
        if m:
            bundle_val = m.group(1).strip()
            facts["bundle_contents"] = bundle_val
            facts_list.append(f"Bundle: {bundle_val}")
            break

    return {
        "structured": facts,
        "facts_list": facts_list
    }


def process_all_products():
    """Load products.json, extract facts for each SKU, and save to product_facts.json."""
    if not PRODUCTS_JSON.exists():
        raise FileNotFoundError(f"Missing {PRODUCTS_JSON}")

    with open(PRODUCTS_JSON, "r", encoding="utf-8") as f:
        products = json.load(f)

    all_facts = {}
    fact_counts = {
        "total": len(products),
        "with_facts": 0,
        "chip": 0,
        "ram": 0,
        "storage": 0,
        "screen_size": 0,
        "colour": 0,
        "keyboard_layout": 0,
        "pack_size": 0,
        "generation": 0,
        "platform": 0,
        "bundle_contents": 0,
    }

    for p in products:
        sku = p["sku"]
        name = p.get("name", "")
        model = p.get("model", "")
        category = p.get("category", "")

        extracted = extract_facts_from_text(name, model, category)
        all_facts[sku] = {
            "sku": sku,
            "name": name,
            "brand": p.get("brand", ""),
            "model": model,
            "category": category,
            "structured": extracted["structured"],
            "facts": extracted["facts_list"],
        }

        if extracted["facts_list"]:
            fact_counts["with_facts"] += 1

        for k in extracted["structured"]:
            if k in fact_counts:
                fact_counts[k] += 1

    FACTS_JSON.parent.mkdir(parents=True, exist_ok=True)
    with open(FACTS_JSON, "w", encoding="utf-8") as f:
        json.dump(all_facts, f, indent=2, ensure_ascii=False)

    print(f"Extracted facts for {len(all_facts)} products.")
    print(f"Products with at least one extracted fact: {fact_counts['with_facts']} / {len(products)}")
    print("Breakdown:")
    for k, v in fact_counts.items():
        if k not in ["total", "with_facts"]:
            print(f"  - {k}: {v}")

    return all_facts


if __name__ == "__main__":
    process_all_products()
