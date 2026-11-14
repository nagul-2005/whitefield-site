/**
 * Homepage Dynamic Controller
 * Whitefield Trading Co. L.L.C.
 */

import { renderProductCard } from './render.js';
import { setupImageFallback } from './utils.js';
import { escapeHtml, formatWhatsAppLink } from './layout.js';
import { WHATSAPP_NUMBER, PHONE, EMAIL } from './config.js';

// Category Inline SVGs for the 10 unified categories
const CATEGORY_SVGS = {
  audio: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>`,
  'laptops-accessories': `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"></rect><line x1="2" y1="20" x2="22" y2="20"></line></svg>`,
  cameras: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>`,
  'camera-accessories': `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
  'mobiles-tablets': `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>`,
  'mobile-accessories': `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v8M7 6l5-4 5 4M12 14v8M17 18l-5 4-5-4"></path></svg>`,
  wearables: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"></circle><polyline points="12 9 12 12 13.5 13.5"></polyline><path d="M16.51 17.35l-.35 3.83a2 2 0 0 1-2 1.82H9.83a2 2 0 0 1-2-1.82l-.35-3.83m.01-10.7l.35-3.83A2 2 0 0 1 9.83 1h4.35a2 2 0 0 1 2 1.82l.35 3.83"></path></svg>`,
  gaming: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="6"></rect><line x1="6" y1="12" x2="10" y2="12"></line><line x1="8" y1="10" x2="8" y2="14"></line><line x1="15" y1="13" x2="15.01" y2="13"></line><line x1="18" y1="11" x2="18.01" y2="11"></line></svg>`,
  'home-personal-care': `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`,
  'storage-office-software': `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>`
};

class HomeApp {
  constructor() {
    this.products = [];
    this.categories = [];
    this.brands = [];
  }

  async init() {
    try {
      const [prodRes, catRes, brandRes] = await Promise.all([
        fetch('data/products.json'),
        fetch('data/categories.json'),
        fetch('data/brands.json')
      ]);

      if (!prodRes.ok) throw new Error('Failed to load products.json');

      this.products = await prodRes.json();
      this.categories = catRes.ok ? await catRes.json() : [];
      this.brands = brandRes.ok ? await brandRes.json() : [];

      this.renderStats();
      this.renderBrandsStrip();
      this.renderCategoryTiles();
      this.renderFeaturedProducts();
      this.setupDynamicLinks();
    } catch (err) {
      console.error('Home initialization error:', err);
    }
  }

  // Set dynamic links from config.js
  setupDynamicLinks() {
    const heroWa = document.getElementById('hero-whatsapp-btn');
    if (heroWa) heroWa.href = formatWhatsAppLink();

    const ctaWa = document.getElementById('cta-whatsapp-btn');
    if (ctaWa) ctaWa.href = formatWhatsAppLink();

    const ctaPhone = document.getElementById('cta-phone-btn');
    if (ctaPhone) {
      const cleanPhone = PHONE.replace(/[^\d+]/g, '');
      ctaPhone.href = `tel:${cleanPhone}`;
    }

    const ctaEmail = document.getElementById('cta-email-btn');
    if (ctaEmail) {
      ctaEmail.href = `mailto:${EMAIL}`;
    }

    const viewAllCount = document.getElementById('view-all-count');
    if (viewAllCount) {
      viewAllCount.textContent = `${this.products.length}`;
    }
  }

  // Section: Stats row computed dynamically from data
  renderStats() {
    const prodCountEl = document.getElementById('stat-products-count');
    const brandCountEl = document.getElementById('stat-brands-count');
    const catCountEl = document.getElementById('stat-categories-count');

    if (prodCountEl) prodCountEl.textContent = `${this.products.length}`;
    if (brandCountEl) brandCountEl.textContent = `${this.brands.length}`;
    if (catCountEl) catCountEl.textContent = `${this.categories.length}`;
  }

  // Section 2: Featured Brands wordmark strip matching Emergent
  renderBrandsStrip() {
    const container = document.getElementById('brands-strip-container');
    if (!container) return;

    // Clean wordmark pills matching Emergent
    const chipsHtml = this.brands.map(b => `
      <a href="products.html?brand=${encodeURIComponent(b.name)}" class="inline-flex items-center rounded-full border border-[#E5EBE7] bg-[#F9FBF9] px-4 py-2 text-sm font-semibold text-[#4B6154] hover:border-[#033D21] hover:bg-white hover:text-[#033D21] transition-all shadow-2xs shrink-0" title="View ${escapeHtml(b.name)} products (${b.count})">
        ${escapeHtml(b.name)}
      </a>
    `).join('');

    container.innerHTML = chipsHtml;
  }

  // Section 3: Shop by Category (10 clean white cards with SVG icons matching Emergent)
  renderCategoryTiles() {
    const grid = document.getElementById('category-tiles-grid');
    if (!grid) return;

    const CATEGORY_ICONS = {
      'audio': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
      'laptops-accessories': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>`,
      'cameras': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
      'camera-accessories': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m14.31 8 5.74 9.94M9.69 8h11.48M7.38 12l5.74-9.94M9.69 16 3.95 6.06M14.31 16H2.83M16.62 12l-5.74 9.94"/></svg>`,
      'mobiles-tablets': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
      'mobile-accessories': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/></svg>`,
      'wearables': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><polyline points="12 9 12 12 13.5 13.5"/><path d="M16.51 17.35l-.35 3.83a2 2 0 0 1-2 1.82H9.83a2 2 0 0 1-2-1.82l-.35-3.83m.01-10.7l.35-3.83A2 2 0 0 1 9.83 1h4.35a2 2 0 0 1 2 1.82l.35 3.83"/></svg>`,
      'gaming': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="2"/></svg>`,
      'home-personal-care': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
      'storage-office-software': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>`
    };

    const tilesHtml = this.categories.map((c) => {
      const iconSvg = CATEGORY_ICONS[c.slug] || CATEGORY_ICONS['audio'];
      return `
        <a href="products.html?category=${encodeURIComponent(c.slug)}" class="group flex flex-col justify-between rounded-2xl border border-[#E5EBE7] bg-white p-5 hover:border-[#E0A950] hover:shadow-md transition-all duration-200 hover:-translate-y-1 category-tile">
          <div class="flex items-center justify-between mb-4">
            <div class="h-11 w-11 rounded-xl bg-[#E8F4EC] text-[#033D21] flex items-center justify-center group-hover:bg-[#E0A950]/20 group-hover:text-[#7A5316] transition-colors">
              ${iconSvg}
            </div>
            <span class="rounded-full bg-[#F5EDE0] px-2.5 py-1 text-[11px] font-bold text-[#7A5316] uppercase tracking-wide">
              ${c.count} items
            </span>
          </div>
          <div>
            <h3 class="font-heading text-base font-semibold text-[#0B1D14] group-hover:text-[#033D21] transition-colors leading-snug">
              ${escapeHtml(c.name)}
            </h3>
            <span class="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#033D21] group-hover:text-[#7A5316] transition-colors">
              View department
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </span>
          </div>
        </a>
      `;
    }).join('');

    grid.innerHTML = tilesHtml;
  }

  // Section 4: Featured Products (where featured=true)
  renderFeaturedProducts() {
    const grid = document.getElementById('featured-products-grid');
    if (!grid) return;

    const featuredItems = this.products.filter(p => p.featured === true);
    grid.innerHTML = featuredItems.map(renderProductCard).join('');

    // Attach image fallbacks
    grid.querySelectorAll('img[data-category]').forEach(img => {
      setupImageFallback(img, img.dataset.category);
    });
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const home = new HomeApp();
    home.init();
  });
}
