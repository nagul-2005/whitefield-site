import json
import re
import os

def extract_facts_from_product(p):
    name = p['name']
    brand = p['brand']
    cat = p['category']
    model = p.get('model', '')
    variant = p.get('variant', '')
    
    text = f"{name} {model} {variant}"
    
    facts = {
        "sku": p['sku'],
        "brand": brand,
        "category": cat,
        "raw_name": name,
        "tokens": set()
    }
    
    # 1. Storage & RAM
    storage_matches = re.findall(r'\b(\d+\s*(?:tb|gb|mb))\b', text, re.IGNORECASE)
    for m in storage_matches:
        facts['tokens'].add(m.lower().replace(' ', ''))
        
    # 2. Display sizes
    display_matches = re.findall(r'\b(\d+(?:\.\d+)?\s*(?:in|inch|\"|\'|-inch))\b', text, re.IGNORECASE)
    for m in display_matches:
        facts['tokens'].add(m.lower().replace(' ', ''))
        
    # 3. Processors & Chips
    chips = ['m4', 'm3', 'm2', 'm1', 'i7', 'i5', 'i9', 'core ultra', 'ryzen', 'snapdragon']
    for c in chips:
        if re.search(r'\b' + re.escape(c) + r'\b', text, re.IGNORECASE):
            facts['tokens'].add(c)
            
    # 4. Color / finish
    colors = ['space black', 'space grey', 'silver', 'midnight', 'starlight', 'blue', 'black', 'white', 'red', 'purple', 'titanium', 'desert titanium', 'gold', 'lavender']
    for c in colors:
        if re.search(r'\b' + re.escape(c) + r'\b', text, re.IGNORECASE):
            facts['tokens'].add(c)

    # 5. Core features present in title
    keywords = ['portable', 'wireless', 'bluetooth', 'waterproof', 'drop-proof', 'wi-fi', 'wifi', 'anc', 'noise cancelling', 'smartwatch', 'controller', 'headphone', 'speaker', 'bundle']
    for k in keywords:
        if re.search(r'\b' + re.escape(k) + r'\b', text, re.IGNORECASE):
            facts['tokens'].add(k)

    facts['tokens'] = sorted(list(facts['tokens']))
    return facts

def main():
    with open('data/products.json', 'r', encoding='utf-8') as f:
        products = json.load(f)

    facts_map = {}
    for p in products:
        facts_map[p['sku']] = extract_facts_from_product(p)

    os.makedirs('data', exist_ok=True)
    with open('data/product_facts.json', 'w', encoding='utf-8') as f:
        json.dump(facts_map, f, indent=2, ensure_ascii=False)

    print(f"Extracted facts for {len(facts_map)} products into data/product_facts.json")

if __name__ == '__main__':
    main()
