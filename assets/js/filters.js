/**
 * Filter State & URL Synchronization Module
 * Whitefield Trading Co. L.L.C.
 */

import { matchesSearch, getSearchScore } from './search.js';

export class FilterManager {
  constructor(categories = [], onStateChange = () => {}) {
    this.categories = categories;
    this.onStateChange = onStateChange;

    this.state = {
      category: 'all',
      brands: new Set(),
      query: '',
      sort: 'az',
      page: 1,
      pageSize: 24
    };

    // Load initial state from URL
    this.readFromUrl();
  }

  /**
   * Parse URL query parameters into state
   */
  readFromUrl() {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);

    const catParam = params.get('category');
    if (catParam) {
      this.state.category = catParam.toLowerCase().trim();
    } else {
      this.state.category = 'all';
    }

    const brandParam = params.get('brand');
    this.state.brands.clear();
    if (brandParam) {
      brandParam.split(',').map(b => b.trim()).filter(Boolean).forEach(b => {
        this.state.brands.add(b);
      });
    }

    const qParam = params.get('q');
    this.state.query = qParam ? qParam.trim() : '';

    const sortParam = params.get('sort');
    if (sortParam && ['az', 'za'].includes(sortParam.toLowerCase())) {
      this.state.sort = sortParam.toLowerCase();
    } else {
      this.state.sort = 'az';
    }

    this.state.page = 1;
  }

  /**
   * Synchronize state to URL without reloading page
   */
  writeToUrl() {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();

    if (this.state.category && this.state.category !== 'all') {
      params.set('category', this.state.category);
    }

    if (this.state.brands.size > 0) {
      params.set('brand', Array.from(this.state.brands).join(','));
    }

    if (this.state.query) {
      params.set('q', this.state.query);
    }

    if (this.state.sort && this.state.sort !== 'az') {
      params.set('sort', this.state.sort);
    }

    const newQuery = params.toString();
    const newUrl = newQuery ? `${window.location.pathname}?${newQuery}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }

  /**
   * Filter and sort products
   * @param {Array<Object>} indexedItems
   * @returns {Array<Object>}
   */
  filterProducts(indexedItems) {
    return indexedItems
      .filter(item => {
        const prod = item.product;

        // 1. Search Query filter
        if (this.state.query && !matchesSearch(item, this.state.query)) {
          return false;
        }

        // 2. Category filter
        if (this.state.category && this.state.category !== 'all') {
          if (prod.category_slug !== this.state.category) {
            return false;
          }
        }

        // 3. Brand filter (multi-select)
        if (this.state.brands.size > 0) {
          if (!this.state.brands.has(prod.brand)) {
            return false;
          }
        }

        return true;
      })
      .sort((itemA, itemB) => {
        // If query is present, rank name/model/SKU matches above tag matches
        if (this.state.query) {
          const scoreA = getSearchScore(itemA, this.state.query);
          const scoreB = getSearchScore(itemB, this.state.query);
          if (scoreB !== scoreA) {
            return scoreB - scoreA;
          }
        }

        const a = itemA.product;
        const b = itemB.product;
        if (this.state.sort === 'za') {
          return b.name.localeCompare(a.name);
        }
        return a.name.localeCompare(b.name);
      })
      .map(item => item.product);
  }

  /**
   * Calculate live counts for brands and categories based on search query
   * @param {Array<Object>} indexedItems
   * @returns {Object} { categoryCounts, brandCounts }
   */
  calculateFacetCounts(indexedItems) {
    const categoryCounts = {};
    const brandCounts = {};

    indexedItems.forEach(item => {
      // Facets are computed respecting the search query
      if (this.state.query && !matchesSearch(item, this.state.query)) {
        return;
      }

      const prod = item.product;
      const catSlug = prod.category_slug;
      categoryCounts[catSlug] = (categoryCounts[catSlug] || 0) + 1;
      brandCounts[prod.brand] = (brandCounts[prod.brand] || 0) + 1;
    });

    return { categoryCounts, brandCounts };
  }

  setCategory(catSlug) {
    this.state.category = catSlug;
    this.state.page = 1;
    this.writeToUrl();
    this.onStateChange();
  }

  toggleBrand(brand) {
    if (this.state.brands.has(brand)) {
      this.state.brands.delete(brand);
    } else {
      this.state.brands.add(brand);
    }
    this.state.page = 1;
    this.writeToUrl();
    this.onStateChange();
  }

  setSingleBrand(brand) {
    this.state.brands.clear();
    if (brand) {
      this.state.brands.add(brand);
    }
    this.state.page = 1;
    this.writeToUrl();
    this.onStateChange();
  }

  clearBrands() {
    this.state.brands.clear();
    this.state.page = 1;
    this.writeToUrl();
    this.onStateChange();
  }

  setSearchQuery(q) {
    this.state.query = q.trim();
    this.state.page = 1;
    this.writeToUrl();
    this.onStateChange();
  }

  setSort(sortVal) {
    this.state.sort = sortVal === 'za' ? 'za' : 'az';
    this.writeToUrl();
    this.onStateChange();
  }

  nextPage() {
    this.state.page += 1;
    this.onStateChange();
  }

  clearAll() {
    this.state.category = 'all';
    this.state.brands.clear();
    this.state.query = '';
    this.state.sort = 'az';
    this.state.page = 1;
    this.writeToUrl();
    this.onStateChange();
  }

  removeFilter(type, value) {
    if (type === 'category') {
      this.state.category = 'all';
    } else if (type === 'brand') {
      this.state.brands.delete(value);
    } else if (type === 'query') {
      this.state.query = '';
    }
    this.state.page = 1;
    this.writeToUrl();
    this.onStateChange();
  }
}

export default FilterManager;
