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

  // Section 3: Shop by Category (Photographic cards with dark green overlay matching Emergent)
  renderCategoryTiles() {
    const grid = document.getElementById('category-tiles-grid');
    if (!grid) return;

    const CAT_IMAGE_MAP = {
      'audio': 'assets/img/categories/audio.webp',
      'cameras': 'assets/img/categories/cameras-imaging.webp',
      'camera-accessories': 'assets/img/categories/cameras-imaging.webp',
      'laptops-accessories': 'assets/img/categories/computing.webp',
      'gaming': 'assets/img/categories/gaming.webp',
      'mobiles-tablets': 'assets/img/categories/mobile.webp',
      'mobile-accessories': 'assets/img/categories/mobile-accessories.webp',
      'wearables': 'assets/img/categories/wearables.webp',
      'home-personal-care': 'assets/img/categories/home-personal-care.webp',
      'storage-office-software': 'assets/img/categories/storage.webp'
    };

    const tilesHtml = this.categories.map((c) => {
      const catImg = CAT_IMAGE_MAP[c.slug] || 'assets/img/categories/audio.webp';
      return `
        <a href="products.html?category=${encodeURIComponent(c.slug)}" class="group relative min-h-[140px] sm:min-h-[160px] overflow-hidden rounded-2xl bg-[#033D21] transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg category-tile block" aria-label="${escapeHtml(c.name)} category">
          <img 
            src="${catImg}" 
            alt="${escapeHtml(c.name)}" 
            loading="lazy" 
            width="700" 
            height="525" 
            class="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            data-category="${escapeHtml(c.slug)}"
          >
          <div class="absolute inset-0 bg-[#022413]/50 transition-opacity group-hover:bg-[#022413]/40"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-[#022413]/90 via-[#022413]/25 to-transparent"></div>
          <div class="absolute bottom-4 start-4 z-10">
            <span class="block font-heading text-lg font-bold text-white tracking-tight sm:text-xl leading-snug">
              ${escapeHtml(c.name)}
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
  const startHome = () => {
    const home = new HomeApp();
    home.init();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startHome);
  } else {
    startHome();
  }
}
