# Whitefield Trading Co. L.L.C. - Product Data Audit Report

> Generated automatically by `scripts/build_products.py`.

## 1. Executive Summary

- **Total Products Processed**: 157
- **Unique SKUs**: 157 (100% Unique, no duplicates)
- **Unified Categories**: 10 (Merged from 20 raw categories)
- **Active Brands**: 32
- **Featured Showcase Items**: 12 products across top brands
- **Missing Models**: 19 items (safely omitted from JSON output)
- **Missing EANs**: 26 items (safely omitted from JSON output)
- **Client Data Warnings**: 6 suspicious brand assignments flagged

---

## 2. Category Distribution (Unified into 10)

| Category | Slug | Product Count | Description |
| :--- | :--- | :---: | :--- |
| **Audio** | `audio` | 41 | High-fidelity portable speakers, wireless noise-cancelling headphones, and sound equipment. |
| **Laptops & Accessories** | `laptops-accessories` | 26 | Premium ultrabooks, AI-powered laptops, keyboards, and protective tech bags. |
| **Cameras** | `cameras` | 22 | Mirrorless cameras, 4K gimbal creators, instant cameras, and security optics. |
| **Camera Accessories** | `camera-accessories` | 12 | Genuine instant film packs, stable tripods, camera bags, and maintenance gear. |
| **Mobiles & Tablets** | `mobiles-tablets` | 8 | Flagship smartphones, pro tablets, feature phones, and smart remotes. |
| **Mobile Accessories** | `mobile-accessories` | 11 | MagSafe cases, fast charging adapters, and durable braided cables. |
| **Wearables** | `wearables` | 2 | Lifestyle designer eyewear and wearable smart accessories. |
| **Gaming** | `gaming` | 17 | Next-gen PlayStation consoles, DualSense wireless controllers, and title editions. |
| **Home & Personal Care** | `home-personal-care` | 10 | Smart body scales, wet & dry epilators, beard trimmers, and coffee capsules. |
| **Storage, Office & Software** | `storage-office-software` | 8 | Professional high-speed SDXC cards, original ink cartridges, and operating software. |

---

## 3. Brand Distribution

| Brand | Slug | Product Count | % of Catalog |
| :--- | :--- | :---: | :---: |
| Apple | `apple` | 38 | 24.2% |
| Sony | `sony` | 28 | 17.8% |
| JBL | `jbl` | 27 | 17.2% |
| Fujifilm | `fujifilm` | 20 | 12.7% |
| HP | `hp` | 5 | 3.2% |
| Anker | `anker` | 4 | 2.5% |
| Black&Decker | `blackdecker` | 2 | 1.3% |
| Braun | `braun` | 2 | 1.3% |
| DJI | `dji` | 2 | 1.3% |
| Insta360 | `insta360` | 2 | 1.3% |
| Karcher | `karcher` | 2 | 1.3% |
| Lexar | `lexar` | 2 | 1.3% |
| SanDisk | `sandisk` | 2 | 1.3% |
| Silhouettes | `silhouettes` | 2 | 1.3% |
| Xbox | `xbox` | 2 | 1.3% |
| Atari | `atari` | 1 | 0.6% |
| Benro | `benro` | 1 | 0.6% |
| Bissel | `bissel` | 1 | 0.6% |
| Canon | `canon` | 1 | 0.6% |
| D-Link | `d-link` | 1 | 0.6% |
| ESR | `esr` | 1 | 0.6% |
| Eufy | `eufy` | 1 | 0.6% |
| HMD | `hmd` | 1 | 0.6% |
| Hahnel | `hahnel` | 1 | 0.6% |
| Hama | `hama` | 1 | 0.6% |
| Microsoft | `microsoft` | 1 | 0.6% |
| Motorola | `motorola` | 1 | 0.6% |
| Nespresso | `nespresso` | 1 | 0.6% |
| Nikon | `nikon` | 1 | 0.6% |
| Remington | `remington` | 1 | 0.6% |
| Samsung | `samsung` | 1 | 0.6% |
| Yashica | `yashica` | 1 | 0.6% |

---

## 4. Category Overrides Applied (`data/category_overrides.json`)

Explicit SKU overrides applied to correct misfiled items in the raw supplier feed:

| SKU | Product Name | Brand | Raw Category | Target Category |
| :--- | :--- | :--- | :--- | :--- |
| `W10068` | Apple TV Remote 2nd Gen Bluetooth 5.0, Touch-Enabled Clickpad, Silver | Apple | Electronics | **Mobiles & Tablets** |
| `W10387` | Sony 1000X THE COLLEXION Wireless Noise Cancelling Headphones - Black | Sony | Headphones | **Audio** |
| `W10388` | Sony 1000X THE COLLEXION Wireless Noise Cancelling Headphones - Platinum | Sony | Headphones | **Audio** |
| `W10066` | Apple Magic Keyboard White | Apple | Mobile Accessories | **Laptops & Accessories** |
| `W10257` | Motorola Buds Bass Posy Green | Motorola | Mobiles | **Audio** |
| `W10205` | Insta360 Luna Ultra 8K Dual-Lens Gimbal Camera Creator Bundle (Cosmic Black) | Insta360 | Wearables | **Cameras** |
| `W10206` | Insta360 Luna Ultra Standard Bundle – 8K Dual Leica Gimbal Camera, 1" Sensor, Detachable 2" OLED Touchscreen, Cosmic Black | Insta360 | Wearables | **Cameras** |
| `W10236` | JBL Tune 530BT Wireless Over-Ear Headphones - Blue | JBL | Wearables | **Audio** |

---

## 5. Client Data Warnings: Suspicious Brand Assignments

> [!WARNING]
> Per core data integrity rules, brands were **not silently modified**. The following items have suspicious brand assignments in the supplier CSV and should be verified with the client:

| SKU | Assigned Brand | Flagged Issue / Recommended Client Action |
| :--- | :--- | :--- |
| `W10152` | **Sony** | Epic Games 'Fortnite' digital key voucher listed under Sony brand |
| `W10153` | **Sony** | Epic Games 'Fortnite' digital key voucher listed under Sony brand |
| `W10154` | **Sony** | Epic Games 'Fortnite' digital key voucher listed under Sony brand |
| `W10155` | **Sony** | Epic Games 'Fortnite' digital key voucher listed under Sony brand |
| `W10184` | **Sony** | Generic Gaming CD Gift Box peripheral listed under Sony brand |
| `W10246` | **Sony** | Nintendo Switch physical game title listed under Sony brand |

---

## 6. Data Cleaning & Normalization Log

| SKU | Field | Before | After | Reason |
| :--- | :--- | :--- | :--- | :--- |
| `W10105` | `name` | `Dji Mic Mini (2 Tx + 1 Rx + Charging Case)` | `DJI Mic Mini (2 Tx + 1 Rx + Charging Case)` | Standardized DJI acronym casing |
| `W10189` | `brand` | `Hahmel` | `Hahnel` | Corrected vendor typo 'Hahmel' to official brand name 'Hahnel' |
| `W10189` | `model` | `accssories` | `(omitted)` | Sanitized invalid placeholder model value 'accssories' |
| `W10390` | `name` | `Sony Alpha Zv-E10k Mirrorless Camera` | `Sony Alpha ZV-E10K Mirrorless Camera` | Standardized Sony camera model casing |
| `W10152` | `model` | `Fortnite` | `(omitted)` | Sanitized invalid placeholder model value 'Fortnite' |
| `W10153` | `model` | `Fortnite` | `(omitted)` | Sanitized invalid placeholder model value 'Fortnite' |
| `W10154` | `model` | `Fortnite` | `(omitted)` | Sanitized invalid placeholder model value 'Fortnite' |
| `W10155` | `model` | `Fortnite` | `(omitted)` | Sanitized invalid placeholder model value 'Fortnite' |
| `W10184` | `name` | `Gaming Cd Gift Box` | `Gaming CD Gift Box` | Standardized CD acronym casing |
| `W10413` | `name` | `Sony Ps5 Digital Console 825GB` | `Sony PS5 Digital Console 825GB` | Standardized PS5 acronym casing |
| `W10066` | `model` | `accssories` | `(omitted)` | Sanitized invalid placeholder model value 'accssories' |
| `W10080` | `name` | `Black And Decker Kitchen Want` | `BLACK+DECKER Kitchen Want` | Standardized official brand styling |
| `W10254` | `model` | `softwares` | `(omitted)` | Sanitized invalid placeholder model value 'softwares' |
| `W10236` | `name` | `JBL Tune 530BT Wireless Over -Ear Headphones- Blue` | `JBL Tune 530BT Wireless Over-Ear Headphones- Blue` | Normalized hyphen spacing in 'Over-Ear' |
| `W10236` | `name` | `JBL Tune 530BT Wireless Over-Ear Headphones- Blue` | `JBL Tune 530BT Wireless Over-Ear Headphones - Blue` | Normalized hyphen delimiter before color |

---

## 7. Missing Field Audits

### Missing Models (19 products)
The following products have no manufacturer model number (or contained invalid placeholders like `'accssories'`, `'softwares'`, `'Fortnite'`) and have the `model` key safely omitted from JSON:

| SKU | Brand | Category | Product Name |
| :--- | :--- | :--- | :--- |
| `W10189` | Hahnel | Camera Accessories | Hahnel Cleaning Kit |
| `W10390` | Sony | Cameras | Sony Alpha ZV-E10K Mirrorless Camera |
| `W10261` | Nespresso | Home & Personal Care | Nespresso OriginalLine Volluto (10 Coffee Capsules Sleeve) |
| `W10152` | Sony | Gaming | Fortnite – Cobalt Star Bundle + 1000 V-Bucks (PS5) PSN Key ARABIC |
| `W10153` | Sony | Gaming | Fortnite – Cobalt Star Bundle + 1000 V-Bucks (PS5) PSN Key ENGLISH |
| `W10154` | Sony | Gaming | Fortnite – Flowring Chaos Bundle + 1000 V-Bucks (PS5) PSN Key ARABIC |
| `W10155` | Sony | Gaming | Fortnite – Flowring Chaos Bundle + 1000 V-Bucks (PS5) PSN Key English |
| `W10184` | Sony | Gaming | Gaming CD Gift Box |
| `W10246` | Sony | Gaming | Kejora (Nintendo Switch) - Narrative Puzzle Platformer Soft Source Edition |
| `W10413` | Sony | Gaming | Sony PS5 Digital Console 825GB |
| `W10066` | Apple | Laptops & Accessories | Apple Magic Keyboard White |
| `W10257` | Motorola | Audio | Motorola Buds Bass Posy Green |
| `W10242` | Karcher | Home & Personal Care | Karcher SC 3 EasyFix |
| `W10243` | Karcher | Home & Personal Care | Karcher SC 4 EasyFix |
| `W10254` | Microsoft | Storage, Office & Software | Microsoft Windows 10 Pro |
| `W10205` | Insta360 | Cameras | Insta360 Luna Ultra 8K Dual-Lens Gimbal Camera Creator Bundle (Cosmic Black) |
| `W10236` | JBL | Audio | JBL Tune 530BT Wireless Over-Ear Headphones - Blue |
| `W10382` | Silhouettes | Wearables | Silhouettes New York Sky Sunglasses Gold |
| `W10383` | Silhouettes | Wearables | Silhouettes New York Sky Sunglasses Green |

### Missing EAN Barcodes (26 products)
The following products have missing EAN barcodes in the raw CSV and have the `ean` key omitted from JSON:

| SKU | Brand | Category | Product Name |
| :--- | :--- | :--- | :--- |
| `W10105` | DJI | Audio | DJI Mic Mini (2 Tx + 1 Rx + Charging Case) |
| `W10210` | JBL | Audio | JBL Charge 6 Red |
| `W10439` | Sony | Camera Accessories | Sony Camera Grip GP-VPT3 |
| `W10390` | Sony | Cameras | Sony Alpha ZV-E10K Mirrorless Camera |
| `W10261` | Nespresso | Home & Personal Care | Nespresso OriginalLine Volluto (10 Coffee Capsules Sleeve) |
| `W10072` | Atari | Gaming | Atari Flashback 12 Gold Edition Built In 130 Classic Games |
| `W10152` | Sony | Gaming | Fortnite – Cobalt Star Bundle + 1000 V-Bucks (PS5) PSN Key ARABIC |
| `W10153` | Sony | Gaming | Fortnite – Cobalt Star Bundle + 1000 V-Bucks (PS5) PSN Key ENGLISH |
| `W10154` | Sony | Gaming | Fortnite – Flowring Chaos Bundle + 1000 V-Bucks (PS5) PSN Key ARABIC |
| `W10155` | Sony | Gaming | Fortnite – Flowring Chaos Bundle + 1000 V-Bucks (PS5) PSN Key English |
| `W10184` | Sony | Gaming | Gaming CD Gift Box |
| `W10246` | Sony | Gaming | Kejora (Nintendo Switch) - Narrative Puzzle Platformer Soft Source Edition |
| `W10403` | Sony | Gaming | Sony PlayStation Portal Remote Player – 30th Anniversary Limited Edition |
| `W10413` | Sony | Gaming | Sony PS5 Digital Console 825GB |
| `W10387` | Sony | Audio | Sony 1000X THE COLLEXION Wireless Noise Cancelling Headphones - Black |
| `W10388` | Sony | Audio | Sony 1000X THE COLLEXION Wireless Noise Cancelling Headphones - Platinum |
| `W10066` | Apple | Laptops & Accessories | Apple Magic Keyboard White |
| `W10257` | Motorola | Audio | Motorola Buds Bass Posy Green |
| `W10083` | Black&Decker | Home & Personal Care | BLACK+DECKER Multi-Cyclonic Bagless Vacuum Cleaner, 1480W, 1.8L Capacity, Black |
| `W10242` | Karcher | Home & Personal Care | Karcher SC 3 EasyFix |
| `W10243` | Karcher | Home & Personal Care | Karcher SC 4 EasyFix |
| `W10254` | Microsoft | Storage, Office & Software | Microsoft Windows 10 Pro |
| `W10205` | Insta360 | Cameras | Insta360 Luna Ultra 8K Dual-Lens Gimbal Camera Creator Bundle (Cosmic Black) |
| `W10236` | JBL | Audio | JBL Tune 530BT Wireless Over-Ear Headphones - Blue |
| `W10382` | Silhouettes | Wearables | Silhouettes New York Sky Sunglasses Gold |
| `W10383` | Silhouettes | Wearables | Silhouettes New York Sky Sunglasses Green |
