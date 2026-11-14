/**
 * Shared Layout Engine (Header, Footer, Floating WhatsApp, Search)
 * Whitefield Trading Co. L.L.C.
 */
import { SITE_NAME, PHONE, EMAIL, ADDRESS, WHATSAPP_NUMBER, SOCIAL } from './config.js';

export function renderHeader() {
  const headerContainer = document.getElementById('site-header');
  if (!headerContainer) return;

  const currentPath = window.location.pathname.toLowerCase();
  const isHome = currentPath.endsWith('index.html') || currentPath.endsWith('/') || currentPath === '';
  const isProducts = currentPath.includes('products.html') || currentPath.includes('product.html');
  const isAbout = currentPath.includes('about.html');
  const isContact = currentPath.includes('contact.html');

  headerContainer.innerHTML = `
    <!-- Top Utility Bar -->
    <div style="background-color: var(--green); color: #D1FAE5; font-size: 0.75rem; padding: 0.35rem 1rem;">
      <div class="container flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span>Dubai-based supply · Trade enquiries welcome</span>
        </div>
        <div class="flex items-center gap-4">
          <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener noreferrer" class="hover:text-white flex items-center gap-1.5 transition-colors">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>
            <span>WhatsApp trade desk</span>
          </a>
        </div>
      </div>
    </div>

    <!-- Main Navigation Bar -->
    <header class="bg-white border-b border-stone-200 sticky top-0 z-40">
      <div class="container flex items-center justify-between py-3 gap-4">
        <!-- Logo -->
        <a href="index.html" class="flex items-center gap-2 flex-shrink-0" aria-label="Whitefield Trading Home">
          <img src="assets/whitefield-logo.png" alt="Whitefield Trading Co. L.L.C." style="height: 44px; width: auto; object-fit: contain;">
        </a>

        <!-- Desktop Navigation -->
        <nav class="hidden md:flex items-center gap-8" aria-label="Main Navigation">
          <a href="index.html" class="text-sm font-semibold transition-colors ${isHome ? 'text-green border-b-2 border-gold pb-1' : 'text-stone-700 hover:text-green'}">Home</a>
          <a href="products.html" class="text-sm font-semibold transition-colors ${isProducts ? 'text-green border-b-2 border-gold pb-1' : 'text-stone-700 hover:text-green'}">Products</a>
          <a href="about.html" class="text-sm font-semibold transition-colors ${isAbout ? 'text-green border-b-2 border-gold pb-1' : 'text-stone-700 hover:text-green'}">About us</a>
          <a href="contact.html" class="text-sm font-semibold transition-colors ${isContact ? 'text-green border-b-2 border-gold pb-1' : 'text-stone-700 hover:text-green'}">Contact</a>
        </nav>

        <!-- Right Side: Search and Switcher -->
        <div class="flex items-center gap-3 flex-1 md:flex-initial justify-end">
          <!-- Search Bar Container -->
          <div class="relative w-full max-w-xs hidden sm:block">
            <form action="products.html" method="GET" class="relative">
              <input 
                type="search" 
                name="q" 
                id="global-search-input"
                placeholder="Search by product, model or SKU" 
                autocomplete="off"
                class="w-full bg-stone-50 border border-stone-200 rounded-full py-2 pl-4 pr-10 text-xs text-stone-900 focus:bg-white focus:outline-none focus:border-green"
              >
              <button type="submit" class="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-green p-1" aria-label="Submit search">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </button>
            </form>
            <!-- Live Suggestions Dropdown -->
            <div id="live-search-results" class="hidden absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-stone-200 overflow-hidden z-50"></div>
          </div>

          <!-- Arabic Switcher -->
          <button id="lang-switch-btn" class="text-xs font-bold text-stone-700 hover:text-green px-2 py-1.5 rounded transition-colors" title="Bilingual Arabic / English toggle">
            العربية
          </button>

          <!-- WhatsApp Enquiry Button on Desktop -->
          <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener noreferrer" class="hidden lg:inline-flex items-center gap-2 bg-[#033D21] hover:bg-[#022B18] text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>
            <span>WhatsApp Enquiry</span>
          </a>

          <!-- Mobile Menu Button -->
          <button id="mobile-menu-toggle" class="md:hidden p-2 text-stone-700 hover:text-green" aria-label="Toggle Navigation Menu">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
          </button>
        </div>
      </div>

      <!-- Mobile Search Field -->
      <div class="sm:hidden px-4 pb-3">
        <form action="products.html" method="GET" class="relative">
          <input 
            type="search" 
            name="q" 
            placeholder="Search by product, model or SKU" 
            class="w-full bg-stone-50 border border-stone-200 rounded-full py-2 pl-4 pr-10 text-xs text-stone-900 focus:bg-white focus:outline-none focus:border-green"
          >
          <button type="submit" class="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 p-1" aria-label="Search">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </button>
        </form>
      </div>

      <!-- Mobile Drawer -->
      <div id="mobile-drawer" class="hidden md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
        <div class="bg-white w-4/5 max-w-sm h-full p-6 flex flex-col justify-between shadow-2xl">
          <div>
            <div class="flex items-center justify-between pb-4 border-b border-stone-200 mb-6">
              <span class="font-bold text-sm text-stone-900">Navigation</span>
              <button id="mobile-drawer-close" class="text-stone-500 hover:text-stone-900 p-2" aria-label="Close menu">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <div class="flex flex-col gap-4 text-base font-semibold">
              <a href="index.html" class="${isHome ? 'text-green' : 'text-stone-800'}">Home</a>
              <a href="products.html" class="${isProducts ? 'text-green' : 'text-stone-800'}">Products</a>
              <a href="about.html" class="${isAbout ? 'text-green' : 'text-stone-800'}">About us</a>
              <a href="contact.html" class="${isContact ? 'text-green' : 'text-stone-800'}">Contact</a>
            </div>
          </div>
          <div class="pt-6 border-t border-stone-200">
            <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp w-full mb-3 text-xs">
              WhatsApp Trade Desk
            </a>
            <div class="text-xs text-stone-500 text-center">
              Dubai, United Arab Emirates
            </div>
          </div>
        </div>
      </div>
    </header>
  `;

  // Attach search suggestions and drawer logic
  initLiveSearch();
  initMobileDrawer();
}

export function renderFooter() {
  const footerContainer = document.getElementById('site-footer');
  if (!footerContainer) return;

  footerContainer.innerHTML = `
    <footer style="background-color: var(--green); color: #E7E5E4; border-top: 1px solid #064E3B; margin-top: auto;" class="pt-16 pb-12">
      <div class="container">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <!-- Col 1: Brand Info -->
          <div>
            <div class="mb-4">
              <img src="assets/whitefield-logo.png" alt="Whitefield Trading Co. L.L.C." style="height: 48px; width: auto; filter: brightness(0) invert(1);">
            </div>
            <p class="text-xs text-emerald-100/80 leading-relaxed mb-6">
              A Dubai-based trading and distribution partner for consumer electronics and accessories. Sourcing direct stock for regional retailers, corporate accounts, and export trade.
            </p>
            <div class="text-xs text-emerald-200 font-medium">
              Al Tannak Building 185, Shop No. 1<br>
              Freej Al Murar, Deira, Dubai, UAE
            </div>
          </div>

          <!-- Col 2: Quick Links -->
          <div>
            <h4 class="text-white text-xs font-bold uppercase tracking-wider mb-4">Quick Links</h4>
            <ul class="flex flex-col gap-2.5 text-xs text-emerald-100/80">
              <li><a href="index.html" class="hover:text-gold transition-colors">Home</a></li>
              <li><a href="products.html" class="hover:text-gold transition-colors">Products Catalogue</a></li>
              <li><a href="about.html" class="hover:text-gold transition-colors">About Us</a></li>
              <li><a href="contact.html" class="hover:text-gold transition-colors">Contact Us</a></li>
              <li><a href="contact.html?type=quote" class="hover:text-gold transition-colors">Request a Formal Quote</a></li>
            </ul>
          </div>

          <!-- Col 3: Product Categories -->
          <div>
            <h4 class="text-white text-xs font-bold uppercase tracking-wider mb-4">Product Categories</h4>
            <ul class="flex flex-col gap-2.5 text-xs text-emerald-100/80">
              <li><a href="products.html?category=audio" class="hover:text-gold transition-colors">Audio</a></li>
              <li><a href="products.html?category=laptops-accessories" class="hover:text-gold transition-colors">Laptops & Accessories</a></li>
              <li><a href="products.html?category=cameras" class="hover:text-gold transition-colors">Cameras & Imaging</a></li>
              <li><a href="products.html?category=mobiles-tablets" class="hover:text-gold transition-colors">Mobiles & Tablets</a></li>
              <li><a href="products.html?category=gaming" class="hover:text-gold transition-colors">Gaming & Consoles</a></li>
              <li><a href="products.html?category=wearables" class="hover:text-gold transition-colors">Wearables</a></li>
            </ul>
          </div>

          <!-- Col 4: Trade Enquiries -->
          <div>
            <h4 class="text-white text-xs font-bold uppercase tracking-wider mb-4">Trade Enquiries</h4>
            <p class="text-xs text-emerald-100/80 mb-3">
              Dubai, United Arab Emirates<br>
              Trading Desk: <a href="tel:${PHONE}" class="hover:text-gold">${PHONE}</a><br>
              Email: <a href="mailto:${EMAIL}" class="hover:text-gold">${EMAIL}</a>
            </p>
            <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener noreferrer" class="btn btn-primary w-full text-xs font-bold mt-2">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>
              <span>WhatsApp us</span>
            </a>
          </div>
        </div>

        <!-- Footer Bottom Bar -->
        <div class="border-t border-emerald-900/80 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-emerald-200/60 gap-4">
          <div>
            © 2026 Whitefield Trading Co. L.L.C. All rights reserved. Prices on request.
          </div>
          <div class="flex items-center gap-6">
            <span>Wholesale & distribution enquiries welcome</span>
            <button onclick="window.scrollTo({top: 0, behavior: 'smooth'})" class="hover:text-gold flex items-center gap-1 transition-colors">
              <span>Back to top</span>
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  `;
}

export function renderFloatingWhatsApp() {
  if (document.getElementById('floating-whatsapp-btn')) return;

  const btn = document.createElement('a');
  btn.id = 'floating-whatsapp-btn';
  btn.href = `https://wa.me/${WHATSAPP_NUMBER}`;
  btn.target = '_blank';
  btn.rel = 'noopener noreferrer';
  btn.className = 'fixed bottom-6 right-6 z-50 bg-[#25D366] hover:bg-[#1EBE5D] text-white p-3.5 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center';
  btn.setAttribute('aria-label', 'Chat on WhatsApp');
  btn.innerHTML = `
    <svg class="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/>
    </svg>
  `;
  document.body.appendChild(btn);
}

function initLiveSearch() {
  const input = document.getElementById('global-search-input');
  const dropdown = document.getElementById('live-search-results');
  if (!input || !dropdown) return;

  let allProducts = null;

  async function loadProducts() {
    if (allProducts) return allProducts;
    try {
      const res = await fetch('data/products.json');
      allProducts = await res.json();
      return allProducts;
    } catch (e) {
      return [];
    }
  }

  let debounceTimer;
  input.addEventListener('input', async () => {
    clearTimeout(debounceTimer);
    const query = input.value.trim().toLowerCase();
    if (!query || query.length < 2) {
      dropdown.classList.add('hidden');
      dropdown.innerHTML = '';
      return;
    }

    debounceTimer = setTimeout(async () => {
      const prods = await loadProducts();
      const matches = prods.filter(p => p.search_text.includes(query)).slice(0, 6);

      if (matches.length === 0) {
        dropdown.innerHTML = `<div class="p-4 text-xs text-stone-500 text-center">No products matching "${query}"</div>`;
        dropdown.classList.remove('hidden');
        return;
      }

      dropdown.innerHTML = matches.map(p => `
        <a href="product.html?sku=${p.sku}" class="flex items-center gap-3 p-3 hover:bg-stone-50 border-b border-stone-100 last:border-b-0 transition-colors">
          <img src="${p.image}" alt="${p.short_name}" class="w-10 h-10 object-contain rounded bg-stone-100 flex-shrink-0" onerror="this.src='assets/img/products/placeholder.webp'">
          <div class="flex-1 min-w-0">
            <div class="text-xs font-bold text-stone-900 truncate">${p.short_name}</div>
            <div class="text-[11px] text-stone-500 flex items-center gap-2">
              <span class="font-mono text-stone-400">${p.sku}</span>
              <span>·</span>
              <span>${p.brand}</span>
            </div>
          </div>
          <span class="text-[10px] text-stone-500 bg-stone-100 px-2 py-0.5 rounded font-medium">${p.category}</span>
        </a>
      `).join('') + `
        <a href="products.html?q=${encodeURIComponent(query)}" class="block p-2.5 text-center text-xs font-semibold text-green bg-stone-50 hover:bg-stone-100 transition-colors">
          View all results for "${query}" →
        </a>
      `;
      dropdown.classList.remove('hidden');
    }, 200);
  });

  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.add('hidden');
    }
  });
}

function initMobileDrawer() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const closeBtn = document.getElementById('mobile-drawer-close');
  const drawer = document.getElementById('mobile-drawer');

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', () => {
      drawer.classList.remove('hidden');
    });
  }
  if (closeBtn && drawer) {
    closeBtn.addEventListener('click', () => {
      drawer.classList.add('hidden');
    });
  }
  if (drawer) {
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) {
        drawer.classList.add('hidden');
      }
    });
  }
}
