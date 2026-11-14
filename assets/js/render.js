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

  // Use model if present, or variant/brand
  const modelDisplay = product.model ? `Model ${product.model}` : (product.variant || product.category);

  return `
    <article class="bg-white rounded-2xl border border-stone-200 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md hover:border-emerald-600/50 transition-all duration-200 group">
      <!-- Image Container -->
      <a href="product.html?sku=${product.sku}" class="relative h-56 bg-stone-50 overflow-hidden flex items-center justify-center p-4 block">
        <!-- Category Pill Top Right -->
        <span class="absolute top-3 right-3 bg-white/90 backdrop-blur-xs text-stone-700 text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full shadow-xs border border-stone-200/50">
          ${product.category}
        </span>
        
        <!-- Representative Image Badge Bottom Left -->
        <span class="absolute bottom-3 left-3 bg-white/95 text-stone-900 text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded shadow-xs border border-stone-200/50">
          Representative image
        </span>

        <img 
          src="${product.image}" 
          alt="${product.brand} ${product.short_name}" 
          class="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          onerror="this.src='assets/img/products/placeholder.webp'"
        >
      </a>

      <!-- Card Body -->
      <div class="p-5 flex-1 flex flex-col justify-between">
        <div>
          <!-- Brand & SKU Row -->
          <div class="flex items-center justify-between text-xs mb-1.5">
            <span class="font-bold uppercase tracking-wider text-stone-900">${product.brand}</span>
            <span class="font-mono text-stone-400 text-[11px]">${product.sku}</span>
          </div>

          <!-- Product Title -->
          <h3 class="text-sm font-bold text-stone-900 leading-snug line-clamp-2 mb-2" title="${product.name}">
            <a href="product.html?sku=${product.sku}" class="hover:text-green transition-colors">
              ${product.short_name}
            </a>
          </h3>

          <!-- Model -->
          <div class="text-xs text-stone-500 mb-3 truncate">
            ${modelDisplay}
          </div>
        </div>

        <div>
          <!-- Price on request & Details Row -->
          <div class="flex items-center justify-between pt-3 border-t border-stone-100 text-xs">
            <span class="font-semibold text-stone-700">Price on request</span>
            <a href="product.html?sku=${product.sku}" class="font-semibold text-emerald-900 hover:text-emerald-700 flex items-center gap-0.5">
              <span>Details</span>
              <span>↗</span>
            </a>
          </div>

          <!-- WhatsApp Enquiry Button -->
          <a 
            href="${whatsappUrl}" 
            target="_blank" 
            rel="noopener noreferrer" 
            class="mt-3 w-full bg-[#033D21] hover:bg-[#022B18] text-white text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs"
          >
            <svg class="w-4 h-4 text-emerald-300 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/>
            </svg>
            <span>WhatsApp enquiry</span>
          </a>
        </div>
      </div>
    </article>
  `;
}
