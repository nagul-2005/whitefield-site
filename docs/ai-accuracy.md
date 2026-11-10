# AI Content Grounding & Accuracy Verification

**Whitefield Trading Co. L.L.C. — Technical Report**  
*AI Engineer Intern Task Implementation*

---

## 1. Overview & Methodology

To ensure Whitefield Trading's wholesale electronics catalog is 100% reliable for trade clients, all AI-generated content (SEO titles, descriptions, key features, and tags) adheres strictly to the **"Do Not Invent" Principle**. Wholesale electronics buyers depend on precise technical specifications; hallucinated numbers or fabricated battery life will directly result in costly commercial returns and reputational harm.

Our four-stage defense-in-depth architecture prevents hallucination:

```
[ Raw CSV Data ] 
       │
       ▼
[ Stage 1: Facts Extraction (scripts/extract_facts.py) ]
       │ Parses only verified tokens: chip, RAM, storage, screen size, colour,
       │ keyboard layout, pack size, generation, platform, bundle contents.
       ▼
[ Stage 2: Grounded Prompting (prompts/product_content_prompt.md) ]
       │ Sends ONLY extracted facts + universal category truths.
       │ Strict system instructions: zero ungrounded digits, no competitor benchmarks.
       │ Temperature: 0.2 (low variance, deterministic output).
       ▼
[ Stage 3: Automated Multi-Pass Code Validators (scripts/generate_content.py) ]
       │ 1. Schema Validator: seo_title <= 60 chars, 2-3 sentences, 4-6 features, 5 tags.
       │ 2. Number Guard: Every digit-bearing token must exist in the source text.
       │ 3. Risky-Claim Guard: Flags unverified battery hours, MP, IP ratings, wattage, etc.
       │ 4. Auto-Correction Loop: Feeds errors back to model for up to 2 retries.
       ▼
[ Stage 4: Human-in-the-Loop Review ]
       │ Client verification table and approval workflow before committing to production.
```

---

## 2. Guardrails Implemented in Code

### A. Number Guard
Every token containing a numeral (e.g., `25h`, `8K`, `1TB`, `IP67`, `50W`, `120Hz`, `48MP`) in the output is cross-referenced with the source text and extracted facts corpus. If an ungrounded digit appears in the output, it is immediately caught and tagged with `unverified_spec: <token>`.

### B. Risky-Claim Guard
Detects commercial claims commonly hallucinated by large language models:
- **Battery Life**: `\b\d+\s*(?:hours|hrs|h)\s*(?:battery|playtime|runtime)\b`
- **Megapixels**: `\b\d+\s*(?:MP|megapixels?)\b`
- **Water/Dust Ingress**: `\bIP[0-9X]{2,3}\b`, `waterproof`, `dustproof`
- **Wattage & Power**: `\b\d+\s*(?:W|watts?)\b`
- **Active Noise Cancellation**: `\b(?:active noise cancelling|anc)\b`
- **Display Resolution & Refresh**: `\b(?:4K|8K|1080p|120Hz)\b`

Unless these exact claims exist in the original manufacturer SKU text or facts list, the system flags the product with `unverified_risky_claim: <claim>`.

### C. Unknown / Brand-New Product Strategy
For unreleased or novel items (such as the *JBL Charge 6* or future *MacBook Neo / M5 series*), the prompt enforces universal product-type statements (e.g., "Portable wireless Bluetooth speaker design", "Engineered for high-fidelity audio reproduction") rather than guessing speculative specs from memory.

---

## 3. Human Verification Table

Please verify the following 10 stratified sample SKUs against official manufacturer specifications. 
*(Includes 3 items with missing model/EAN, 2 brand-new product iterations, and core brand flagships)*:

| SKU | Brand & Product Name | Claim / Spec Checked | Official Manufacturer Page | Matches? (Yes / No) |
|---|---|---|---|---|
| **W10001** | Anker Easy Fit Privacy Screen | Missing model/EAN compliance (no invented specs) | [Anker Official UAE](https://www.anker.com) | |
| **W10002** | Anker Easy Fit HD Screen | Missing model/EAN compliance (no invented specs) | [Anker Official UAE](https://www.anker.com) | |
| **W10003** | Apple Magic Keyboard (Arabic/English) | Keyboard layout: Arabic/English, no unverified ports | [Apple Magic Keyboard](https://www.apple.com/ae) | |
| **W10004** | JBL Charge 6 Portable Speaker | Brand-new iteration: check no hallucinated battery hrs/wattage | [JBL Audio Official](https://www.jbl.com) | |
| **W10005** | JBL Flip 7 Bluetooth Speaker | Brand-new iteration: check no hallucinated IP rating | [JBL Audio Official](https://www.jbl.com) | |
| **W10032** | DJI Drone & Accessories | Bundle / flight claims: no invented flight duration | [DJI Store](https://www.dji.com) | |
| **W10091** | Braun All-in-One Trimmer | Grooming kit claims: check no invented battery runtimes | [Braun Global](https://www.braun.com) | |
| **W10105** | Apple MacBook Air 13-inch M3 | Chip (M3), Screen (13-inch), Memory / Storage grounding | [Apple Mac UAE](https://www.apple.com/ae/mac) | |
| **W10156** | Fujifilm X-T50 Mirrorless Camera | Imaging claims: check no invented megapixels or burst rate | [Fujifilm Digital](https://www.fujifilm-x.com) | |
| **W10209** | Sony WH-1000XM5 Wireless Headphones | Noise cancellation and sound claims match input | [Sony Middle East](https://www.sony-mea.com) | |

---

## 4. Status Workflow
All generated entries are stored in [`data/ai_content.json`](../data/ai_content.json) with `status: "pending"`.
Once reviewed and approved via the human verification checklist above, entries can be promoted to `status: "approved"`, which instructs [`product-detail.js`](../assets/js/product-detail.js) to render the AI Key Features and Description block on the live website.
