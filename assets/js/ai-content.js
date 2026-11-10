/**
 * AI Content Integration Module
 * Whitefield Trading Co. L.L.C.
 * 
 * Loads data/ai_content.approved.json (and checks review desk localStorage)
 * Merges ONLY human-approved items by SKU.
 * Fails silently if absent.
 */

import { SHOW_AI_REVIEWED_BADGE } from './config.js';

let approvedCache = null;

/**
 * Load approved AI content map from data/ai_content.approved.json
 * Also checks localStorage['approved_ai_content'] for real-time review desk overrides.
 * Fails silently if absent or unparseable.
 * @returns {Promise<Object>} Map of approved items keyed by SKU
 */
export async function loadApprovedAiContent() {
  if (approvedCache !== null) {
    return approvedCache;
  }

  approvedCache = {};

  // 1. Try fetching committed file data/ai_content.approved.json
  try {
    const res = await fetch('data/ai_content.approved.json');
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === 'object') {
        Object.entries(data).forEach(([sku, record]) => {
          if (record && record.validation && record.validation.status === 'approved' && record.output) {
            approvedCache[sku.toUpperCase()] = record;
          }
        });
      }
    }
  } catch (err) {
    // Fail silently on static hosts where file might not yet be published
  }

  // 2. Check localStorage for approvals toggled from review.html
  try {
    const localApprovals = JSON.parse(localStorage.getItem('approved_ai_skus') || '{}');
    const localContent = JSON.parse(localStorage.getItem('custom_ai_content') || '{}');

    // If local review desk marked items approved from ai_content.json
    if (Object.keys(localApprovals).length > 0) {
      // Also fetch ai_content.json to resolve output if not in ai_content.approved.json
      try {
        const rawRes = await fetch('data/ai_content.json');
        if (rawRes.ok) {
          const rawData = await rawRes.json();
          Object.entries(rawData).forEach(([sku, record]) => {
            const uSku = sku.toUpperCase();
            if (localApprovals[sku] === true || localApprovals[uSku] === true) {
              approvedCache[uSku] = record;
            } else if (localApprovals[sku] === false || localApprovals[uSku] === false) {
              delete approvedCache[uSku];
            }
          });
        }
      } catch (e) {}
    }

    // Merge any inline edited content from review desk
    Object.entries(localContent).forEach(([sku, editedRecord]) => {
      if (approvedCache[sku.toUpperCase()]) {
        approvedCache[sku.toUpperCase()] = editedRecord;
      }
    });

  } catch (err) {
    // localStorage error or blocked
  }

  return approvedCache;
}

/**
 * Check if a product has approved AI content
 * @param {string} sku
 * @returns {boolean}
 */
export function isApproved(sku) {
  if (!sku || !approvedCache) return false;
  return Boolean(approvedCache[sku.toUpperCase()]);
}

/**
 * Get approved AI record for a SKU
 * @param {string} sku
 * @returns {Object|null}
 */
export function getApprovedItem(sku) {
  if (!sku || !approvedCache) return null;
  return approvedCache[sku.toUpperCase()] || null;
}

/**
 * Enrich a single product object with approved AI content
 * Unapproved products remain untouched (CSV-only fallback).
 * @param {Object} product
 * @returns {Object} enriched product
 */
export function applyApprovedAiToProduct(product) {
  if (!product || !product.sku || !approvedCache) return product;

  const approved = approvedCache[product.sku.toUpperCase()];
  if (approved && approved.output) {
    const out = approved.output;
    product.is_ai_approved = true;
    product.seo_title = out.seo_title || product.name;
    product.ai_description = out.description || '';
    product.ai_features = Array.isArray(out.features) ? out.features : [];
    product.ai_tags = Array.isArray(out.tags) ? out.tags : [];
    product.show_reviewed_badge = SHOW_AI_REVIEWED_BADGE;
  } else {
    product.is_ai_approved = false;
  }

  return product;
}

/**
 * Batch enrich an array of products
 * @param {Array<Object>} products
 * @returns {Array<Object>}
 */
export function mergeApprovedAiContent(products) {
  if (!Array.isArray(products)) return products;
  return products.map(p => applyApprovedAiToProduct(p));
}

export default {
  loadApprovedAiContent,
  isApproved,
  getApprovedItem,
  applyApprovedAiToProduct,
  mergeApprovedAiContent,
  SHOW_AI_REVIEWED_BADGE
};
