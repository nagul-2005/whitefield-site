# Category Mapping & Rationalization Strategy

This document details the consolidation of 20 raw inventory categories into **exactly 10 customer-centric, trade-aligned categories** for Whitefield Trading Co. L.L.C., as well as the specific override rules defined in `data/category_overrides.json`.

---

## 1. Objectives

- **Wholesale & Retail Clarity**: The raw dataset contained granular, overlapping categories (such as `Audio Devices`, `Headphones`, and `Speaker`, or `Laptops`, `Laptops Accessories`, and `Keyboard`). Merging them creates an intuitive browsing hierarchy.
- **RTL & Localization Friendly**: 10 distinct, clearly defined categories make navigation bars and filter dropdowns concise on both mobile (375px) and desktop (1440px).
- **Consistency**: Eliminates one-off legacy buckets (e.g. `Capsule`, `Software`, `Electronics`).

---

## 2. Category Consolidation Matrix (20 Raw → 10 Unified)

| Target Category (10) | Slug | Raw Categories Merged | Typical Brands / Products |
| :--- | :--- | :--- | :--- |
| **Audio** | `audio` | `Audio Devices`, `Headphones`, `Speaker` | JBL (Flip, Charge, Tune), Sony (ULT, 1000X), Anker (Soundcore), DJI Mic |
| **Laptops & Accessories** | `laptops-accessories` | `Laptops`, `Laptops Accessories`, `Keyboard` | Apple (MacBook Air/Neo), HP (OMEN, OmniBook, Backpacks), Keyboards |
| **Cameras** | `cameras` | `Cameras` | Fujifilm (X100VI, X-T50, Instax), Sony (Alpha ZV-E10K), Canon, Nikon, DJI (Osmo Pocket 3) |
| **Camera Accessories** | `camera-accessories` | `Camera Accessories` | Instax Instant Film packs, Benro bags, Hama tripods, Sony grips/mics |
| **Mobiles & Tablets** | `mobiles-tablets` | `Mobiles`, `Tablets` | Apple (iPhone 17e, iPad Pro M4), HMD (Barbie phone), Apple TV Remote |
| **Mobile Accessories** | `mobile-accessories` | `Mobile Accessories` | Apple (Power Adapters, MagSafe Cases, USB-C/Lightning cables), Anker, ESR |
| **Wearables** | `wearables` | `Wearables` | Silhouettes New York Sky Designer Sunglasses |
| **Gaming** | `gaming` | `Gaming` | Sony (PS5 consoles, DualSense controllers, PlayStation Portal), Atari, Xbox |
| **Home & Personal Care** | `home-personal-care` | `Small Appliances`, `Personal Care`, `Capsule` | Braun (Epilators, Trimmers), Remington, Kärcher (Steam cleaners), Black+Decker, Nespresso |
| **Storage, Office & Software** | `storage-office-software` | `Storage`, `Office Electronics`, `Software`, `Electronics` | SanDisk & Lexar SD/microSD cards, HP ink cartridges, Microsoft Windows 10 |

---

## 3. SKU-Level Category Overrides (`data/category_overrides.json`)

To fix items that were misfiled in the raw data feed, explicit overrides take precedence over the generic category mapping:

1. **`W10236` — JBL Tune 530BT Wireless Over-Ear Headphones (Blue)**
   - *Raw*: `Wearables` → *Corrected*: **`Audio`**
   - *Rationale*: Headphone product miscategorized as wearable.
2. **`W10257` — Motorola Buds Bass Posy Green**
   - *Raw*: `Mobiles` → *Corrected*: **`Audio`**
   - *Rationale*: Earbuds filed under parent phone handset category.
3. **`W10387` & `W10388` — Sony 1000X THE COLLEXION Wireless Noise Cancelling Headphones**
   - *Raw*: `Headphones` → *Corrected*: **`Audio`**
   - *Rationale*: Standardized into the consolidated Audio department.
4. **`W10205` & `W10206` — Insta360 Luna Ultra 8K Dual-Lens Leica Gimbal Camera Bundles**
   - *Raw*: `Wearables` → *Corrected*: **`Cameras`**
   - *Rationale*: High-end 8K dual Leica gimbal camera bundles misfiled under wearables.
5. **`W10066` — Apple Magic Keyboard White**
   - *Raw*: `Mobile Accessories` → *Corrected*: **`Laptops & Accessories`**
   - *Rationale*: Desktop and MacBook typing peripheral rather than phone accessory.
6. **`W10068` — Apple TV Remote 2nd Gen**
   - *Raw*: `Electronics` → *Corrected*: **`Mobiles & Tablets`**
   - *Rationale*: Smart Apple ecosystem remote, unified under Mobiles & Tablets for seamless discovery.
