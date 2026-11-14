/**
 * Product Card & Component Renderer
 * Whitefield Trading Co. L.L.C.
 */
import { WHATSAPP_NUMBER } from './config.js';

export function renderProductCard(product) {
  const whatsappMsg = encodeURIComponent(
    `Hello Whitefield Trading, I'd like to enquire about ${product.name} (SKU: ${product.sku}). Please share price and availability.`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMsg}`;

  // Model display
  const modelDisplay = product.model ? `Model ${product.model}` : (product.variant || product.category);

  // If product is Audio or lacks photography, ensure clean high-res photo
  let imgSrc = product.image;
  if (!imgSrc || imgSrc.includes('placeholder') || imgSrc.includes('cat-')) {
    imgSrc = 'assets/img/categories/audio.webp';
  }

  return `
    <article class="product-card" style="background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 18px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 1px 3px rgba(0,0,0,0.04); position: relative;">
      <!-- Image Container (Dark Background matching Emergent) -->
      <a href="product.html?sku=${product.sku}" class="product-img-box" style="position: relative; height: 230px; background-color: #0A0A0A; border-top-left-radius: 17px; border-top-right-radius: 17px; overflow: hidden; display: flex; align-items: center; justify-content: center; padding: 16px; text-decoration: none;">
        
        <!-- Category Pill Top Right -->
        <span class="product-cat-badge" style="position: absolute; top: 12px; right: 12px; background-color: #FFFFFF; color: #14201A; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; padding: 3px 10px; border-radius: 9999px; z-index: 10; box-shadow: 0 1px 4px rgba(0,0,0,0.2); line-height: 1.2;">
          ${product.category}
        </span>
        
        <!-- Representative Image Badge Bottom Left -->
        <span class="product-rep-badge" style="position: absolute; bottom: 12px; left: 12px; background-color: #FFFFFF; color: #14201A; font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; padding: 3px 8px; border-radius: 4px; z-index: 10; box-shadow: 0 1px 4px rgba(0,0,0,0.2); line-height: 1.2;">
          REPRESENTATIVE IMAGE
        </span>

        <img 
          src="${imgSrc}" 
          alt="${product.brand} ${product.short_name}" 
          class="product-img"
          style="width: 100%; height: 100%; object-fit: contain; max-height: 190px;"
          loading="lazy"
          onerror="this.src='assets/img/categories/audio.webp'"
        >
      </a>

      <!-- Card Body -->
      <div class="product-body" style="padding: 20px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <!-- Brand & SKU Row -->
          <div class="product-brand-row" style="display: flex; align-items: center; justify-content: space-between; font-size: 12px; margin-bottom: 6px;">
            <span class="product-brand" style="font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #14201A;">${product.brand}</span>
            <span class="product-sku" style="font-family: ui-monospace, monospace; color: #9CA3AF; font-size: 11px;">${product.sku}</span>
          </div>

          <!-- Product Title (Clamped 2 lines) -->
          <h3 class="product-title" style="font-size: 15px; font-weight: 700; line-height: 1.35; color: #14201A; margin: 6px 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 40px;" title="${product.name}">
            <a href="product.html?sku=${product.sku}" style="color: inherit; text-decoration: none;">
              ${product.short_name}
            </a>
          </h3>

          <!-- Model -->
          <div class="product-model" style="font-size: 12px; color: #6B7280; margin-bottom: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ${modelDisplay}
          </div>
        </div>

        <div>
          <!-- Price on request & Details Row -->
          <div class="product-price-row" style="display: flex; align-items: center; justify-content: space-between; padding-top: 12px; border-top: 1px solid #F3F4F6; margin-bottom: 12px; font-size: 13px;">
            <span class="product-price" style="font-weight: 600; color: #374151;">Price on request</span>
            <a href="product.html?sku=${product.sku}" class="product-details-link" style="font-weight: 600; color: #033D21; display: inline-flex; align-items: center; gap: 3px; text-decoration: none;">
              <span>Details</span>
              <span>↗</span>
            </a>
          </div>

          <!-- WhatsApp Enquiry Button (Solid Green Pill) -->
          <a 
            href="${whatsappUrl}" 
            target="_blank" 
            rel="noopener noreferrer" 
            class="product-whatsapp-btn"
            style="width: 100%; background-color: #033D21; color: #FFFFFF; font-size: 13px; font-weight: 600; padding: 11px 16px; border-radius: 12px; display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; border: none; box-shadow: 0 1px 3px rgba(3,61,33,0.2); transition: background-color 0.15s ease;"
          >
            <svg style="width: 16px; height: 16px; fill: currentColor; flex-shrink: 0;" viewBox="0 0 24 24">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/>
            </svg>
            <span style="color: #FFFFFF !important;">WhatsApp enquiry</span>
          </a>
        </div>
      </div>
    </article>
  `;
}
