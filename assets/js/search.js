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

    // Extensibility hook: AI Tags & SEO Title (Part 10)
    if (product.seo_title) {
      parts.push(product.seo_title);
    }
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
      // Dedicated normalized fields for ranked matching
      skuNorm: normalizeSearchString(product.sku),
      nameNorm: normalizeSearchString(product.name),
      modelNorm: normalizeSearchString(product.model),
      brandNorm: normalizeSearchString(product.brand),
      categoryNorm: normalizeSearchString(product.category),
      seoTitleNorm: normalizeSearchString(product.seo_title || ''),
      tagsNorm: normalizeSearchString(Array.isArray(product.ai_tags) ? product.ai_tags.join(' ') : '')
    };
  });
}

/**
 * Calculate relevance score for a matching product
 * Higher score = higher ranking
 * Priority order: SKU (100) > Name/Model (50/40) > Brand (30) > SEO Title (20) > Tags (10)
 * @param {Object} indexedItem
 * @param {string} query
 * @returns {number}
 */
export function getSearchScore(indexedItem, query) {
  const normQuery = normalizeSearchString(query);
  if (!normQuery) return 0;

  let score = 0;

  // Exact or prefix SKU match
  if (indexedItem.skuNorm === normQuery) {
    score += 100;
  } else if (indexedItem.skuNorm.includes(normQuery)) {
    score += 80;
  }

  // Name match
  if (indexedItem.nameNorm.includes(normQuery)) {
    score += 50;
  }

  // Model match
  if (indexedItem.modelNorm && indexedItem.modelNorm.includes(normQuery)) {
    score += 40;
  }

  // Brand match
  if (indexedItem.brandNorm.includes(normQuery)) {
    score += 30;
  }

  // SEO title match
  if (indexedItem.seoTitleNorm && indexedItem.seoTitleNorm.includes(normQuery)) {
    score += 20;
  }

  // Tag match
  if (indexedItem.tagsNorm && indexedItem.tagsNorm.includes(normQuery)) {
    score += 10;
  }

  return score;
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

/**
 * Sort matched items by search score descending
 * @param {Array<Object>} matchedItems
 * @param {string} query
 * @returns {Array<Object>}
 */
export function rankSearchResults(matchedItems, query) {
  if (!query || !query.trim()) return matchedItems;
  return [...matchedItems].sort((a, b) => {
    const scoreA = getSearchScore(a, query);
    const scoreB = getSearchScore(b, query);
    return scoreB - scoreA;
  });
}

export default {
  normalizeSearchString,
  buildSearchIndex,
  matchesSearch,
  getSearchScore,
  rankSearchResults
};
