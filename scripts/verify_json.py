import json

with open('data/products.json', 'r', encoding='utf-8') as f:
    products = json.load(f)

print(f"Total products loaded: {len(products)}")

invalid_count = 0
for i, p in enumerate(products):
    for k, v in p.items():
        if v in [None, 'null', 'nan', 'NaN', 'undefined']:
            print(f"ERROR: Product {p.get('sku')} has invalid value for key {k}: {v}")
            invalid_count += 1
        if k == 'ean' and not isinstance(v, str):
            print(f"ERROR: Product {p.get('sku')} EAN is not string: {type(v)}")
            invalid_count += 1

print(f"Verification complete: {invalid_count} errors found.")

with open('data/categories.json', 'r', encoding='utf-8') as f:
    categories = json.load(f)
print(f"Total categories: {len(categories)}")
for c in categories:
    print(f" - {c['name']} ({c['slug']}): {c['count']} products")

with open('data/brands.json', 'r', encoding='utf-8') as f:
    brands = json.load(f)
print(f"Total brands: {len(brands)}")

print("\nSample product (W10002):")
print(json.dumps(products[0], indent=2))

no_model = next(p for p in products if 'model' not in p)
print(f"\nSample product with omitted model ({no_model['sku']}):")
print(json.dumps(no_model, indent=2))

print("\n--- Products ending with '...' in short_name ---")
for p in products:
    if p['short_name'].endswith('...'):
        print(f"{p['sku']} | {p['short_name']}  (FROM: {p['name']})")
