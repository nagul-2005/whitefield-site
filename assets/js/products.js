/**
 * Products Catalog Logic
 * Whitefield Trading Co. L.L.C.
 */
import { renderHeader, renderFooter, renderFloatingWhatsApp } from './layout.js';
import { renderProductCard } from './render.js';
import { searchProducts } from './search.js';

let allProducts = [];
let allCategories = [];
let allBrands = [];

let currentFilter = {
  q: '',
  category: '',
  brand: '',
  sort: 'az'
};

const PAGE_SIZE = 24;
let visibleCount = PAGE_SIZE;

async function initProducts() {
  renderHeader();
  renderFooter();
  renderFloatingWhatsApp();

  try {
    const [prodsRes, catsRes, brandsRes] = await Promise.all([
      fetch('data/products.json'),
      fetch('data/categories.json'),
      fetch('data/brands.json')
    ]);

    allProducts = await prodsRes.json();
    allCategories = await catsRes.json();
    allBrands = await brandsRes.json();

    populateFilterOptions();
    readUrlParams();
    attachEventListeners();
    applyFilters();
  } catch (err) {
    console.error('Error loading products catalog:', err);
  }
}

function populateFilterOptions() {
  const catSelect = document.getElementById('filter-category');
  const brandSelect = document.getElementById('filter-brand');

  if (catSelect) {
    allCategories.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.slug;
      opt.textContent = `${c.name} (${c.count})`;
      catSelect.appendChild(opt);
    });
  }

  if (brandSelect) {
    allBrands.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b.slug;
      opt.textContent = `${b.name} (${b.count})`;
      brandSelect.appendChild(opt);
    });
  }
}

function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  currentFilter.q = params.get('q') || '';
  currentFilter.category = params.get('category') || '';
  currentFilter.brand = params.get('brand') || '';
  currentFilter.sort = params.get('sort') || 'az';

  const searchInput = document.getElementById('filter-search');
  const catSelect = document.getElementById('filter-category');
  const brandSelect = document.getElementById('filter-brand');
  const sortSelect = document.getElementById('filter-sort');

  if (searchInput) searchInput.value = currentFilter.q;
  if (catSelect) catSelect.value = currentFilter.category;
  if (brandSelect) brandSelect.value = currentFilter.brand;
  if (sortSelect) sortSelect.value = currentFilter.sort;
}

function updateUrlParams() {
  const params = new URLSearchParams();
  if (currentFilter.q) params.set('q', currentFilter.q);
  if (currentFilter.category) params.set('category', currentFilter.category);
  if (currentFilter.brand) params.set('brand', currentFilter.brand);
  if (currentFilter.sort !== 'az') params.set('sort', currentFilter.sort);

  const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
  window.history.replaceState({}, '', newUrl);
}

function attachEventListeners() {
  const searchInput = document.getElementById('filter-search');
  const catSelect = document.getElementById('filter-category');
  const brandSelect = document.getElementById('filter-brand');
  const sortSelect = document.getElementById('filter-sort');
  const clearBtn = document.getElementById('clear-filters-btn');
  const emptyClearBtn = document.getElementById('empty-clear-btn');
  const loadMoreBtn = document.getElementById('load-more-btn');

  let debounceTimer;
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        currentFilter.q = searchInput.value.trim();
        visibleCount = PAGE_SIZE;
        updateUrlParams();
        applyFilters();
      }, 150);
    });
  }

  if (catSelect) {
    catSelect.addEventListener('change', () => {
      currentFilter.category = catSelect.value;
      visibleCount = PAGE_SIZE;
      updateUrlParams();
      applyFilters();
    });
  }

  if (brandSelect) {
    brandSelect.addEventListener('change', () => {
      currentFilter.brand = brandSelect.value;
      visibleCount = PAGE_SIZE;
      updateUrlParams();
      applyFilters();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      currentFilter.sort = sortSelect.value;
      updateUrlParams();
      applyFilters();
    });
  }

  function clearAll() {
    currentFilter = { q: '', category: '', brand: '', sort: 'az' };
    if (searchInput) searchInput.value = '';
    if (catSelect) catSelect.value = '';
    if (brandSelect) brandSelect.value = '';
    if (sortSelect) sortSelect.value = 'az';
    visibleCount = PAGE_SIZE;
    updateUrlParams();
    applyFilters();
  }

  if (clearBtn) clearBtn.addEventListener('click', clearAll);
  if (emptyClearBtn) emptyClearBtn.addEventListener('click', clearAll);

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      visibleCount += PAGE_SIZE;
      applyFilters(false);
    });
  }
}

function applyFilters(resetScroll = true) {
  let filtered = [...allProducts];

  // 1. Search Query
  if (currentFilter.q) {
    filtered = searchProducts(filtered, currentFilter.q);
  }

  // 2. Category Filter
  if (currentFilter.category) {
    filtered = filtered.filter(p => p.category_slug === currentFilter.category);
  }

  // 3. Brand Filter
  if (currentFilter.brand) {
    filtered = filtered.filter(p => {
      const bSlug = p.brand.toLowerCase().replace(/[^a-z0-9]/g, '-');
      return bSlug === currentFilter.brand.toLowerCase() || p.brand.toLowerCase() === currentFilter.brand.toLowerCase();
    });
  }

  // 4. Sort
  filtered.sort((a, b) => {
    if (currentFilter.sort === 'za') {
      return b.name.localeCompare(a.name);
    }
    return a.name.localeCompare(b.name);
  });

  // Update Result Count
  const countDisplay = document.getElementById('result-count');
  if (countDisplay) {
    countDisplay.textContent = `${filtered.length} items`;
  }

  // Render Active Pills
  renderActivePills();

  // Handle Empty State
  const grid = document.getElementById('products-grid');
  const emptyState = document.getElementById('empty-state');
  const paginationContainer = document.getElementById('pagination-container');

  if (filtered.length === 0) {
    if (grid) grid.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    if (paginationContainer) paginationContainer.classList.add('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');

  // Slice for Pagination
  const toRender = filtered.slice(0, visibleCount);
  if (grid) {
    grid.innerHTML = toRender.map(p => renderProductCard(p)).join('');
  }

  if (paginationContainer) {
    if (filtered.length > visibleCount) {
      paginationContainer.classList.remove('hidden');
    } else {
      paginationContainer.classList.add('hidden');
    }
  }
}

function renderActivePills() {
  const container = document.getElementById('active-pills-container');
  if (!container) return;

  const pills = [];

  if (currentFilter.q) {
    pills.push({
      label: `"${currentFilter.q}"`,
      clear: () => {
        currentFilter.q = '';
        document.getElementById('filter-search').value = '';
      }
    });
  }

  if (currentFilter.category) {
    const cat = allCategories.find(c => c.slug === currentFilter.category);
    pills.push({
      label: cat ? cat.name : currentFilter.category,
      clear: () => {
        currentFilter.category = '';
        document.getElementById('filter-category').value = '';
      }
    });
  }

  if (currentFilter.brand) {
    const b = allBrands.find(b => b.slug === currentFilter.brand);
    pills.push({
      label: b ? b.name : currentFilter.brand,
      clear: () => {
        currentFilter.brand = '';
        document.getElementById('filter-brand').value = '';
      }
    });
  }

  if (pills.length === 0) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  container.classList.remove('hidden');
  container.innerHTML = `
    <span class="text-[11px] font-bold text-stone-400 uppercase tracking-wider mr-2">Active filters:</span>
    ${pills.map((p, idx) => `
      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-green border border-emerald-200">
        <span>${p.label}</span>
        <button type="button" data-pill-idx="${idx}" class="hover:text-red-600 font-bold ml-1" aria-label="Remove filter">&times;</button>
      </span>
    `).join('')}
  `;

  // Attach pill remove handlers
  pills.forEach((p, idx) => {
    const btn = container.querySelector(`[data-pill-idx="${idx}"]`);
    if (btn) {
      btn.addEventListener('click', () => {
        p.clear();
        visibleCount = PAGE_SIZE;
        updateUrlParams();
        applyFilters();
      });
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProducts);
} else {
  initProducts();
}
