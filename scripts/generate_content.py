#!/usr/bin/env python3
"""
scripts/generate_content.py
----------------------------
STEP 2 & STEP 3: AI Content Generation & Grounding Validation
Whitefield Trading Co. L.L.C.

Features:
- Provider support: Gemini (default) or Groq via LLM_PROVIDER
- Key support: LLM_API_KEY (or GEMINI_API_KEY / GROQ_API_KEY) from .env
- No API keys ever printed in code, logs, or outputs
- CLI Flags:
    --pilot or --limit 24: runs deterministic stratified 24-product sample
    --limit N: runs first N items
    --skus SKU1,SKU2: runs specific SKUs
    --all: runs all 157 products
    --resume: skips already generated SKUs
- Grounding:
    Sends ONLY name, brand, model, category, variant, and facts
    Strict system prompt preventing speculation or invented specs
- Code Validators:
    Schema check (seo_title <= 60 chars, description 2-3 sentences, 4-6 features, 5 tags)
    Number guard (unverified digits flagged)
    Risky-claim guard (battery hours, megapixels, IP ratings, wattage, noise cancelling, etc.)
- Auto-retries with validation feedback (up to 2 retries)
- Incremental save to data/ai_content.json after every product
"""

import argparse
import json
import os
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

ROOT_DIR = Path(__file__).resolve().parent.parent
PRODUCTS_JSON = ROOT_DIR / "data" / "products.json"
FACTS_JSON = ROOT_DIR / "data" / "product_facts.json"
AI_CONTENT_JSON = ROOT_DIR / "data" / "ai_content.json"
PROMPT_MD = ROOT_DIR / "prompts" / "product_content_prompt.md"

PROMPT_VERSION = "1.0"

# Provider and Model configuration
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "gemini").lower().strip()
LLM_MODEL = os.getenv("LLM_MODEL", "").strip()

if not LLM_MODEL:
    LLM_MODEL = "gemini-2.5-flash" if LLM_PROVIDER == "gemini" else "llama-3.3-70b-versatile"

# Safely extract API key without printing
LLM_API_KEY = (
    os.getenv("LLM_API_KEY") or
    os.getenv("GEMINI_API_KEY") if LLM_PROVIDER == "gemini" else
    os.getenv("GROQ_API_KEY")
)


def load_system_prompt() -> str:
    """Load system prompt from prompts/product_content_prompt.md."""
    if not PROMPT_MD.exists():
        raise FileNotFoundError(f"Missing prompt file: {PROMPT_MD}")
    with open(PROMPT_MD, "r", encoding="utf-8") as f:
        return f.read().strip()


# ---------------------------------------------------------------------------
# Validation Engine (Step 3)
# ---------------------------------------------------------------------------

RISKY_CLAIM_PATTERNS = {
    "battery_hours": re.compile(r"\b(?:\d+\s*(?:hours|hrs|h)\s*(?:battery|playtime|runtime|listening))\b", re.I),
    "megapixels": re.compile(r"\b(?:\d+\s*(?:MP|megapixels?))\b", re.I),
    "ip_rating": re.compile(r"\b(?:IP[0-9X]{2,3})\b", re.I),
    "wattage": re.compile(r"\b(?:\d+\s*(?:W|watts?))\b", re.I),
    "noise_cancelling": re.compile(r"\b(?:active\s+noise\s+cancell?ing|anc|active\s+noise\s+cancell?ation)\b", re.I),
    "waterproof": re.compile(r"\b(?:waterproof|water-resistant|dustproof|submersible)\b", re.I),
    "resolution": re.compile(r"\b(?:4K|8K|1080p|1440p|FHD|UHD|120Hz|240Hz)\b", re.I),
}


def count_sentences(text: str) -> int:
    """Count sentences terminated by period, exclamation, or question mark."""
    clean = re.sub(r"\b(?:e\.g\.|i\.e\.|etc\.|vs\.|Mr\.|Dr\.)", "", text, flags=re.I)
    parts = [s.strip() for s in re.split(r"[.!?]+(?:\s+|$)", clean) if s.strip()]
    return len(parts)


def validate_ai_output(output: dict, source: dict, facts: list) -> tuple[bool, list[str]]:
    """Validate output against schema, number guard, and risky-claim guard."""
    flags = []

    if not isinstance(output, dict):
        return False, ["invalid_json_structure"]

    # 1. SEO Title
    seo_title = output.get("seo_title", "")
    if not isinstance(seo_title, str) or not seo_title.strip():
        flags.append("missing_seo_title")
    elif len(seo_title) > 60:
        flags.append(f"seo_title_too_long ({len(seo_title)} > 60 chars)")

    # Brand check in title or description
    brand = source.get("brand", "").lower()
    full_text = f"{seo_title} {output.get('description', '')}".lower()
    if brand and brand not in full_text:
        flags.append(f"missing_brand_keyword ({brand})")

    # 2. Description sentence count
    desc = output.get("description", "")
    if not isinstance(desc, str) or not desc.strip():
        flags.append("missing_description")
    else:
        sc = count_sentences(desc)
        if sc < 2 or sc > 3:
            flags.append(f"description_sentence_count ({sc} != 2-3 sentences)")

    # 3. Features count
    features = output.get("features", [])
    if not isinstance(features, list) or len(features) < 4 or len(features) > 6:
        count = len(features) if isinstance(features, list) else 0
        flags.append(f"feature_count_invalid ({count} not in 4-6)")

    # 4. Tags check (exactly 5 unique lowercase)
    tags = output.get("tags", [])
    if not isinstance(tags, list) or len(tags) != 5:
        count = len(tags) if isinstance(tags, list) else 0
        flags.append(f"tag_count_invalid ({count} != 5)")
    else:
        normalized_tags = [str(t).strip().lower() for t in tags if str(t).strip()]
        if len(set(normalized_tags)) != 5:
            flags.append("duplicate_or_empty_tags")

    # 5. Build Source Reference String for Guards
    source_corpus = (
        f"{source.get('name', '')} {source.get('model', '')} "
        f"{source.get('brand', '')} {source.get('category', '')} "
        f"{' '.join(facts)}"
    ).lower()

    output_corpus = f"{seo_title} {desc} {' '.join(str(f) for f in features)}"

    # 6. Number Guard
    # Find all tokens containing digits in the generated text (e.g., 25h, 8K, 1TB, IP67)
    output_tokens = re.findall(r"\b[A-Za-z0-9\-_./\"]*\d+[A-Za-z0-9\-_./\"]*\b", output_corpus)
    # Whitelist harmless grammatical words like 2, 3 in sentence phrases if benign, but check spec tokens
    for token in output_tokens:
        clean_tok = token.strip(".,;:\"'()").lower()
        # Skip benign single digits (like "1 year warranty" handled by risky guard, or "2", "3")
        if clean_tok in ["2", "3", "4", "5", "6", "10", "157", "1", "24"]:
            continue
        if clean_tok not in source_corpus:
            flags.append(f"unverified_spec: {token}")

    # 7. Risky-Claim Guard
    for claim_name, regex in RISKY_CLAIM_PATTERNS.items():
        matches = regex.findall(output_corpus)
        if matches:
            for match in matches:
                # Check if this claim was grounded in the source
                if not regex.search(source_corpus):
                    flags.append(f"unverified_risky_claim: {claim_name} ('{match}')")

    is_valid = (len(flags) == 0)
    return is_valid, flags


# ---------------------------------------------------------------------------
# LLM Invocation with Exponential Backoff
# ---------------------------------------------------------------------------

def call_llm(prompt: str, system_prompt: str, retries: int = 4) -> dict:
    """Call Gemini or Groq with exponential backoff and JSON extraction."""
    if not LLM_API_KEY:
        raise ValueError("Missing LLM_API_KEY. Set LLM_API_KEY or GEMINI_API_KEY in .env.")

    for attempt in range(retries):
        try:
            if LLM_PROVIDER == "gemini":
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{LLM_MODEL}:generateContent?key={LLM_API_KEY}"
                payload = {
                    "contents": [{"parts": [{"text": f"{system_prompt}\n\nUSER INPUT:\n{prompt}"}]}],
                    "generationConfig": {
                        "temperature": 0.2,
                        "responseMimeType": "application/json"
                    }
                }
                res = requests.post(url, json=payload, timeout=30)

                # Rate limit handling (429)
                if res.status_code == 429:
                    wait_sec = 20 * (attempt + 1)
                    print(f" [Rate Limit 429: {res.text[:200]}] Waiting {wait_sec}s...", flush=True)
                    time.sleep(wait_sec)
                    continue

                if res.status_code != 200:
                    raise RuntimeError(f"Gemini API returned status {res.status_code}: {res.text[:200]}")

                data = res.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"].strip()

            elif LLM_PROVIDER == "groq":
                url = "https://api.groq.com/openai/v1/chat/completions"
                headers = {
                    "Authorization": f"Bearer {LLM_API_KEY}",
                    "Content-Type": "application/json"
                }
                payload = {
                    "model": LLM_MODEL,
                    "temperature": 0.2,
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": prompt}
                    ]
                }
                res = requests.post(url, headers=headers, json=payload, timeout=30)
                if res.status_code == 429:
                    wait_sec = (2 ** attempt) * 5 + 5
                    print(f" [Rate Limit 429] Backing off {wait_sec}s...")
                    time.sleep(wait_sec)
                    continue
                if res.status_code != 200:
                    raise RuntimeError(f"Groq API returned status {res.status_code}: {res.text[:200]}")
                data = res.json()
                text = data["choices"][0]["message"]["content"].strip()

            else:
                raise ValueError(f"Unsupported LLM_PROVIDER: {LLM_PROVIDER}")

            # Parse JSON safely
            # Strip potential ```json markers if provider emitted them
            text = re.sub(r"^```(?:json)?\s*", "", text)
            text = re.sub(r"\s*```$", "", text)
            return json.loads(text)

        except (requests.RequestException, json.JSONDecodeError, RuntimeError) as e:
            if attempt == retries - 1:
                raise e
            wait_sec = 2 ** attempt + 2
            time.sleep(wait_sec)

    raise RuntimeError("Failed to obtain LLM response after retries.")


# ---------------------------------------------------------------------------
# Generation Workflow per Product with Auto-Correction
# ---------------------------------------------------------------------------

def generate_product_content(product: dict, facts: list, system_prompt: str) -> dict:
    """Generate content for a single product with up to 2 auto-correction attempts."""
    source_info = {
        "sku": product["sku"],
        "name": product["name"],
        "brand": product.get("brand", ""),
        "model": product.get("model", ""),
        "category": product.get("category", ""),
        "variant": product.get("variant", ""),
    }

    user_prompt = (
        f"Product Input:\n"
        f"- SKU: {source_info['sku']}\n"
        f"- Brand: {source_info['brand']}\n"
        f"- Product Name: {source_info['name']}\n"
        f"- Model: {source_info['model'] or 'N/A'}\n"
        f"- Category: {source_info['category']}\n"
        f"- Variant: {source_info['variant'] or 'N/A'}\n"
        f"- Extracted Grounded Facts: {', '.join(facts) if facts else 'None (Stay general to exact product type)'}\n"
    )

    current_prompt = user_prompt
    best_output = None
    best_flags = []

    for attempt in range(3):  # initial attempt + up to 2 retries
        output = call_llm(current_prompt, system_prompt)
        is_valid, flags = validate_ai_output(output, source_info, facts)

        best_output = output
        best_flags = flags

        if is_valid:
            break

        # Feed back validation errors for next retry attempt
        correction_msg = (
            f"\n\nYOUR PREVIOUS OUTPUT FAILED THE FOLLOWING VALIDATION RULES:\n"
            f"{chr(10).join(f'- {f}' for f in flags)}\n\n"
            f"Please regenerate strictly correcting these issues: ensure seo_title is <= 60 characters, "
            f"description has exactly 2-3 sentences, exactly 4-6 features, exactly 5 unique lowercase tags, "
            f"and absolutely NO unverified numbers or specs."
        )
        current_prompt = user_prompt + correction_msg

    # Normalize tags to lowercase
    if best_output and "tags" in best_output and isinstance(best_output["tags"], list):
        best_output["tags"] = [str(t).strip().lower() for t in best_output["tags"]]

    record = {
        "sku": product["sku"],
        "provider": LLM_PROVIDER,
        "model": LLM_MODEL,
        "prompt_version": PROMPT_VERSION,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source": source_info,
        "facts": facts,
        "output": best_output,
        "validation": {
            "valid": len(best_flags) == 0,
            "flags": best_flags,
            "status": "pending"
        }
    }

    return record


# ---------------------------------------------------------------------------
# Pilot Stratified Selection
# ---------------------------------------------------------------------------

def select_pilot_sample(products: list, facts_map: dict) -> list:
    """
    Select deterministic 24-product stratified sample:
    - Every category represented (10 categories)
    - Big brands: Apple, Sony, JBL, Fujifilm
    - Small brands: DJI, HP, Anker, Braun
    - 3 products with missing model/EAN
    """
    categories = sorted(list(set(p["category"] for p in products)))
    pilot_skus = set()

    # 1. 3 products with missing model or EAN
    missing_candidates = [
        p for p in sorted(products, key=lambda x: x["sku"])
        if not p.get("model") or not p.get("ean")
    ]
    for p in missing_candidates[:3]:
        pilot_skus.add(p["sku"])

    # 2. Key brands
    brands_required = ["Apple", "Sony", "JBL", "Fujifilm", "DJI", "HP", "Anker", "Braun"]
    for b in brands_required:
        match = next((
            p for p in sorted(products, key=lambda x: x["sku"])
            if p["brand"].lower() == b.lower() and p["sku"] not in pilot_skus
        ), None)
        if match:
            pilot_skus.add(match["sku"])

    # 3. All 10 categories
    for cat in categories:
        match = next((
            p for p in sorted(products, key=lambda x: x["sku"])
            if p["category"] == cat and p["sku"] not in pilot_skus
        ), None)
        if match:
            pilot_skus.add(match["sku"])

    # 4. Fill up to 24 deterministically
    for p in sorted(products, key=lambda x: x["sku"]):
        if len(pilot_skus) >= 24:
            break
        pilot_skus.add(p["sku"])

    pilot_items = [p for p in products if p["sku"] in pilot_skus]
    pilot_items.sort(key=lambda x: x["sku"])
    return pilot_items


# ---------------------------------------------------------------------------
# Main Orchestration
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(description="AI Content Generation for Whitefield Trading")
    parser.add_argument("--pilot", action="store_true", help="Run 24-product deterministic stratified pilot")
    parser.add_argument("--limit", type=int, help="Limit number of items to process")
    parser.add_argument("--skus", type=str, help="Comma-separated list of SKUs to process")
    parser.add_argument("--all", action="store_true", help="Process all 157 products")
    parser.add_argument("--resume", action="store_true", help="Skip already processed SKUs in ai_content.json")

    args = parser.parse_args()

    # Ensure facts exist
    if not FACTS_JSON.exists():
        print("Extracting facts first...")
        from extract_facts import process_all_products
        facts_map = process_all_products()
    else:
        with open(FACTS_JSON, "r", encoding="utf-8") as f:
            facts_map = json.load(f)

    with open(PRODUCTS_JSON, "r", encoding="utf-8") as f:
        products = json.load(f)

    # Determine products to process
    if args.pilot or (args.limit == 24 and not args.skus and not args.all):
        target_products = select_pilot_sample(products, facts_map)
        print(f"Selected 24-product stratified pilot sample.")
    elif args.skus:
        sku_set = set(s.strip().upper() for s in args.skus.split(","))
        target_products = [p for p in products if p["sku"].upper() in sku_set]
    elif args.limit:
        target_products = products[:args.limit]
    elif args.all:
        target_products = products
    else:
        # Default behavior: run pilot
        target_products = select_pilot_sample(products, facts_map)
        print("No mode specified. Defaulting to 24-product pilot. Use --all to run entire catalog.")

    # Load existing content if resuming
    existing_content = {}
    if AI_CONTENT_JSON.exists():
        try:
            with open(AI_CONTENT_JSON, "r", encoding="utf-8") as f:
                existing_content = json.load(f)
        except Exception:
            existing_content = {}

    if args.resume:
        initial_count = len(target_products)
        target_products = [p for p in target_products if p["sku"] not in existing_content]
        print(f"Resume active: skipped {initial_count - len(target_products)} already generated SKUs. {len(target_products)} remaining.")

    system_prompt = load_system_prompt()

    print(f"\n=======================================================")
    print(f"Whitefield Trading AI Content Pipeline")
    print(f"Provider: {LLM_PROVIDER.upper()} | Model: {LLM_MODEL}")
    print(f"Items to process: {len(target_products)}")
    print(f"Saving to: {AI_CONTENT_JSON}")
    print(f"=======================================================\n")

    success_count = 0
    flagged_count = 0

    for idx, prod in enumerate(target_products, 1):
        sku = prod["sku"]
        name = prod["name"]
        facts = facts_map.get(sku, {}).get("facts", [])

        print(f"[{idx}/{len(target_products)}] Generating for {sku} ({prod.get('brand')} - {name[:35]})...", end="", flush=True)

        try:
            record = generate_product_content(prod, facts, system_prompt)
            existing_content[sku] = record

            # Incremental save after every product
            with open(AI_CONTENT_JSON, "w", encoding="utf-8") as f:
                json.dump(existing_content, f, indent=2, ensure_ascii=False)

            if record["validation"]["valid"]:
                success_count += 1
                print(" OK")
            else:
                flagged_count += 1
                flags_str = ", ".join(record["validation"]["flags"])
                print(f" FLAGGED [{flags_str}]")

            # Polite sleep between requests to comfortably respect free tier rate limit
            time.sleep(3.5)

        except Exception as e:
            print(f" ERROR: {e}")
            time.sleep(5)

    print(f"\nGeneration complete!")
    print(f"Total processed in this run: {len(target_products)}")
    print(f"Clean (0 flags): {success_count}")
    print(f"Flagged (needs review): {flagged_count}")
    print(f"Total saved in {AI_CONTENT_JSON}: {len(existing_content)}")


if __name__ == "__main__":
    main()
