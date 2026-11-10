/**
 * Search Index & Matching Module
 * Whitefield Trading Co. L.L.C.
 */

/**
 * Normalize string for search (lowercase, strip punctuation, collapse whitespace)
 * Allows queries like 'x t30' to match 'X-T30' or 'wf 1000xm5' to match 'WF-1000XM5'
 * @param {string} str
 * @returns {string}
 */
export function normalizeSearchString(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ') // replace punctuation/hyphens with space
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Build the in-memory search index for all products
 * @param {Array<Object>} products
 * @returns {Array<Object>} indexed products with precomputed normalized search terms
 */
export function buildSearchIndex(products) {
  return products.map(product => {
    // Collect all searchable text fields
    const parts = [
      product.name || '',
      product.short_name || '',
      product.brand || '',
      product.category || '',
      product.model || '',
      product.sku || '',
      product.variant || ''
    ];

    // Extensibility hook: AI Tags (Part 10)
    if (Array.isArray(product.ai_tags)) {
      parts.push(...product.ai_tags);
    } else if (typeof product.ai_tags === 'string') {
      parts.push(product.ai_tags);
    }

    const rawCombined = parts.join(' ');
    const normalized = normalizeSearchString(rawCombined);

    return {
      product,
      normalized,
      // Keep individual field tokens for exact phrase or prefix boosts if needed
      skuNorm: normalizeSearchString(product.sku),
      brandNorm: normalizeSearchString(product.brand),
      categoryNorm: normalizeSearchString(product.category)
    };
  });
}

/**
 * Test if an indexed product matches the search query tokens
 * @param {Object} indexedItem
 * @param {string} query
 * @returns {boolean}
 */
export function matchesSearch(indexedItem, query) {
  const normQuery = normalizeSearchString(query);
  if (!normQuery) return true;

  const queryTokens = normQuery.split(' ').filter(Boolean);
  if (queryTokens.length === 0) return true;

  // Every token in the query must match somewhere in the normalized product text
  return queryTokens.every(token => indexedItem.normalized.includes(token));
}

export default {
  normalizeSearchString,
  buildSearchIndex,
  matchesSearch
};
