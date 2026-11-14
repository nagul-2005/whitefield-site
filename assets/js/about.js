/**
 * About Page Logic
 * Whitefield Trading Co. L.L.C.
 */
import { renderHeader, renderFooter, renderFloatingWhatsApp } from './layout.js';

async function initAbout() {
  renderHeader();
  renderFooter();
  renderFloatingWhatsApp();

  try {
    const res = await fetch('data/brands.json');
    const brands = await res.json();

    const brandsContainer = document.getElementById('about-brands-grid');
    if (brandsContainer) {
      brandsContainer.innerHTML = brands.map(b => `
        <a href="products.html?brand=${b.slug}" class="p-4 bg-stone-50 rounded-xl border border-stone-200/60 hover:border-emerald-600/50 hover:bg-white transition-all text-center group">
          <div class="text-xs font-bold text-stone-800 group-hover:text-green truncate">${b.name}</div>
          <div class="text-[10px] text-stone-400 font-mono mt-0.5">${b.count} ${b.count === 1 ? 'item' : 'items'}</div>
        </a>
      `).join('');
    }
  } catch (e) {
    console.error('Error loading brands on about page:', e);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAbout);
} else {
  initAbout();
}
