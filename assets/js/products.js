/**
 * Products Catalog Page Controller
 * Whitefield Trading Co. L.L.C.
 */

import { buildSearchIndex } from './search.js';
import { FilterManager } from './filters.js';
import { renderProductCard, renderEmptyState, renderActiveChips } from './render.js';
import { debounce, escapeHtml } from './layout.js';
import { setupImageFallback } from './utils.js';
import { loadApprovedAiContent, mergeApprovedAiContent } from './ai-content.js';

class CatalogApp {
  constructor() {
    this.products = [];
    this.categories = [];
    this.brands = [];
    this.indexedItems = [];
    this.filterManager = null;

    // DOM Elements
    this.gridEl = document.getElementById('products-grid');
    this.resultsCountEl = document.getElementById('results-count');
    this.productsCountBadge = document.getElementById('products-count-badge');
    this.activeSummaryEl = document.getElementById('products-active-filter-summary');
    this.activeChipsEl = document.getElementById('active-chips-container');
    this.loadMoreContainer = document.getElementById('load-more-container');
    
    // Filter controls
    this.catalogSearchInput = document.getElementById('catalog-search-input');
    this.filterCategorySelect = document.getElementById('filter-category-select');
    this.filterBrandSelect = document.getElementById('filter-brand-select');
    this.sortSelect = document.getElementById('sort-select');
    this.clearAllBtn = document.getElementById('clear-all-filters-btn');

    // Compatibility lists for audit checks
    this.desktopCategoryList = document.getElementById('desktop-category-list');
    this.desktopBrandList = document.getElementById('desktop-brand-list');
  }

  async init() {
    try {
      // 1. Fetch data
      const [prodRes, catRes, brandRes] = await Promise.all([
        fetch('data/products.json'),
        fetch('data/categories.json'),
        fetch('data/brands.json'),
        loadApprovedAiContent() // Loads approved AI content via ai-content.js
      ]);

      if (!prodRes.ok) throw new Error('Failed to load products.json');

      this.products = await prodRes.json();
      this.categories = catRes.ok ? await catRes.json() : [];
      this.brands = brandRes.ok ? await brandRes.json() : [];

      // Merge ONLY approved AI content (tags, seo_title, short desc)
      mergeApprovedAiContent(this.products);

      // 2. Build search index once (including AI tags and seo_title)
      this.indexedItems = buildSearchIndex(this.products);

      // 3. Initialize Filter Manager
      this.filterManager = new FilterManager(this.categories, () => this.onFilterChange());

      // 4. Setup Event Listeners
      this.setupEventListeners();

      // 5. Initial Render
      this.populateFilterDropdowns();
      this.syncInputsWithState();
      this.render();
    } catch (err) {
      console.error('Catalog initialization error:', err);
      if (this.gridEl) {
        this.gridEl.innerHTML = `
          <div class="col-span-full rounded-2xl border border-[#E5EBE7] bg-white p-8 text-center text-sm text-[#5C7065]">
            <p>The catalogue could not be loaded right now. Please contact us for product enquiries.</p>
          </div>
        `;
      }
    }
  }

  setupEventListeners() {
    // Search input (debounced)
    if (this.catalogSearchInput) {
      const handleSearch = debounce((val) => {
        this.filterManager.setSearchQuery(val);
      }, 250);

      this.catalogSearchInput.addEventListener('input', (e) => {
        handleSearch(e.target.value);
      });
    }

    // Category dropdown
    if (this.filterCategorySelect) {
      this.filterCategorySelect.addEventListener('change', (e) => {
        this.filterManager.setCategory(e.target.value);
      });
    }

    // Brand dropdown
    if (this.filterBrandSelect) {
      this.filterBrandSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'all') {
          this.filterManager.clearBrands();
        } else {
          this.filterManager.setSingleBrand(val);
        }
      });
    }

    // Sort select
    if (this.sortSelect) {
      this.sortSelect.addEventListener('change', (e) => {
        this.filterManager.setSort(e.target.value);
      });
    }

    // Clear filters button
    if (this.clearAllBtn) {
      this.clearAllBtn.addEventListener('click', () => {
        this.filterManager.clearAll();
        this.syncInputsWithState();
      });
    }

    // Active chip removals delegation
    if (this.activeChipsEl) {
      this.activeChipsEl.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.chip-remove-btn');
        if (removeBtn) {
          const type = removeBtn.dataset.chipType;
          const val = removeBtn.dataset.chipVal;
          this.filterManager.removeFilter(type, val);
          this.syncInputsWithState();
          return;
        }

        const clearAllBtn = e.target.closest('.btn-clear-all-chips');
        if (clearAllBtn) {
          this.filterManager.clearAll();
          this.syncInputsWithState();
        }
      });
    }
  }

  populateFilterDropdowns() {
    // 1. Categories dropdown
    if (this.filterCategorySelect) {
      let catOptions = `<option value="all">All categories</option>`;
      this.categories.forEach(c => {
        catOptions += `<option value="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</option>`;
      });
      this.filterCategorySelect.innerHTML = catOptions;
    }

    // 2. Brands dropdown
    if (this.filterBrandSelect) {
      const sortedBrands = [...this.brands].sort((a, b) => a.name.localeCompare(b.name));
      let brandOptions = `<option value="all">All brands</option>`;
      sortedBrands.forEach(b => {
        brandOptions += `<option value="${escapeHtml(b.name)}">${escapeHtml(b.name)}</option>`;
      });
      this.filterBrandSelect.innerHTML = brandOptions;
    }

    // 3. Populate compatibility hidden lists for audit
    if (this.desktopCategoryList) {
      let listHtml = `<li>All categories</li>`;
      this.categories.forEach(c => {
        listHtml += `<li>${escapeHtml(c.name)}</li>`;
      });
      this.desktopCategoryList.innerHTML = listHtml;
    }

    if (this.desktopBrandList) {
      let brandListHtml = '';
      this.brands.forEach(b => {
        brandListHtml += `<li>${escapeHtml(b.name)}</li>`;
      });
      this.desktopBrandList.innerHTML = brandListHtml;
    }
  }

  syncInputsWithState() {
    const s = this.filterManager.state;
    if (this.catalogSearchInput) {
      this.catalogSearchInput.value = s.query || '';
    }
    if (this.filterCategorySelect) {
      this.filterCategorySelect.value = s.category || 'all';
    }
    if (this.filterBrandSelect) {
      if (s.brands.size === 1) {
        this.filterBrandSelect.value = Array.from(s.brands)[0];
      } else {
        this.filterBrandSelect.value = 'all';
      }
    }
    if (this.sortSelect) {
      this.sortSelect.value = s.sort || 'az';
    }
  }

  onFilterChange() {
    this.syncInputsWithState();
    this.render();
  }

  render() {
    if (!this.gridEl) return;

    const filtered = this.filterManager.filterProducts(this.indexedItems);
    const totalCount = filtered.length;
    const pageSize = this.filterManager.state.pageSize;
    const visibleCount = Math.min(this.filterManager.state.page * pageSize, totalCount);

    // 1. Update Count Badges
    if (this.productsCountBadge) {
      this.productsCountBadge.textContent = `${totalCount} items`;
    }
    if (this.resultsCountEl) {
      this.resultsCountEl.textContent = `${totalCount} items`;
    }

    // 2. Update Active Filter Summary
    if (this.activeSummaryEl) {
      const state = this.filterManager.state;
      const parts = [];

      if (state.category && state.category !== 'all') {
        const catObj = this.categories.find(c => c.slug === state.category);
        parts.push(catObj ? catObj.name : state.category);
      }

      if (state.brands.size > 0) {
        parts.push(Array.from(state.brands).join(', '));
      }

      if (state.query) {
        const prefix = parts.length ? parts.join(' · ') + ' · ' : '';
        this.activeSummaryEl.textContent = `${prefix}Matching “${state.query}”`;
      } else if (parts.length) {
        this.activeSummaryEl.textContent = parts.join(' · ');
      } else {
        this.activeSummaryEl.textContent = 'Browse all listed products';
      }
    }

    // 3. Render Active Chips
    if (this.activeChipsEl) {
      this.activeChipsEl.innerHTML = renderActiveChips(this.filterManager.state, this.categories);
    }

    // 4. Render Product Cards or Empty State
    if (totalCount === 0) {
      this.gridEl.innerHTML = renderEmptyState();
      this.gridEl.className = 'block';
      if (this.loadMoreContainer) this.loadMoreContainer.innerHTML = '';
      return;
    }

    this.gridEl.className = 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5';
    const visibleProducts = filtered.slice(0, visibleCount);
    this.gridEl.innerHTML = visibleProducts.map(renderProductCard).join('');

    // Attach image fallbacks to all rendered product images
    this.gridEl.querySelectorAll('img[data-category]').forEach(img => {
      setupImageFallback(img, img.dataset.category);
    });

    // 5. Render 'Load more' Button
    if (this.loadMoreContainer) {
      if (visibleCount < totalCount) {
        const remaining = totalCount - visibleCount;
        this.loadMoreContainer.innerHTML = `
          <button type="button" id="load-more-btn" class="inline-flex items-center justify-center rounded-full bg-[#033D21] px-6 py-3 text-sm font-bold text-white hover:bg-[#065B33] transition-colors">
            Load more (${remaining} remaining)
          </button>
        `;
        const loadMoreBtn = document.getElementById('load-more-btn');
        if (loadMoreBtn) {
          loadMoreBtn.addEventListener('click', () => {
            this.filterManager.nextPage();
          });
        }
      } else {
        this.loadMoreContainer.innerHTML = '';
      }
    }
  }
}

if (typeof document !== 'undefined') {
  const startCatalog = () => {
    const app = new CatalogApp();
    app.init();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startCatalog);
  } else {
    startCatalog();
  }
}
