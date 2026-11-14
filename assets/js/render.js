/**
 * Product Catalog DOM Renderer
 * Whitefield Trading Co. L.L.C.
 */

import { formatWhatsAppLink, escapeHtml } from './layout.js';
import { setupImageFallback } from './utils.js';

/**
 * Extract 2-3 prominent hardware specifications or feature tags
 * @param {Object} product
 * @returns {Array<string>}
 */
export function extractQuickSpecs(product) {
  const pills = [];
  const name = product.name || '';

  // 1. Hardware chipset / CPU
  const chipMatch = name.match(/\b(M[1-4](?:\s*(?:Pro|Max))?|Ryzen\s*(?:AI)?\s*[\d\-]+|Core\s*Ultra\s*\d+|A1[5-8]\s*Bionic|A18\s*Pro)\b/i);
  if (chipMatch) pills.push(chipMatch[1]);

  // 2. RAM capacity
  const ramMatch = name.match(/(\d+\s*GB)\s*(?:RAM|LPDDR)/i);
  if (ramMatch) pills.push(`${ramMatch[1]} RAM`);

  // 3. Storage capacity
  const storageMatch = name.match(/(\d+\s*(?:GB|TB))\s*(?:SSD|Storage)?/i);
  if (storageMatch) {
    const val = storageMatch[1].toUpperCase();
    if (!ramMatch || val !== ramMatch[1].toUpperCase()) {
      pills.push(val);
    }
  }

  // 4. Display or Resolution
  const dispMatch = name.match(/(\d+(?:\.\d+)?["']|\d+(?:\.\d+)?\s*Inch|\b2K\b|\b4K\b|\bOLED\b|\bRetina\b)/i);
  if (dispMatch && pills.length < 3) pills.push(dispMatch[1].replace(/["']/g, '-inch'));

  // 5. Regional Layout
  const kbMatch = name.match(/(Arabic\s*\/\s*English|AR\/EN|Arabic\s*Keyboard)/i);
  if (kbMatch && pills.length < 3) pills.push('Arabic/English');

  // 6. Camera lens
  const lensMatch = name.match(/(\d+[\s\-]+\d+mm|\d+mm\s*f\/[\d\.]+)/i);
  if (lensMatch && pills.length < 3) pills.push(lensMatch[1]);

  // 7. Fallback to AI tags if few hardware pills detected
  if (pills.length < 2 && Array.isArray(product.ai_tags) && product.ai_tags.length > 0) {
    const brandLower = (product.brand || '').toLowerCase();
    const skuLower = (product.sku || '').toLowerCase();
    for (const t of product.ai_tags) {
      const clean = t.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      const cLow = clean.toLowerCase();
      if (cLow.includes(brandLower) || cLow.includes(skuLower)) continue;
      if (!pills.some(p => p.toLowerCase() === cLow)) {
        pills.push(clean);
      }
      if (pills.length >= 2) break;
    }
  }

  return pills.slice(0, 3);
}

/**
 * Render single product card
 * @param {Object} product
 * @returns {string} HTML string
 */
export function renderProductCard(product) {
  const waUrl = formatWhatsAppLink(product);
  const detailUrl = `product.html?sku=${encodeURIComponent(product.sku)}`;
  const altText = `${escapeHtml(product.brand)} ${escapeHtml(product.short_name)}`;

  // Model line (Rule 3: Hide empty fields; never show null or empty labels)
  const modelHtml = product.model 
    ? `<div class="product-card-model"><span class="spec-label">Model:</span> <code>${escapeHtml(product.model)}</code></div>` 
    : '';

  // Variant badge (Make variant cards distinguishable)
  const variantHtml = product.variant 
    ? `<span class="badge badge-gold product-card-variant" title="Variant: ${escapeHtml(product.variant)}">${escapeHtml(product.variant)}</span>` 
    : '';

  // Quick Spec Pills (Extract key hardware specs or features for instant scanning)
  const quickSpecs = extractQuickSpecs(product);
  const specPillsHtml = quickSpecs.length > 0
    ? `<div class="product-card-spec-pills" aria-label="Key specifications">${quickSpecs.map(s => `<span class="spec-pill">${escapeHtml(s)}</span>`).join('')}</div>`
    : '';

  return `
    <article class="product-card group overflow-hidden rounded-2xl border border-[#E5EBE7] bg-white transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg flex flex-col h-full" data-sku="${escapeHtml(product.sku)}">
      <a href="${detailUrl}" class="relative block aspect-[4/3] overflow-hidden bg-[#EFF3F0] product-card-img-wrap" aria-label="${altText}">
        <img 
          src="${escapeHtml(product.image)}?v=2" 
          alt="${altText}" 
          width="600" 
          height="450" 
          loading="lazy" 
          decoding="async"
          class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          data-category="${escapeHtml(product.category_slug)}"
        >
        <span class="absolute bottom-3 start-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#5C7065]">
          Representative image
        </span>
        <span class="absolute end-3 top-3 rounded-full bg-[#F5EDE0] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#5E3D0A]">
          ${escapeHtml(product.category || product.displayCategory || 'Electronics')}
        </span>
        ${variantHtml}
      </a>

      <div class="p-4 sm:p-5 flex flex-col flex-1 product-card-body">
        <div class="mb-2 flex items-center justify-between gap-3 product-card-meta">
          <span class="text-xs font-bold uppercase tracking-[0.15em] text-[#033D21] product-card-brand">${escapeHtml(product.brand)}</span>
          <span class="font-mono text-[10px] text-[#718078] product-card-sku">SKU: ${escapeHtml(product.sku)}</span>
        </div>

        <h3 class="font-heading text-base font-semibold leading-snug line-clamp-2 min-h-12 text-[#0B1D14] hover:text-[#033D21] product-card-title">
          <a href="${detailUrl}" title="${escapeHtml(product.name)}">
            ${escapeHtml(product.short_name || product.name)}
          </a>
        </h3>

        ${modelHtml}

        ${specPillsHtml}

        <div class="mt-auto pt-3 border-t border-[#E5EBE7] flex items-center justify-between product-card-footer-row">
          <span class="text-xs font-semibold text-[#5C7065] product-card-price">Price on request</span>
          <a href="${detailUrl}" class="inline-flex items-center gap-1 text-xs font-bold text-[#033D21] hover:text-[#7A5316] product-card-details-link">
            Details <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>
          </a>
        </div>

        <a href="${waUrl}" class="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#033D21] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#07532D] transition-colors product-card-wa-btn" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp enquiry about ${escapeHtml(product.name)}">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.93 11.93 0 0012.04 0C5.43 0 .07 5.37.07 11.98c0 2.11.55 4.17 1.6 5.99L0 24l6.21-1.63a11.94 11.94 0 005.83 1.51h.01c6.61 0 11.97-5.37 11.97-11.98 0-3.2-.12-6.22-3.5-8.42zm-8.48 18.36h-.01a9.92 9.92 0 01-5.06-1.39l-.36-.21-3.76.99 1-3.66-.23-.38a9.94 9.94 0 01-1.52-5.21c0-5.48 4.46-9.94 9.95-9.94 2.66 0 5.15 1.03 7.03 2.91 1.87 1.88 2.9 4.38 2.9 7.03 0 5.48-4.46 9.94-9.94 9.94zm5.45-7.44c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.52-.08-.15-.68-1.64-.93-2.25-.25-.59-.5-.51-.68-.52h-.58c-.2 0-.52.07-.8.38-.27.3-1.05 1.03-1.05 2.51s1.08 2.91 1.23 3.11c.15.2 2.12 3.24 5.14 4.54.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35z"/></svg>
          <span>WhatsApp enquiry</span>
        </a>
      </div>
    </article>
  `;
}

/**
 * Render empty state
 * @param {Function} onClearFilters
 * @returns {string} HTML string
 */
export function renderEmptyState() {
  const genericWaUrl = formatWhatsAppLink();
  return `
    <div class="catalog-empty-state card text-center">
      <div class="empty-state-icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          <line x1="8" y1="11" x2="14" y2="11"></line>
        </svg>
      </div>
      <h3>No products found</h3>
      <p class="text-muted" style="max-inline-size: 460px; margin-inline: auto;">
        We couldn't find any products matching your active filters or search terms. Try clearing filters or searching by a different brand or model.
      </p>
      
      <div class="flex justify-center gap-sm flex-wrap" style="margin-block-start: var(--space-md);">
        <button type="button" class="btn btn-outline btn-sm btn-clear-filters">
          Clear all filters
        </button>
        <a href="${genericWaUrl}" class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener noreferrer">
          Can't find it? Ask us on WhatsApp
        </a>
      </div>
    </div>
  `;
}

/**
 * Render Active Filter Chips
 * @param {Object} state
 * @param {Array<Object>} categories
 * @returns {string} HTML string
 */
export function renderActiveChips(state, categories) {
  const chips = [];

  // Search query chip
  if (state.query) {
    chips.push(`
      <span class="filter-chip">
        Search: "${escapeHtml(state.query)}"
        <button type="button" class="chip-remove-btn" data-chip-type="query" aria-label="Remove search filter">&times;</button>
      </span>
    `);
  }

  // Category chip
  if (state.category && state.category !== 'all') {
    const cat = categories.find(c => c.slug === state.category);
    const catName = cat ? cat.name : state.category;
    chips.push(`
      <span class="filter-chip">
        Category: ${escapeHtml(catName)}
        <button type="button" class="chip-remove-btn" data-chip-type="category" aria-label="Remove category filter">&times;</button>
      </span>
    `);
  }

  // Brand chips
  if (state.brands.size > 0) {
    state.brands.forEach(b => {
      chips.push(`
        <span class="filter-chip">
          Brand: ${escapeHtml(b)}
          <button type="button" class="chip-remove-btn" data-chip-type="brand" data-chip-val="${escapeHtml(b)}" aria-label="Remove brand ${escapeHtml(b)}">&times;</button>
        </span>
      `);
    });
  }

  if (chips.length === 0) return '';

  return `
    <div class="active-chips-bar">
      <span class="active-chips-label">Active Filters:</span>
      <div class="active-chips-list">
        ${chips.join('')}
      </div>
      <button type="button" class="btn-clear-all-chips">Clear all</button>
    </div>
  `;
}

export default {
  renderProductCard,
  renderEmptyState,
  renderActiveChips
};
