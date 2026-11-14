/**
 * Product Detail Logic
 * Whitefield Trading Co. L.L.C.
 */
import { renderHeader, renderFooter, renderFloatingWhatsApp } from './layout.js';
import { renderProductCard } from './render.js';
import { WHATSAPP_NUMBER } from './config.js';

async function initProductDetail() {
  renderHeader();
  renderFooter();
  renderFloatingWhatsApp();

  const params = new URLSearchParams(window.location.search);
  const sku = params.get('sku');

  const loadingState = document.getElementById('loading-state');
  const notFoundState = document.getElementById('not-found-state');
  const detailLayout = document.getElementById('product-detail-layout');
  const mobileStickyBar = document.getElementById('mobile-sticky-bar');

  if (!sku) {
    if (loadingState) loadingState.classList.add('hidden');
    if (notFoundState) notFoundState.classList.remove('hidden');
    return;
  }

  try {
    const res = await fetch('data/products.json');
    const products = await res.json();
    const product = products.find(p => p.sku.toLowerCase() === sku.toLowerCase());

    if (!product) {
      if (loadingState) loadingState.classList.add('hidden');
      if (notFoundState) notFoundState.classList.remove('hidden');
      return;
    }

    // Try loading approved AI content if available
    let aiApproved = {};
    try {
      const aiRes = await fetch('data/ai_content.approved.json');
      if (aiRes.ok) {
        aiApproved = await aiRes.json();
      }
    } catch (e) {
      // Fail silently
    }
    const aiData = aiApproved[product.sku] || null;

    // Update document head
    document.title = `${product.name} | Whitefield Trading Co. L.L.C. Dubai`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', `Enquire on stock availability and wholesale trade pricing for ${product.name} (SKU: ${product.sku}) from Whitefield Trading in Deira, Dubai.`);
    }

    // Breadcrumbs
    const bcCat = document.getElementById('bc-category');
    if (bcCat) {
      bcCat.innerHTML = `<a href="products.html?category=${product.category_slug}" class="hover:text-green">${product.category}</a>`;
    }
    const bcProd = document.getElementById('bc-product');
    if (bcProd) {
      bcProd.textContent = product.short_name;
    }

    // Image
    const imgEl = document.getElementById('detail-image');
    if (imgEl) {
      imgEl.src = product.image;
      imgEl.alt = `${product.brand} ${product.name}`;
      imgEl.onerror = () => { imgEl.src = 'assets/img/products/placeholder.webp'; };
    }

    // Category Badge
    const catBadge = document.getElementById('detail-category-badge');
    if (catBadge) {
      catBadge.textContent = product.category;
    }

    // Brand Link
    const brandLink = document.getElementById('detail-brand-link');
    if (brandLink) {
      brandLink.textContent = product.brand;
      const bSlug = product.brand.toLowerCase().replace(/[^a-z0-9]/g, '-');
      brandLink.href = `products.html?brand=${bSlug}`;
    }

    // SKU
    const skuEl = document.getElementById('detail-sku');
    if (skuEl) skuEl.textContent = `SKU: ${product.sku}`;

    // Title
    const titleEl = document.getElementById('detail-title');
    if (titleEl) titleEl.textContent = product.name;

    // Model & EAN Row (Hide empty fields)
    const modelEl = document.getElementById('detail-model');
    if (modelEl) {
      if (product.model) {
        modelEl.textContent = `Model: ${product.model}`;
      } else {
        modelEl.classList.add('hidden');
      }
    }

    const eanEl = document.getElementById('detail-ean');
    if (eanEl) {
      if (product.ean) {
        eanEl.textContent = `EAN: ${product.ean}`;
      } else {
        eanEl.classList.add('hidden');
      }
    }

    const variantEl = document.getElementById('detail-variant');
    if (variantEl) {
      if (product.variant) {
        variantEl.textContent = product.variant;
        variantEl.classList.remove('hidden');
      } else {
        variantEl.classList.add('hidden');
      }
    }

    // WhatsApp Message
    const whatsappMsg = encodeURIComponent(
      `Hello Whitefield Trading, I'd like to enquire about ${product.name} (SKU: ${product.sku}). Please share price and availability.`
    );
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMsg}`;

    const waBtn = document.getElementById('detail-whatsapp-btn');
    if (waBtn) waBtn.href = whatsappUrl;

    const stickyWaBtn = document.getElementById('mobile-sticky-whatsapp');
    if (stickyWaBtn) stickyWaBtn.href = whatsappUrl;

    // Quote Button
    const quoteUrl = `contact.html?sku=${encodeURIComponent(product.sku)}&name=${encodeURIComponent(product.name)}`;
    const quoteBtn = document.getElementById('detail-quote-btn');
    if (quoteBtn) quoteBtn.href = quoteUrl;

    const stickyQuoteBtn = document.getElementById('mobile-sticky-quote');
    if (stickyQuoteBtn) stickyQuoteBtn.href = quoteUrl;

    // Copy Link Button
    const copyBtn = document.getElementById('copy-link-btn');
    const copyText = document.getElementById('copy-feedback-text');
    if (copyBtn && copyText) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          copyText.textContent = 'Link copied!';
          setTimeout(() => { copyText.textContent = 'Copy link'; }, 2000);
        } catch (e) {
          copyText.textContent = 'Failed to copy';
        }
      });
    }

    // Specifications Table (Only non-empty fields)
    const specsContainer = document.getElementById('specs-table-container');
    if (specsContainer) {
      const specItems = [
        { label: 'Brand', value: product.brand },
        { label: 'Product Name', value: product.name },
        { label: 'Category', value: product.category },
        { label: 'SKU', value: product.sku },
        { label: 'Model Number', value: product.model || null },
        { label: 'EAN / Barcode', value: product.ean || null },
        { label: 'Variant / Colour', value: product.variant || null },
        { label: 'Original Department', value: product.original_category || null },
        { label: 'Authenticity', value: '100% Brand-New Genuine Stock' },
        { label: 'Regional Availability', value: 'Deira Warehouse, Dubai, UAE' }
      ].filter(s => s.value);

      specsContainer.innerHTML = `
        <div class="overflow-hidden border border-stone-100 rounded-xl">
          <table class="w-full text-left text-xs">
            <tbody class="divide-y divide-stone-100">
              ${specItems.map((s, idx) => `
                <tr class="${idx % 2 === 0 ? 'bg-stone-50/50' : 'bg-white'}">
                  <th scope="row" class="py-3 px-4 font-semibold text-stone-500 w-1/3">${s.label}</th>
                  <td class="py-3 px-4 text-stone-900 font-medium">${s.value}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    // Key Features
    const featuresContainer = document.getElementById('features-container');
    if (featuresContainer) {
      if (aiData && aiData.features && aiData.features.length > 0) {
        featuresContainer.innerHTML = `
          <ul class="space-y-2.5">
            ${aiData.features.map(f => `
              <li class="flex items-start gap-2">
                <span class="text-green font-bold text-sm leading-none">•</span>
                <span>${f}</span>
              </li>
            `).join('')}
          </ul>
        `;
      } else {
        // Safe CSV-only fallback
        featuresContainer.innerHTML = `
          <ul class="space-y-2.5">
            <li class="flex items-start gap-2">
              <span class="text-green font-bold text-sm leading-none">•</span>
              <span>Authentic ${product.brand} original hardware with full manufacturer serial verification.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-green font-bold text-sm leading-none">•</span>
              <span>Available for physical trade inspection at our Freej Al Murar facility in Deira.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-green font-bold text-sm leading-none">•</span>
              <span>Volume export packing and local UAE courier dispatch available.</span>
            </li>
            ${product.variant ? `
              <li class="flex items-start gap-2">
                <span class="text-green font-bold text-sm leading-none">•</span>
                <span>Specific specification: ${product.variant}.</span>
              </li>
            ` : ''}
          </ul>
        `;
      }
    }

    // Related Products (4 products from same category, preferring same brand)
    const relatedContainer = document.getElementById('related-products-grid');
    const relatedViewAll = document.getElementById('related-view-all');
    if (relatedViewAll) {
      relatedViewAll.href = `products.html?category=${product.category_slug}`;
    }

    if (relatedContainer) {
      const candidates = products.filter(p => p.sku !== product.sku && p.category_slug === product.category_slug);
      candidates.sort((a, b) => {
        if (a.brand === product.brand && b.brand !== product.brand) return -1;
        if (b.brand === product.brand && a.brand !== product.brand) return 1;
        return 0;
      });
      const related = candidates.slice(0, 4);
      relatedContainer.innerHTML = related.map(p => renderProductCard(p)).join('');
    }

    // JSON-LD Schema
    const jsonLdScript = document.createElement('script');
    jsonLdScript.type = 'application/ld+json';
    jsonLdScript.textContent = JSON.stringify({
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": product.name,
      "image": [new URL(product.image, window.location.href).href],
      "description": `Genuine ${product.brand} ${product.name} available from Whitefield Trading Co. L.L.C. in Dubai, UAE.`,
      "sku": product.sku,
      "brand": {
        "@type": "Brand",
        "name": product.brand
      },
      "offers": {
        "@type": "AggregateOffer",
        "priceCurrency": "AED",
        "price": "0",
        "priceSpecification": {
          "@type": "PriceSpecification",
          "description": "Price on request. Trade pricing available."
        },
        "availability": "https://schema.org/InStock",
        "itemCondition": "https://schema.org/NewCondition"
      }
    });
    document.head.appendChild(jsonLdScript);

    // Show Layout
    if (loadingState) loadingState.classList.add('hidden');
    if (detailLayout) detailLayout.classList.remove('hidden');
    if (mobileStickyBar) mobileStickyBar.classList.remove('hidden');
  } catch (err) {
    console.error('Error rendering product detail:', err);
    if (loadingState) loadingState.classList.add('hidden');
    if (notFoundState) notFoundState.classList.remove('hidden');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProductDetail);
} else {
  initProductDetail();
}
