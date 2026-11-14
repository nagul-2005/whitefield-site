import { Product, DisplayCategory } from '../types';
import { SOURCE_TO_DISPLAY_CATEGORY, CATEGORY_IMAGE_MAP } from '../config/site';

/**
 * Robust CSV parser that handles:
 * - RFC 4180 standard
 * - Commas inside quoted fields
 * - Escaped double quotes ("") inside quotes
 * - Windows (\r\n) and Unix (\n) line endings
 */
export function parseCSV(csvText: string): Product[] {
  const lines: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let insideQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        // Escaped quote: "" -> "
        currentField += '"';
        i++; // skip next quote
      } else {
        // Toggle quote state
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      // End of field
      currentRow.push(currentField.trim());
      currentField = '';
    } else if ((char === '\r' || char === '\n') && !insideQuotes) {
      // End of line
      if (char === '\r' && nextChar === '\n') {
        i++; // skip \n in \r\n
      }
      currentRow.push(currentField.trim());
      currentField = '';
      if (currentRow.some(col => col.length > 0)) {
        lines.push(currentRow);
      }
      currentRow = [];
    } else {
      currentField += char;
    }
  }

  // Final field if text doesn't end with newline
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some(col => col.length > 0)) {
      lines.push(currentRow);
    }
  }

  if (lines.length <= 1) return [];

  // Parse header
  const headers = lines[0].map(h => h.toLowerCase());
  const skuIdx = headers.indexOf('sku');
  const nameIdx = headers.indexOf('name');
  const brandIdx = headers.indexOf('brand');
  const catIdx = headers.indexOf('category');
  const modelIdx = headers.indexOf('model');
  const eanIdx = headers.indexOf('ean');

  const products: Product[] = [];

  for (let r = 1; r < lines.length; r++) {
    const row = lines[r];
    const sku = row[skuIdx] || '';
    const name = row[nameIdx] || '';
    const brand = row[brandIdx] || '';
    const category = row[catIdx] || '';
    const rawModel = row[modelIdx];
    const rawEan = row[eanIdx];

    if (!sku || !name) continue;

    // Display category mapping
    const displayCategory: DisplayCategory = SOURCE_TO_DISPLAY_CATEGORY[category] || 'Computing';
    const image = CATEGORY_IMAGE_MAP[displayCategory] || '/assets/laptop.webp';

    const cleanModel = rawModel && rawModel.trim() !== '' && rawModel.trim().toLowerCase() !== 'null' && rawModel.trim().toLowerCase() !== 'n/a'
      ? rawModel.trim()
      : undefined;

    const cleanEan = rawEan && rawEan.trim() !== '' && rawEan.trim().toLowerCase() !== 'null' && rawEan.trim().toLowerCase() !== 'n/a'
      ? rawEan.trim()
      : undefined;

    products.push({
      sku,
      name,
      brand,
      category,
      displayCategory,
      model: cleanModel,
      ean: cleanEan,
      image,
    });
  }

  return products;
}

/**
 * Extracts key features from product name word-for-word
 */
const FEATURE_PATTERNS = [
  '4K/120fps',
  '4K',
  'Full HD',
  '1080p',
  'Bluetooth 5.0',
  'Bluetooth',
  'Waterproof',
  'Drop-Proof',
  'Noise Cancelling',
  'Adaptive Noise Cancelling',
  'Creator Combo',
  '1" CMOS Sensor',
  'CMOS Sensor',
  'OLED',
  'Portable',
  'Mirrorless',
  'Arabic / English Keyboard',
  'Arabic & English Keyboard',
  'English Keyboard',
  'Arabic Layout',
  'Touch-Enabled Clickpad',
  '1TB SSD',
  '512GB SSD',
  '256GB SSD',
  '1TB',
  '512GB',
  '256GB',
  '128GB',
  '64GB',
  '24GB RAM',
  '16GB RAM',
  '16GB',
  '24GB',
  '8GB RAM',
  'M4 Chip',
  'M5 Chip',
  'A18 Pro Chip',
  'A18 Pro',
  'M4',
  'M5',
  '3-Axis Mechanical Stabilization',
  'Night Vision',
  '2-Way Audio',
  'MagSafe',
  'Wi-Fi',
];

export function extractKeyFeatures(productName: string): string[] {
  const found: string[] = [];
  const lowerName = productName.toLowerCase();

  for (const pattern of FEATURE_PATTERNS) {
    if (lowerName.includes(pattern.toLowerCase())) {
      // Avoid duplicates or substrings like '4K' when '4K/120fps' is found
      const alreadySub = found.some(f => f.toLowerCase().includes(pattern.toLowerCase()));
      if (!alreadySub) {
        found.push(pattern);
      }
    }
    if (found.length >= 6) break;
  }

  return found;
}
