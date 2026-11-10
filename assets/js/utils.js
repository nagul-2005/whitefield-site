/**
 * Shared Client Utilities
 * Whitefield Trading Co. L.L.C.
 */

import { WHATSAPP_NUMBER } from './config.js';

/**
 * Generate a pre-filled WhatsApp link with product details
 * @param {string} [productName]
 * @param {string} [sku]
 * @returns {string}
 */
export function getWhatsAppUrl(productName = '', sku = '') {
  let message = 'Hello Whitefield Trading, I would like to enquire about your products.';
  if (productName && sku) {
    message = `Hello Whitefield Trading, I would like to enquire about ${productName.trim()} (SKU: ${sku.trim()}).`;
  } else if (productName) {
    message = `Hello Whitefield Trading, I would like to enquire about ${productName.trim()}.`;
  }
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Robust image fallback handler for product imagery
 * Level 1: <SKU>.jpg / <SKU>.webp
 * Level 2: cat-<category_slug>.webp
 * Level 3: placeholder.webp
 * @param {HTMLImageElement} img
 * @param {string} [categorySlug]
 */
export function setupImageFallback(img, categorySlug = '') {
  img.addEventListener('error', () => {
    const currentSrc = img.getAttribute('src') || '';
    if (categorySlug && !currentSrc.includes('cat-')) {
      img.src = `assets/img/products/cat-${categorySlug}.webp`;
    } else if (!currentSrc.includes('placeholder.webp')) {
      img.src = 'assets/img/products/placeholder.webp';
    }
  }, { once: false });
}

/**
 * Format a specification field, returning empty string if falsy or invalid
 * Strictly adheres to Rule 3: Hide empty fields; never print null, undefined, or NaN
 * @param {string} label
 * @param {*} value
 * @returns {string}
 */
export function formatSpecRow(label, value) {
  if (value === null || value === undefined || value === '' || value === 'null' || value === 'nan' || value === 'NaN' || Number.isNaN(value)) {
    return '';
  }
  const cleanVal = String(value).trim();
  if (!cleanVal) return '';

  return `
    <div class="spec-row">
      <span class="spec-label">${escapeHtml(label)}</span>
      <span class="spec-value">${escapeHtml(cleanVal)}</span>
    </div>
  `;
}

/**
 * HTML Escaper to prevent XSS
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default {
  getWhatsAppUrl,
  setupImageFallback,
  formatSpecRow,
  escapeHtml
};
