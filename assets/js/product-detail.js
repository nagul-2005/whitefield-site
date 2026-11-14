/**
 * Product Detail Page Controller
 * Whitefield Trading Co. L.L.C.
 */

import { WHATSAPP_NUMBER, PHONE, ADDRESS } from './config.js';
import { renderProductCard } from './render.js';
import { escapeHtml } from './layout.js';
import { setupImageFallback } from './utils.js';
import { loadApprovedAiContent, applyApprovedAiToProduct } from './ai-content.js';

class ProductDetailApp {
  constructor() {
    this.products = [];
    this.currentProduct = null;
    this.container = document.getElementById('product-detail-app');
  }

  async init() {
    try {
      const res = await fetch('data/products.json');
      if (!res.ok) throw new Error('Failed to load products.json');
      this.products = await res.json();

      const params = new URLSearchParams(window.location.search);
      const sku = (params.get('sku') || '').trim();

      if (!sku) {
        this.renderNotFound('No product SKU specified in the link.');
        return;
      }

      this.currentProduct = this.products.find(p => p.sku.toUpperCase() === sku.toUpperCase());

      if (!this.currentProduct) {
        this.renderNotFound(`Product SKU "${escapeHtml(sku)}" was not found in our catalog.`);
        return;
      }

      // Load and apply approved AI content
      await loadApprovedAiContent();
      applyApprovedAiToProduct(this.currentProduct);

      // Update document head metadata dynamically
      this.updateHeadMetadata(this.currentProduct);

      // Render full product template
      this.renderProduct(this.currentProduct);
    } catch (err) {
      console.error('Error loading product details:', err);
      this.renderNotFound('An error occurred while loading product details. Please try again.');
    }
  }

  updateHeadMetadata(product) {
    const title = product.seo_title ? `${product.seo_title} | Whitefield Trading Co. L.L.C.` : `${product.name} | Whitefield Trading Co. L.L.C.`;
    document.title = title;

    const desc = product.ai_description 
      ? product.ai_description 
      : `Enquire about ${product.name} (SKU: ${product.sku}) from Whitefield Trading Co. L.L.C. in Deira, Dubai. Authentic ${product.brand} ${product.category}. Price and availability on request.`;

    // Update or create meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = desc;

    // Canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${window.location.origin}${window.location.pathname}?sku=${encodeURIComponent(product.sku)}`;

    // Open Graph Tags
    const setOgTag = (prop, val) => {
      let el = document.querySelector(`meta[property="${prop}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', prop);
        document.head.appendChild(el);
      }
      el.content = val;
    };

    setOgTag('og:title', title);
    setOgTag('og:description', desc);
    setOgTag('og:image', `${window.location.origin}/${product.image}`);
    setOgTag('og:url', canonical.href);
    setOgTag('og:type', 'product');

    // JSON-LD Structured Data for Product (Schema.org) - Strictly NO price
    let jsonLdScript = document.getElementById('product-jsonld');
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'product-jsonld';
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      'name': product.name,
      'image': [`${window.location.origin}/${product.image}`],
      'description': desc,
      'sku': product.sku,
      'category': product.category,
      'brand': {
        '@type': 'Brand',
        'name': product.brand
      }
    };

    if (product.model) {
      schema.model = product.model;
    }
    if (product.ean) {
      schema.gtin13 = product.ean;
    }

    jsonLdScript.textContent = JSON.stringify(schema, null, 2);
  }

  renderNotFound(reason = '') {
    document.title = 'Product Not Found | Whitefield Trading Co. L.L.C.';
    const genericWaUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello Whitefield Trading, I was looking for a product on your site that could not be found. Could you please assist me?')}`;

    if (!this.container) return;
    this.container.innerHTML = `
      <div class="container" style="padding-block: var(--space-3xl);">
        <div class="card text-center" style="max-inline-size: 680px; margin-inline: auto; padding: var(--space-2xl) var(--space-lg);">
          <div style="color: var(--gold); margin-block-end: var(--space-sm);">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <span class="badge badge-gold" style="margin-block-end: var(--space-xs);">404 Notice</span>
          <h2>Product Not Found</h2>
          <p class="text-muted" style="margin-block: var(--space-sm);">
            ${escapeHtml(reason)}
          </p>
          <p class="text-sm text-muted">
            The SKU might have been discontinued, renamed, or typed incorrectly. You can browse our active catalog or chat with our trading desk directly.
          </p>
          <div class="flex justify-center gap-sm flex-wrap" style="margin-block-start: var(--space-lg);">
            <a href="products.html" class="btn btn-primary">
              &larr; Return to Catalog
            </a>
            <a href="${genericWaUrl}" class="btn btn-whatsapp" target="_blank" rel="noopener noreferrer">
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </div>
    `;
  }

  generateKeyFeatures(product) {
    // If AI approved features exist, use them
    if (product.is_ai_approved && Array.isArray(product.ai_features) && product.ai_features.length > 0) {
      return {
        description: product.ai_description || '',
        features: product.ai_features
      };
    }

    // Safe fallback built ONLY from verified CSV fields - NEVER invent specs
    const features = [
      `Authentic commercial product from leading manufacturer ${product.brand}.`,
      `Genuine ${product.category} merchandise registered under manufacturer SKU ${product.sku}.`
    ];

    if (product.model) {
      features.push(`Official manufacturer hardware model code: ${product.model}.`);
    }

    if (product.variant) {
      features.push(`Finished in original manufacturer variant: ${product.variant}.`);
    }

    if (product.ean) {
      features.push(`Standardized GTIN/EAN barcode ${product.ean} for automated inventory lookup.`);
    }

    features.push('Full wholesale and retail fulfillment available from our Deira, Dubai trading warehouse.');

    return {
      description: `Official ${product.brand} ${product.category} product distributed by Whitefield Trading Co. L.L.C. in Deira, Dubai, UAE. Available for retail dispatch and trade bulk orders across all Emirates upon request.`,
      features
    };
  }

  renderProduct(product) {
    if (!this.container) return;

    // Exact required WhatsApp pre-filled message
    const waMessage = `Hello Whitefield Trading, I'd like to enquire about ${product.name} (SKU: ${product.sku}). Please share price and availability.`;
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;
    const quoteUrl = `contact.html?sku=${encodeURIComponent(product.sku)}`;
    const callUrl = `tel:${PHONE}`;

    const { description, features } = this.generateKeyFeatures(product);

    // Specifications rows (Strictly hide empty fields)
    const specRows = [
      { label: 'Brand', value: product.brand },
      { label: 'Category', value: product.category },
      { label: 'Product SKU', value: product.sku },
      { label: 'Manufacturer Model', value: product.model },
      { label: 'EAN / Barcode', value: product.ean },
      { label: 'Variant / Color', value: product.variant },
      { label: 'Pricing Terms', value: 'Price on request' },
      { label: 'Distribution Hub', value: 'Deira, Dubai, UAE' }
    ].filter(row => row.value && String(row.value).trim() !== '');

    const specsHtml = specRows.map(row => `
      <tr class="spec-table-row">
        <th scope="row" class="spec-th">${escapeHtml(row.label)}</th>
        <td class="spec-td">${escapeHtml(row.value)}</td>
      </tr>
    `).join('');

    const featuresHtml = features.map(feat => `
      <li class="feature-item">
        <svg class="feature-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
        <span>${escapeHtml(feat)}</span>
      </li>
    `).join('');

    // Variant pill
    const variantBadge = product.variant 
      ? `<span class="badge badge-gold" style="font-size: 0.85rem;">Variant: ${escapeHtml(product.variant)}</span>` 
      : '';

    // Related products (4 to 6 items from same category, prefer same brand)
    const relatedProducts = this.getRelatedProducts(product, 4);
    const relatedCardsHtml = relatedProducts.map(renderProductCard).join('');

    this.container.innerHTML = `
      <!-- Breadcrumbs -->
      <nav class="breadcrumb-bar" aria-label="Breadcrumb">
        <div class="container">
          <ol class="breadcrumb-list">
            <li><a href="index.html" class="breadcrumb-link">Home</a></li>
            <li aria-hidden="true" class="breadcrumb-sep">&rsaquo;</li>
            <li><a href="products.html" class="breadcrumb-link">Products</a></li>
            <li aria-hidden="true" class="breadcrumb-sep">&rsaquo;</li>
            <li><a href="products.html?category=${encodeURIComponent(product.category_slug)}" class="breadcrumb-link">${escapeHtml(product.category)}</a></li>
            <li aria-hidden="true" class="breadcrumb-sep">&rsaquo;</li>
            <li aria-current="page" class="breadcrumb-active">${escapeHtml(product.short_name)}</li>
          </ol>
        </div>
      </nav>

      <!-- Main Product Section -->
      <section class="section" style="padding-block-start: var(--space-md);">
        <div class="container">
          <div class="detail-grid">
            <!-- Left Column: Large Image Box -->
            <div class="detail-gallery">
              <div class="detail-img-card card">
                <img 
                  id="detail-main-img" 
                  src="${escapeHtml(product.image)}?v=2" 
                  alt="${escapeHtml(product.brand)} ${escapeHtml(product.short_name)}" 
                  width="600" 
                  height="600"
                  data-category="${escapeHtml(product.category_slug)}"
                >
                <div class="detail-img-badge">
                  <span class="badge badge-green">Genuine Stock</span>
                </div>
              </div>
            </div>

            <!-- Right Column: Product Overview & Actions -->
            <div class="detail-content">
              <div class="detail-header-meta">
                <a href="products.html?brand=${encodeURIComponent(product.brand)}" class="detail-brand-badge badge badge-gold">
                  ${escapeHtml(product.brand)}
                </a>
                <span class="detail-sku-badge badge badge-outline">SKU: ${escapeHtml(product.sku)}</span>
                ${variantBadge}
              </div>

              <h1 class="detail-title">${escapeHtml(product.name)}</h1>

              <div class="detail-price-box">
                <span class="detail-price">Price on request</span>
                <span class="detail-price-hint">Quotation provided immediately via WhatsApp or Trade Email</span>
              </div>

              <!-- Live Warehouse Availability & Trust Signal -->
              <div class="detail-trust-card card" style="margin-block-start: var(--space-md); padding: var(--space-md); background: var(--surface-subtle); border: 1px solid var(--border-light);">
                <div class="flex items-center gap-xs" style="margin-block-end: 6px;">
                  <span class="stock-pulse-indicator" aria-hidden="true"></span>
                  <span style="font-weight: 700; font-size: var(--text-sm); color: var(--green-darkest);">Ready Stock &bull; Deira, Dubai Distribution Hub</span>
                </div>
                <div class="flex flex-col gap-2xs text-xs text-muted">
                  <span>🚚 Same-Day / 24h UAE Warehouse Dispatch &bull; Export Shipping Ready</span>
                  <span>🛡️ 100% Genuine Manufacturer Hardware Assurance</span>
                </div>
              </div>

              <!-- Desktop & Tablet Action Buttons -->
              <div class="detail-actions">
                <a href="${waUrl}" class="btn btn-whatsapp btn-lg btn-action-primary" target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.93 11.93 0 0012.04 0C5.43 0 .07 5.37.07 11.98c0 2.11.55 4.17 1.6 5.99L0 24l6.21-1.63a11.94 11.94 0 005.83 1.51h.01c6.61 0 11.97-5.37 11.97-11.98 0-3.2-.12-6.22-3.5-8.42zm-8.48 18.36h-.01a9.92 9.92 0 01-5.06-1.39l-.36-.21-3.76.99 1-3.66-.23-.38a9.94 9.94 0 01-1.52-5.21c0-5.48 4.46-9.94 9.95-9.94 2.66 0 5.15 1.03 7.03 2.91 1.87 1.88 2.9 4.38 2.9 7.03 0 5.48-4.46 9.94-9.94 9.94zm5.45-7.44c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.52-.08-.15-.68-1.64-.93-2.25-.25-.59-.5-.51-.68-.52h-.58c-.2 0-.52.07-.8.38-.27.3-1.05 1.03-1.05 2.51s1.08 2.91 1.23 3.11c.15.2 2.12 3.24 5.14 4.54.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35z"/></svg>
                  <span>Enquire on WhatsApp</span>
                </a>

                <a href="${quoteUrl}" class="btn btn-outline btn-lg btn-action-quote">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                  <span>Request a quote</span>
                </a>

                <!-- Mobile 'Call us' button -->
                <a href="${callUrl}" class="btn btn-outline btn-action-call">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  <span>Call us</span>
                </a>

                <!-- Share / Copy Link -->
                <button type="button" id="share-link-btn" class="btn btn-outline btn-action-share" aria-label="Copy link to product">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                  <span id="share-btn-text">Share product</span>
                </button>
              </div>

              <!-- Key Features Card -->
              <div class="detail-features-card card" style="margin-block-start: var(--space-lg);">
                ${product.show_reviewed_badge && product.is_ai_approved ? `
                  <div style="margin-block-end: var(--space-xs);">
                    <span class="badge badge-green" style="font-size: 0.75rem; background: #E8F5E9; color: #2E7D32;">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin-inline-end: 4px;"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      Description reviewed by Whitefield team
                    </span>
                  </div>
                ` : ''}
                <h3>Key Features</h3>
                <p class="text-sm text-muted" style="margin-block-end: var(--space-sm);">
                  ${escapeHtml(description)}
                </p>
                <ul class="feature-list">
                  ${featuresHtml}
                </ul>

                ${product.ai_tags && product.ai_tags.length > 0 ? `
                  <div class="product-tags-row flex gap-2xs flex-wrap" style="margin-block-start: var(--space-md); padding-block-start: var(--space-sm); border-block-start: 1px solid var(--border-light);">
                    <span class="text-xs text-muted" style="font-weight: 600;">Tags:</span>
                    ${product.ai_tags.map(t => `
                      <a href="products.html?q=${encodeURIComponent(t)}" class="badge badge-outline" style="font-size: 0.75rem; text-decoration: none;">
                        #${escapeHtml(t)}
                      </a>
                    `).join('')}
                  </div>
                ` : ''}
              </div>

              <!-- Specifications Table -->
              <div class="detail-specs-card card" style="margin-block-start: var(--space-lg);">
                <div class="flex items-center justify-between flex-wrap gap-xs" style="margin-block-end: var(--space-sm);">
                  <h3 style="margin: 0;">Product Specifications</h3>
                  <button type="button" id="copy-specs-btn" class="btn btn-outline btn-xs" aria-label="Copy specifications for quotation">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                    <span id="copy-specs-text">Copy Specifications</span>
                  </button>
                </div>
                <table class="specs-table">
                  <tbody>
                    ${specsHtml}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Related Products Section -->
      <section class="section section-subtle">
        <div class="container">
          <div class="section-header flex justify-between items-center" style="margin-block-end: var(--space-lg);">
            <div>
              <span class="eyebrow">Category Collection</span>
              <h2>Related ${escapeHtml(product.category)} Products</h2>
            </div>
            <a href="products.html?category=${encodeURIComponent(product.category_slug)}" class="btn btn-outline btn-sm">
              View all &rarr;
            </a>
          </div>

          <div class="products-grid">
            ${relatedCardsHtml}
          </div>
        </div>
      </section>

      <!-- Sticky Mobile Action Bar (Reachable without scrolling) -->
      <div class="sticky-mobile-bar" role="toolbar" aria-label="Product Actions">
        <div class="sticky-mobile-inner">
          <div class="sticky-mobile-info">
            <span class="sticky-mobile-title">${escapeHtml(product.short_name)}</span>
            <span class="sticky-mobile-price">Price on request</span>
          </div>
          <div class="sticky-mobile-buttons">
            <a href="${waUrl}" class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <a href="${quoteUrl}" class="btn btn-primary btn-sm">
              Quote
            </a>
          </div>
        </div>
      </div>
    `;

    // Attach Image Fallbacks
    const mainImg = document.getElementById('detail-main-img');
    if (mainImg) {
      setupImageFallback(mainImg, product.category_slug);
    }
    this.container.querySelectorAll('.products-grid img[data-category]').forEach(img => {
      setupImageFallback(img, img.dataset.category);
    });

    // Setup Copy Link Interaction
    const shareBtn = document.getElementById('share-link-btn');
    const shareText = document.getElementById('share-btn-text');
    if (shareBtn && shareText) {
      shareBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          const origText = shareText.textContent;
          shareText.textContent = 'Link copied!';
          shareBtn.style.borderColor = 'var(--gold)';
          setTimeout(() => {
            shareText.textContent = origText;
            shareBtn.style.borderColor = '';
          }, 2500);
        } catch (e) {
          // Fallback if clipboard API blocked
          prompt('Copy product link:', window.location.href);
        }
      });
    }

    // Setup Copy Specifications Interaction (B2B Procurement Quote Action)
    const copySpecsBtn = document.getElementById('copy-specs-btn');
    const copySpecsText = document.getElementById('copy-specs-text');
    if (copySpecsBtn && copySpecsText) {
      copySpecsBtn.addEventListener('click', async () => {
        const specsSummary = [
          `Whitefield Trading Co. L.L.C. - Quotation Reference`,
          `Product: ${product.name}`,
          `SKU: ${product.sku}`,
          product.model ? `Model: ${product.model}` : null,
          product.brand ? `Brand: ${product.brand}` : null,
          `Category: ${product.category}`,
          product.ean ? `EAN: ${product.ean}` : null,
          `Pricing: Price on request`,
          `Availability: Ready Stock in Deira Showroom, Dubai`,
          `URL: ${window.location.href}`
        ].filter(Boolean).join('\n');

        try {
          await navigator.clipboard.writeText(specsSummary);
          const origLabel = copySpecsText.textContent;
          copySpecsText.textContent = '✓ Copied Specs!';
          copySpecsBtn.classList.add('btn-primary');
          copySpecsBtn.classList.remove('btn-outline');
          setTimeout(() => {
            copySpecsText.textContent = origLabel;
            copySpecsBtn.classList.remove('btn-primary');
            copySpecsBtn.classList.add('btn-outline');
          }, 2500);
        } catch (e) {
          prompt('Copy specifications:', specsSummary);
        }
      });
    }
  }

  getRelatedProducts(currentProduct, limit = 4) {
    const sameCategory = this.products.filter(p => p.category_slug === currentProduct.category_slug && p.sku !== currentProduct.sku);
    const sameBrand = sameCategory.filter(p => p.brand === currentProduct.brand);
    const otherBrand = sameCategory.filter(p => p.brand !== currentProduct.brand);
    const combined = [...sameBrand, ...otherBrand];
    return combined.slice(0, limit);
  }
}

if (typeof document !== 'undefined') {
  const startProductDetail = () => {
    const app = new ProductDetailApp();
    app.init();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startProductDetail);
  } else {
    startProductDetail();
  }
}
