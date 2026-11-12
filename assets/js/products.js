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
    this.activeChipsEl = document.getElementById('active-chips-container');
    this.loadMoreContainer = document.getElementById('load-more-container');
    this.desktopCategoryList = document.getElementById('desktop-category-list');
    this.desktopBrandList = document.getElementById('desktop-brand-list');
    this.mobileCategoryList = document.getElementById('mobile-category-list');
    this.mobileBrandList = document.getElementById('mobile-brand-list');
    this.catalogSearchInput = document.getElementById('catalog-search-input');
    this.sortSelect = document.getElementById('sort-select');
    this.mobileFilterBtn = document.getElementById('mobile-filter-btn');
    this.mobileFilterBadge = document.getElementById('mobile-filter-badge');
    this.filterDrawer = document.getElementById('filter-drawer');
    this.filterBackdrop = document.getElementById('filter-backdrop');
    this.closeFilterBtn = document.getElementById('close-filter-btn');
    this.applyMobileFilterBtn = document.getElementById('apply-mobile-filter-btn');
    this.clearMobileFilterBtn = document.getElementById('clear-mobile-filter-btn');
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
      this.syncInputsWithState();
      this.renderSidebarFilters();
      this.render();
    } catch (err) {
      console.error('Catalog initialization error:', err);
      if (this.gridEl) {
        this.gridEl.innerHTML = `<div class="card text-center" style="grid-column: 1 / -1; padding: 2rem;"><p class="text-muted">Unable to load catalog. Please check local server connection.</p></div>`;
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

    // Sort select
    if (this.sortSelect) {
      this.sortSelect.addEventListener('change', (e) => {
        this.filterManager.setSort(e.target.value);
      });
    }

    // Mobile filter drawer toggles
    if (this.mobileFilterBtn) {
      this.mobileFilterBtn.addEventListener('click', () => this.openMobileFilters());
    }
    if (this.closeFilterBtn) {
      this.closeFilterBtn.addEventListener('click', () => this.closeMobileFilters());
    }
    if (this.filterBackdrop) {
      this.filterBackdrop.addEventListener('click', () => this.closeMobileFilters());
    }
    if (this.applyMobileFilterBtn) {
      this.applyMobileFilterBtn.addEventListener('click', () => this.closeMobileFilters());
    }
    if (this.clearMobileFilterBtn) {
      this.clearMobileFilterBtn.addEventListener('click', () => {
        this.filterManager.clearAll();
        this.syncInputsWithState();
        this.renderSidebarFilters();
      });
    }

    // Escape key to close mobile drawer
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.filterDrawer && this.filterDrawer.classList.contains('open')) {
        this.closeMobileFilters();
      }
    });

    // Active chip removals & clear all delegation
    if (this.activeChipsEl) {
      this.activeChipsEl.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.chip-remove-btn');
        if (removeBtn) {
          const type = removeBtn.dataset.chipType;
          const val = removeBtn.dataset.chipVal;
          this.filterManager.removeFilter(type, val);
          this.syncInputsWithState();
          this.renderSidebarFilters();
          return;
        }

        const clearAllBtn = e.target.closest('.btn-clear-all-chips');
        if (clearAllBtn) {
          this.filterManager.clearAll();
          this.syncInputsWithState();
          this.renderSidebarFilters();
        }
      });
    }

    // Empty state clear button delegation
    if (this.gridEl) {
      this.gridEl.addEventListener('click', (e) => {
        const clearBtn = e.target.closest('.btn-clear-filters');
        if (clearBtn) {
          this.filterManager.clearAll();
          this.syncInputsWithState();
          this.renderSidebarFilters();
        }
      });
    }
  }

  openMobileFilters() {
    if (!this.filterDrawer) return;
    this.filterDrawer.classList.add('open');
    if (this.filterBackdrop) this.filterBackdrop.classList.add('open');
    document.body.classList.add('menu-open');
  }

  closeMobileFilters() {
    if (!this.filterDrawer) return;
    this.filterDrawer.classList.remove('open');
    if (this.filterBackdrop) this.filterBackdrop.classList.remove('open');
    document.body.classList.remove('menu-open');
  }

  syncInputsWithState() {
    const s = this.filterManager.state;
    if (this.catalogSearchInput) {
      this.catalogSearchInput.value = s.query || '';
    }
    if (this.sortSelect) {
      this.sortSelect.value = s.sort || 'az';
    }
  }

  onFilterChange() {
    this.renderSidebarFilters();
    this.render();
  }

  renderSidebarFilters() {
    const state = this.filterManager.state;
    const { categoryCounts, brandCounts } = this.filterManager.calculateFacetCounts(this.indexedItems);

    // Active filters count for mobile button badge
    let activeFilterCount = 0;
    if (state.category && state.category !== 'all') activeFilterCount += 1;
    activeFilterCount += state.brands.size;
    if (state.query) activeFilterCount += 1;

    if (this.mobileFilterBadge) {
      if (activeFilterCount > 0) {
        this.mobileFilterBadge.textContent = String(activeFilterCount);
        this.mobileFilterBadge.style.display = 'inline-flex';
      } else {
        this.mobileFilterBadge.style.display = 'none';
      }
    }

    // 1. Categories
    const renderCategoryItems = () => {
      const allCount = this.indexedItems.filter(item => {
        if (!state.query) return true;
        return (categoryCounts[item.product.category_slug] || 0) > 0;
      }).length;

      let html = `
        <li class="filter-item">
          <label class="filter-radio-label ${state.category === 'all' ? 'active' : ''}">
            <input type="radio" name="category-radio" value="all" ${state.category === 'all' ? 'checked' : ''}>
            <span class="filter-name">All Categories</span>
            <span class="filter-count">(${this.products.length})</span>
          </label>
        </li>
      `;

      this.categories.forEach(c => {
        const count = categoryCounts[c.slug] || 0;
        const isSelected = state.category === c.slug;
        html += `
          <li class="filter-item">
            <label class="filter-radio-label ${isSelected ? 'active' : ''}">
              <input type="radio" name="category-radio" value="${escapeHtml(c.slug)}" ${isSelected ? 'checked' : ''}>
              <span class="filter-name">${escapeHtml(c.name)}</span>
              <span class="filter-count">(${count})</span>
            </label>
          </li>
        `;
      });
      return html;
    };

    const categoryHtml = renderCategoryItems();
    if (this.desktopCategoryList) this.desktopCategoryList.innerHTML = categoryHtml;
    if (this.mobileCategoryList) this.mobileCategoryList.innerHTML = categoryHtml;

    // Attach category change listeners
    const bindCategoryListeners = (container) => {
      if (!container) return;
      container.querySelectorAll('input[name="category-radio"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
          this.filterManager.setCategory(e.target.value);
        });
      });
    };
    bindCategoryListeners(this.desktopCategoryList);
    bindCategoryListeners(this.mobileCategoryList);

    // 2. Brands (Multi-select)
    const renderBrandItems = () => {
      return this.brands.map(b => {
        const count = brandCounts[b.name] || 0;
        const isChecked = state.brands.has(b.name);
        return `
          <li class="filter-item">
            <label class="filter-checkbox-label ${isChecked ? 'active' : ''}">
              <input type="checkbox" name="brand-checkbox" value="${escapeHtml(b.name)}" ${isChecked ? 'checked' : ''}>
              <span class="filter-name">${escapeHtml(b.name)}</span>
              <span class="filter-count">(${count})</span>
            </label>
          </li>
        `;
      }).join('');
    };

    const brandHtml = renderBrandItems();
    if (this.desktopBrandList) this.desktopBrandList.innerHTML = brandHtml;
    if (this.mobileBrandList) this.mobileBrandList.innerHTML = brandHtml;

    // Attach brand change listeners
    const bindBrandListeners = (container) => {
      if (!container) return;
      container.querySelectorAll('input[name="brand-checkbox"]').forEach(cb => {
        cb.addEventListener('change', (e) => {
          this.filterManager.toggleBrand(e.target.value);
        });
      });
    };
    bindBrandListeners(this.desktopBrandList);
    bindBrandListeners(this.mobileBrandList);

    // 3. Horizontal Brand Carousel Track (Apple, Sony, JBL, DJI, Fujifilm, etc.)
    const carouselTrack = document.getElementById('brand-carousel-track');
    if (carouselTrack) {
      const topBrands = [...this.brands]
        .filter(b => (brandCounts[b.name] || 0) > 0)
        .sort((a, b) => (brandCounts[b.name] || 0) - (brandCounts[a.name] || 0))
        .slice(0, 14);

      const allSelected = state.brands.size === 0;
      let trackHtml = `
        <button type="button" class="brand-carousel-pill ${allSelected ? 'active' : ''}" data-brand="" aria-label="Show all brands">
          <span class="pill-name">All Brands</span>
        </button>
      `;

      topBrands.forEach(b => {
        const isSelected = state.brands.has(b.name);
        const count = brandCounts[b.name] || 0;
        const displayName = b.name.replace(/&(?!\s)/g, ' & ');
        trackHtml += `
          <button type="button" class="brand-carousel-pill ${isSelected ? 'active' : ''}" data-brand="${escapeHtml(b.name)}" aria-label="Filter by ${escapeHtml(b.name)}">
            <span class="pill-name">${escapeHtml(displayName)}</span>
            <span class="pill-count">${count}</span>
          </button>
        `;
      });

      carouselTrack.innerHTML = trackHtml;

      carouselTrack.querySelectorAll('.brand-carousel-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          const bName = btn.dataset.brand;
          if (!bName) {
            this.filterManager.clearBrands();
          } else {
            this.filterManager.setSingleBrand(bName);
          }
        });
      });
    }
  }

  render() {
    if (!this.gridEl) return;

    const filtered = this.filterManager.filterProducts(this.indexedItems);
    const totalCount = filtered.length;
    const pageSize = this.filterManager.state.pageSize;
    const visibleCount = Math.min(this.filterManager.state.page * pageSize, totalCount);

    // 1. Render Active Chips
    if (this.activeChipsEl) {
      this.activeChipsEl.innerHTML = renderActiveChips(this.filterManager.state, this.categories);
    }

    // 2. Render Results Count
    if (this.resultsCountEl) {
      if (totalCount === 0) {
        this.resultsCountEl.textContent = '0 products found';
      } else {
        this.resultsCountEl.textContent = `Showing 1–${visibleCount} of ${totalCount} products`;
      }
    }

    // 3. Render Product Cards or Empty State
    if (totalCount === 0) {
      this.gridEl.innerHTML = renderEmptyState();
      this.gridEl.style.display = 'block';
      if (this.loadMoreContainer) this.loadMoreContainer.innerHTML = '';
      return;
    }

    this.gridEl.style.display = 'grid';
    const visibleProducts = filtered.slice(0, visibleCount);
    this.gridEl.innerHTML = visibleProducts.map(renderProductCard).join('');

    // Attach image fallbacks to all rendered product images
    this.gridEl.querySelectorAll('img[data-category]').forEach(img => {
      setupImageFallback(img, img.dataset.category);
    });

    // 4. Render 'Load more' Button
    if (this.loadMoreContainer) {
      if (visibleCount < totalCount) {
        const remaining = totalCount - visibleCount;
        this.loadMoreContainer.innerHTML = `
          <button type="button" id="load-more-btn" class="btn btn-outline btn-load-more">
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

document.addEventListener('DOMContentLoaded', () => {
  const app = new CatalogApp();
  app.init();
});
