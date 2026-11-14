/**
 * Home Page Logic
 * Whitefield Trading Co. L.L.C.
 */
import { renderHeader, renderFooter, renderFloatingWhatsApp } from './layout.js';
import { renderProductCard } from './render.js';

async function initHome() {
  renderHeader();
  renderFooter();
  renderFloatingWhatsApp();

  // Load datasets in parallel
  try {
    const [brandsRes, categoriesRes, productsRes] = await Promise.all([
      fetch('data/brands.json'),
      fetch('data/categories.json'),
      fetch('data/products.json')
    ]);

    const brands = await brandsRes.json();
    const categories = await categoriesRes.json();
    const products = await productsRes.json();

    // 1. Render Brands Strip
    const brandsContainer = document.getElementById('brands-strip');
    if (brandsContainer) {
      brandsContainer.innerHTML = brands.map(b => `
        <a href="products.html?brand=${b.slug}" class="hover:text-green transition-colors">
          ${b.name}
        </a>
      `).join(' · ');
    }

    // 2. Render Shop by Category (Photographic Cards)
    const categoryContainer = document.getElementById('category-grid');
    if (categoryContainer) {
      categoryContainer.innerHTML = categories.map(cat => `
        <a href="products.html?category=${cat.slug}" class="rounded-2xl overflow-hidden relative aspect-[16/10] block group shadow-sm hover:shadow-md transition-all duration-300">
          <img 
            src="${cat.image}" 
            alt="${cat.name}" 
            class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onerror="this.src='assets/img/hero/hero-cameras.webp'"
          >
          <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"></div>
          <div class="absolute bottom-0 left-0 p-5">
            <h3 class="text-white text-lg font-bold tracking-tight group-hover:text-amber-300 transition-colors">
              ${cat.name}
            </h3>
          </div>
        </a>
      `).join('');
    }

    // 3. Render Featured Products
    const featuredContainer = document.getElementById('featured-products-grid');
    if (featuredContainer) {
      const featured = products.filter(p => p.featured);
      featuredContainer.innerHTML = featured.map(p => renderProductCard(p)).join('');
    }
  } catch (err) {
    console.error('Error loading home data:', err);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHome);
} else {
  initHome();
}
