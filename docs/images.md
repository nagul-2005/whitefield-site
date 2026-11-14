# Product & Category Image Pipeline Documentation

## Image Architecture
Whitefield Trading Co. L.L.C. uses high-resolution WebP images optimized for fast loading and mobile data conservation:

1. **Category Photography (`assets/img/categories/`)**:
   - `audio.webp` (High-fidelity headphones photography)
   - `cameras-imaging.webp` (Cinema RED camera rigs on location)
   - `computing.webp` (MacBook on workspace with Starbucks coffee)
   - `gaming.webp` (PlayStation DualShock controller)
   - `mobile.webp` (Smartphone chassis close-up)
   - `mobile-accessories.webp` (Mobile accessories chassis close-up)
   - `home-personal-care.webp` (Smart lifestyle device)
   - `storage.webp` (Computing storage workspace)
   - `wearables.webp` (Smartwatch hardware)

2. **Hero Photography (`assets/img/hero/hero-cameras.webp`)**:
   - 900x600 cinema camera rigs composition positioned in the split hero section with Dubai regional hub floating badge.

3. **Product Images (`assets/img/products/`)**:
   - Each SKU has a corresponding `assets/img/products/<SKU>.webp`.
   - File size: Under 30 KB per asset.
   - Format: WebP, 600x600 px.
   - Fallback: Handled via `onerror="this.src='assets/img/products/placeholder.webp'"` in JavaScript.
