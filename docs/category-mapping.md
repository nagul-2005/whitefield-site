# Category Mapping Rationale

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
