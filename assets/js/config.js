/**
 * Site Configuration & Business Constants
 * Whitefield Trading Co. L.L.C.
 */

export const WHATSAPP_NUMBER = '971500000000'; // Placeholder
export const PHONE = '+971 4 000 0000'; // Placeholder
export const EMAIL = 'shemeer@whitefieldtrading.com';
export const ADDRESS = 'Al Tannak Building 185, Shop No. 1, Freej Al Murar, Deira, Dubai, UAE';
export const SITE_URL = 'https://whitefieldtrading.com';
export const FORM_ENDPOINT = 'https://formspree.io/f/placeholder';
export const SOCIAL = {
  instagram: 'https://instagram.com/whitefieldtrading',
  linkedin: 'https://linkedin.com/company/whitefieldtrading',
  facebook: 'https://facebook.com/whitefieldtrading'
};
export const INDEXABLE = false;
export const COMPANY_NAME = 'Whitefield Trading Co. L.L.C.';
export const SHOW_AI_REVIEWED_BADGE = true; // Displays 'Description reviewed by Whitefield team' on approved products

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

export default {
  WHATSAPP_NUMBER,
  PHONE,
  EMAIL,
  ADDRESS,
  SITE_URL,
  FORM_ENDPOINT,
  SOCIAL,
  INDEXABLE,
  COMPANY_NAME,
  SHOW_AI_REVIEWED_BADGE,
  getWhatsAppUrl
};
