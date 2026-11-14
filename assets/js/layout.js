/**
 * Shared Layout Engine (Header, Footer, Floating WhatsApp, i18n & Navigation)
 * Whitefield Trading Co. L.L.C.
 */

import { WHATSAPP_NUMBER, PHONE, EMAIL, ADDRESS, SOCIAL } from './config.js';
import { en } from './i18n/en.js';

// Fallback category list (matches data/categories.json)
const FALLBACK_CATEGORIES = [
  { name: 'Audio', slug: 'audio' },
  { name: 'Laptops & Accessories', slug: 'laptops-accessories' },
  { name: 'Cameras', slug: 'cameras' },
  { name: 'Camera Accessories', slug: 'camera-accessories' },
  { name: 'Mobiles & Tablets', slug: 'mobiles-tablets' },
  { name: 'Mobile Accessories', slug: 'mobile-accessories' },
  { name: 'Wearables', slug: 'wearables' },
  { name: 'Gaming', slug: 'gaming' },
  { name: 'Home & Personal Care', slug: 'home-personal-care' },
  { name: 'Storage, Office & Software', slug: 'storage-office-software' }
];

/**
 * Format WhatsApp link with optional product pre-filled message
 * @param {Object|string} [product]
 * @returns {string}
 */
export function formatWhatsAppLink(product = null) {
  let message = 'Hello Whitefield Trading, I would like to enquire about your products.';
  if (product) {
    if (typeof product === 'object' && product.name && product.sku) {
      message = `Hello Whitefield Trading, I would like to enquire about ${product.name.trim()} (SKU: ${product.sku.trim()}).`;
    } else if (typeof product === 'string') {
      message = `Hello Whitefield Trading, I would like to enquire about ${product.trim()}.`;
    }
  }
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Escape HTML to prevent XSS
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

/**
 * Debounce helper function
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * Determine current page key
 * @returns {string} 'home' | 'products' | 'about' | 'contact'
 */
function getCurrentPageKey() {
  const path = window.location.pathname.toLowerCase();
  if (path.includes('products.html') || path.includes('product.html')) {
    return 'products';
  } else if (path.includes('about.html')) {
    return 'about';
  } else if (path.includes('contact.html')) {
    return 'contact';
  }
  return 'home';
}

/**
 * Social SVG Icons
 */
const ICONS = {
  search: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.93 11.93 0 0012.04 0C5.43 0 .07 5.37.07 11.98c0 2.11.55 4.17 1.6 5.99L0 24l6.21-1.63a11.94 11.94 0 005.83 1.51h.01c6.61 0 11.97-5.37 11.97-11.98 0-3.2-.12-6.22-3.5-8.42zm-8.48 18.36h-.01a9.92 9.92 0 01-5.06-1.39l-.36-.21-3.76.99 1-3.66-.23-.38a9.94 9.94 0 01-1.52-5.21c0-5.48 4.46-9.94 9.95-9.94 2.66 0 5.15 1.03 7.03 2.91 1.87 1.88 2.9 4.38 2.9 7.03 0 5.48-4.46 9.94-9.94 9.94zm5.45-7.44c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.52-.08-.15-.68-1.64-.93-2.25-.25-.59-.5-.51-.68-.52h-.58c-.2 0-.52.07-.8.38-.27.3-1.05 1.03-1.05 2.51s1.08 2.91 1.23 3.11c.15.2 2.12 3.24 5.14 4.54.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35z"/></svg>`,
  hamburger: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`,
  close: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
  arrowUp: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>`,
  instagram: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`,
  facebook: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>`,
  linkedin: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>`
};

/**
 * Render and Inject Header
 */
function renderHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const current = getCurrentPageKey();
  const waUrl = formatWhatsAppLink();

  header.innerHTML = `
    <!-- Top Utility Bar (Emergent #033D21 Deep Green Bar) -->
    <div class="site-topbar bg-[#033D21] text-white">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs sm:px-6 site-topbar-inner">
        <p class="tracking-wide text-white/85 topbar-tagline">
          Dubai-based supply · Trade enquiries welcome
        </p>
        <div class="flex items-center gap-4 topbar-contact">
          <a href="tel:${escapeHtml(PHONE)}" class="hidden sm:inline-flex items-center gap-1 text-white/80 hover:text-white topbar-link">
            <span>Tel:</span> <strong>${escapeHtml(PHONE)}</strong>
          </a>
          <span class="hidden sm:inline text-white/30 topbar-separator" aria-hidden="true">•</span>
          <a href="mailto:${escapeHtml(EMAIL)}" class="hidden md:inline-flex items-center gap-1 text-white/80 hover:text-white topbar-link">
            <span>Email:</span> <strong>${escapeHtml(EMAIL)}</strong>
          </a>
          <span class="hidden md:inline text-white/30 topbar-separator" aria-hidden="true">•</span>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="font-semibold text-[#F2C777] hover:text-white">
            WhatsApp <span class="hidden sm:inline">trade desk</span>
          </a>
        </div>
      </div>
    </div>

    <!-- Main Frosted Glass Navigation Bar -->
    <div class="site-nav-bar border-b border-[#033D21]/10 bg-white/95 shadow-sm backdrop-blur-xl">
      <div class="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:gap-8 site-nav-inner">
        <!-- Brand Logo matching Emergent -->
        <a href="index.html" class="shrink-0 site-logo" aria-label="${escapeHtml(en.companyName)} Home">
          <picture>
            <source srcset="assets/whitefield-logo.png 1x, assets/logo/logo-header.webp 2x" type="image/png">
            <img class="h-9 w-auto sm:h-11" src="assets/whitefield-logo.png" alt="${escapeHtml(en.companyName)}" width="1960" height="388">
          </picture>
        </a>

        <!-- Desktop Navigation Links -->
        <nav class="hidden items-center gap-6 lg:flex nav-desktop" aria-label="Primary Navigation">
          <ul class="flex items-center gap-6 nav-links" style="list-style: none; margin: 0; padding: 0;">
            <li><a href="index.html" class="text-sm font-semibold text-[#32483B] hover:text-[#033D21] transition-colors nav-link ${current === 'home' ? 'text-[#033D21] font-bold active' : ''}" ${current === 'home' ? 'aria-current="page"' : ''}>${escapeHtml(en.home)}</a></li>
            <li><a href="products.html" class="text-sm font-semibold text-[#32483B] hover:text-[#033D21] transition-colors nav-link ${current === 'products' ? 'text-[#033D21] font-bold active' : ''}" ${current === 'products' ? 'aria-current="page"' : ''}>${escapeHtml(en.products)}</a></li>
            <li><a href="about.html" class="text-sm font-semibold text-[#32483B] hover:text-[#033D21] transition-colors nav-link ${current === 'about' ? 'text-[#033D21] font-bold active' : ''}" ${current === 'about' ? 'aria-current="page"' : ''}>${escapeHtml(en.about)}</a></li>
            <li><a href="contact.html" class="text-sm font-semibold text-[#32483B] hover:text-[#033D21] transition-colors nav-link ${current === 'contact' ? 'text-[#033D21] font-bold active' : ''}" ${current === 'contact' ? 'aria-current="page"' : ''}>${escapeHtml(en.contact)}</a></li>
          </ul>
        </nav>

        <!-- Desktop Search Box (Pill shape with focus ring) -->
        <form action="products.html" method="GET" class="ms-auto hidden min-w-0 max-w-sm flex-1 items-center rounded-full border border-[#E5EBE7] bg-[#F9FBF9] px-4 focus-within:border-[#E0A950] focus-within:ring-2 focus-within:ring-[#E0A950]/20 sm:flex" role="search">
          <label for="header-search-input" class="visually-hidden">${escapeHtml(en.searchAriaLabel)}</label>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0 text-[#5C7065]"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input 
            type="search" 
            id="header-search-input" 
            name="q" 
            class="w-full bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-[#829087] text-[#0B1D14] header-search-input" 
            placeholder="${escapeHtml(en.searchPlaceholder)}"
            autocomplete="off"
            aria-label="${escapeHtml(en.searchAriaLabel)}"
          >
          <button type="submit" class="rounded-full p-1.5 text-[#033D21] hover:bg-[#E8F4EC] transition-colors" aria-label="${escapeHtml(en.searchButton)}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </button>
        </form>

        <!-- Header Actions: WhatsApp CTA pill & Mobile Toggles -->
        <div class="flex items-center gap-2 header-actions">
          <a href="${waUrl}" class="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#033D21] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#065B33] transition-colors header-wa-btn" target="_blank" rel="noopener noreferrer">
            ${ICONS.whatsapp}
            <span>${escapeHtml(en.whatsappEnquiry)}</span>
          </a>

          <!-- Mobile Direct WhatsApp Icon Link -->
          <a href="${waUrl}" class="header-icon-btn mobile-wa-link sm:hidden rounded-full p-2 text-[#25D366] hover:bg-[#E8F4EC]" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(en.whatsappDirectChat)}">
            ${ICONS.whatsapp}
          </a>

          <!-- Accessible Hamburger Toggle Button -->
          <button type="button" class="nav-toggle ms-auto rounded-lg p-2 text-[#033D21] hover:bg-[#E8F4EC] lg:hidden" aria-expanded="false" aria-controls="mobile-drawer" aria-label="${escapeHtml(en.toggleMenu)}">
            <span class="nav-toggle-icon nav-toggle-open">${ICONS.hamburger}</span>
            <span class="nav-toggle-icon nav-toggle-close" style="display: none;">${ICONS.close}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Expandable Search Bar -->
    <div id="mobile-search-bar" class="mobile-search-bar" style="display: none;">
      <div class="container">
        <form action="products.html" method="GET" class="mobile-search-form" role="search">
          <input 
            type="search" 
            name="q" 
            class="mobile-search-input" 
            placeholder="${escapeHtml(en.searchPlaceholder)}"
            aria-label="${escapeHtml(en.searchAriaLabel)}"
          >
          <button type="submit" class="btn btn-primary btn-sm" aria-label="${escapeHtml(en.searchButton)}">
            ${ICONS.search}
          </button>
        </form>
      </div>
    </div>

    <!-- Mobile Drawer Overlay & Menu -->
    <div id="mobile-drawer-backdrop" class="mobile-drawer-backdrop"></div>
    <div id="mobile-drawer" class="mobile-drawer" role="dialog" aria-modal="true" aria-label="${escapeHtml(en.toggleMenu)}">
      <div class="mobile-drawer-header">
        <span class="site-logo">
          <img src="assets/logo/symbol-gold.webp" alt="" width="36" height="26" aria-hidden="true">
          <span>Whitefield</span>
        </span>
        <button type="button" class="mobile-drawer-close" aria-label="${escapeHtml(en.closeMenu)}">
          ${ICONS.close}
        </button>
      </div>

      <div class="mobile-drawer-body">
        <nav class="mobile-nav" aria-label="Mobile Navigation">
          <ul class="mobile-nav-links">
            <li><a href="index.html" class="mobile-nav-link ${current === 'home' ? 'active' : ''}" ${current === 'home' ? 'aria-current="page"' : ''}>${escapeHtml(en.home)}</a></li>
            <li><a href="products.html" class="mobile-nav-link ${current === 'products' ? 'active' : ''}" ${current === 'products' ? 'aria-current="page"' : ''}>${escapeHtml(en.products)}</a></li>
            <li><a href="about.html" class="mobile-nav-link ${current === 'about' ? 'active' : ''}" ${current === 'about' ? 'aria-current="page"' : ''}>${escapeHtml(en.about)}</a></li>
            <li><a href="contact.html" class="mobile-nav-link ${current === 'contact' ? 'active' : ''}" ${current === 'contact' ? 'aria-current="page"' : ''}>${escapeHtml(en.contact)}</a></li>
          </ul>
        </nav>

        <div class="mobile-drawer-cta">
          <a href="${waUrl}" class="btn btn-whatsapp btn-block" target="_blank" rel="noopener noreferrer">
            ${ICONS.whatsapp}
            <span>${escapeHtml(en.whatsappDirectChat)}</span>
          </a>
        </div>

        <div class="mobile-drawer-footer">
          <p class="text-xs text-muted">
            <strong>${escapeHtml(en.phoneLabel)}:</strong> ${escapeHtml(PHONE)}<br>
            <strong>${escapeHtml(en.emailLabel)}:</strong> ${escapeHtml(EMAIL)}
          </p>
        </div>
      </div>
    </div>
  `;

  setupHeaderInteractions();
}

/**
 * Setup mobile drawer menu, focus trap & search expander
 */
function setupHeaderInteractions() {
  const navToggle = document.querySelector('.nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('mobile-drawer-backdrop');
  const closeBtn = document.querySelector('.mobile-drawer-close');
  const openIcon = document.querySelector('.nav-toggle-open');
  const closeIcon = document.querySelector('.nav-toggle-close');

  const searchToggle = document.querySelector('.mobile-search-toggle');
  const mobileSearchBar = document.getElementById('mobile-search-bar');

  // Mobile search toggle
  if (searchToggle && mobileSearchBar) {
    searchToggle.addEventListener('click', () => {
      const isVisible = mobileSearchBar.style.display === 'block';
      mobileSearchBar.style.display = isVisible ? 'none' : 'block';
      searchToggle.setAttribute('aria-expanded', String(!isVisible));
      if (!isVisible) {
        const input = mobileSearchBar.querySelector('input');
        if (input) input.focus();
      }
    });
  }

  // Drawer open / close logic
  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('open');
    if (backdrop) backdrop.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    if (openIcon) openIcon.style.display = 'none';
    if (closeIcon) closeIcon.style.display = 'block';
    document.body.classList.add('menu-open');

    // Focus trap
    const focusable = drawer.querySelectorAll('a, button, input');
    if (focusable.length > 0) {
      focusable[0].focus();
    }
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    if (openIcon) openIcon.style.display = 'block';
    if (closeIcon) closeIcon.style.display = 'none';
    document.body.classList.remove('menu-open');
    navToggle.focus();
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = drawer && drawer.classList.contains('open');
      if (isOpen) closeDrawer();
      else openDrawer();
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  // Close on Esc key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) {
      closeDrawer();
    }
  });

  // Focus trap inside drawer
  if (drawer) {
    drawer.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const focusable = Array.from(drawer.querySelectorAll('a, button, input')).filter(el => !el.disabled);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }
}

/**
 * Render and Inject Footer
 */
async function renderFooter() {
  const footer = document.getElementById('site-footer');
  if (!footer) return;

  // Attempt to fetch categories or use fallback
  let categories = FALLBACK_CATEGORIES;
  try {
    const res = await fetch('data/categories.json');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        categories = data;
      }
    }
  } catch (err) {
    // Keep fallback list
  }

  const currentYear = new Date().getFullYear();
  const waUrl = formatWhatsAppLink();

  const categoryLinksHtml = categories
    .map(c => `<li><a href="products.html?category=${encodeURIComponent(c.slug)}" class="footer-link">${escapeHtml(c.name)}</a></li>`)
    .join('');

  footer.innerHTML = `
    <div class="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
      <!-- Column 1: Brand & Bio -->
      <div class="footer-col footer-col-brand lg:col-span-1">
        <div class="mb-5">
          <picture>
            <source srcset="assets/logo/logo-footer.webp 1x, assets/logo/logo-footer@2x.webp 2x" type="image/webp">
            <img src="assets/logo/logo-footer.png" srcset="assets/logo/logo-footer@2x.png 2x" alt="${escapeHtml(en.companyName)}" width="200" height="39" class="h-10 w-auto">
          </picture>
        </div>
        <p class="max-w-xs text-sm leading-6 text-white/75 footer-blurb">
          A Dubai-based trading and distribution partner for consumer electronics and accessories.
        </p>
        
        <!-- Social Links -->
        <div class="mt-5 footer-social-wrap">
          <ul class="flex items-center gap-3 social-links" aria-label="Social Media Links" style="list-style: none; margin: 0; padding: 0;">
            <li>
              <a href="${escapeHtml(SOCIAL.instagram)}" class="text-white/70 hover:text-[#F2C777] transition-colors social-link" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                ${ICONS.instagram}
              </a>
            </li>
            <li>
              <a href="${escapeHtml(SOCIAL.facebook)}" class="text-white/70 hover:text-[#F2C777] transition-colors social-link" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                ${ICONS.facebook}
              </a>
            </li>
            <li>
              <a href="${escapeHtml(SOCIAL.linkedin)}" class="text-white/70 hover:text-[#F2C777] transition-colors social-link" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                ${ICONS.linkedin}
              </a>
            </li>
            <li>
              <a href="${waUrl}" class="text-white/70 hover:text-[#F2C777] transition-colors social-link social-link-wa" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                ${ICONS.whatsapp}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <!-- Column 2: Quick Links (Explore) -->
      <div class="footer-col footer-col-info">
        <h3 class="mb-4 font-heading text-lg font-semibold text-white">${escapeHtml(en.quickLinksTitle || 'Explore')}</h3>
        <ul class="space-y-2 text-sm text-white/75 footer-links" style="list-style: none; margin: 0; padding: 0;">
          <li><a href="index.html" class="hover:text-[#F2C777] transition-colors footer-link">${escapeHtml(en.home)}</a></li>
          <li><a href="products.html" class="hover:text-[#F2C777] transition-colors footer-link">${escapeHtml(en.products)}</a></li>
          <li><a href="about.html" class="hover:text-[#F2C777] transition-colors footer-link">${escapeHtml(en.about)}</a></li>
          <li><a href="contact.html" class="hover:text-[#F2C777] transition-colors footer-link">${escapeHtml(en.contact)}</a></li>
          <li><a href="sitemap.xml" class="hover:text-[#F2C777] transition-colors footer-link">Sitemap</a></li>
        </ul>
      </div>

      <!-- Column 3: 10 Product Categories -->
      <div class="footer-col footer-col-cats">
        <h3 class="mb-4 font-heading text-lg font-semibold text-white">${escapeHtml(en.categoriesTitle || 'Categories')}</h3>
        <ul class="grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-white/75 footer-category-grid" style="list-style: none; margin: 0; padding: 0;">
          ${categoryLinksHtml}
        </ul>
      </div>

      <!-- Column 4: Trade enquiries & Contact -->
      <div class="footer-col footer-col-contact">
        <h3 class="mb-4 font-heading text-lg font-semibold text-white">Trade enquiries</h3>
        <address class="space-y-3 text-sm not-italic text-white/75 footer-address">
          <p>Dubai, United Arab Emirates</p>
          <p><a href="tel:${escapeHtml(PHONE)}" class="hover:text-[#F2C777] transition-colors text-white/80">${escapeHtml(PHONE)}</a></p>
          <a href="mailto:${escapeHtml(EMAIL)}" class="block hover:text-[#F2C777] transition-colors text-white/80">${escapeHtml(EMAIL)}</a>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="mt-2 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 font-semibold text-white hover:bg-[#20BD5A] transition-colors">
            ${ICONS.whatsapp}
            <span>WhatsApp us</span>
          </a>
        </address>
      </div>
    </div>

    <!-- Footer Bottom Bar -->
    <div class="border-t border-white/15">
      <div class="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-white/60 sm:px-6 sm:flex-row sm:items-center sm:justify-between footer-bottom-bar">
        <p>&copy; ${currentYear} ${escapeHtml(en.copyright)}</p>
        <div class="flex items-center gap-4 footer-bottom-end">
          <span class="text-white/60">${escapeHtml(en.privateNotice)}</span>
          <button type="button" class="back-to-top text-white/60 hover:text-white" aria-label="${escapeHtml(en.backToTop)}">
            <span>${escapeHtml(en.backToTop)}</span>
          </button>
        </div>
      </div>
    </div>
  `;

  // Back to top scroll listener
  const backToTopBtn = footer.querySelector('.back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/**
 * Render Floating WhatsApp Button
 */
function renderFloatingWhatsApp() {
  // Prevent duplicate insertion
  if (document.getElementById('floating-whatsapp-btn')) return;

  const waUrl = formatWhatsAppLink();
  const floatingBtn = document.createElement('a');
  floatingBtn.id = 'floating-whatsapp-btn';
  floatingBtn.className = 'floating-whatsapp';
  floatingBtn.href = waUrl;
  floatingBtn.target = '_blank';
  floatingBtn.rel = 'noopener noreferrer';
  floatingBtn.setAttribute('aria-label', en.floatingWhatsappAria);
  floatingBtn.innerHTML = `
    <span class="floating-whatsapp-icon">${ICONS.whatsapp}</span>
    <span class="floating-whatsapp-tooltip">${escapeHtml(en.whatsappDirectChat)}</span>
  `;

  document.body.appendChild(floatingBtn);
}

/**
 * Initialize Layout on DOM Ready
 */
export function initLayout() {
  renderHeader();
  renderFooter();
  // Floating WhatsApp button removed to match clean Emergent preview layout
}

// Auto-run if script is loaded in browser
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLayout);
  } else {
    initLayout();
  }
}

export default {
  initLayout,
  formatWhatsAppLink,
  escapeHtml,
  debounce
};
