import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, RotateCcw } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { ProductCard } from '../components/ProductCard';
import { DISPLAY_CATEGORIES } from '../config/site';
import { SortOption } from '../types';

export const Products: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, brands, isLoading } = useProducts();

  // Search and filter states initialized from URL params
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('category') || 'All categories');
  const [selectedBrand, setSelectedBrand] = useState<string>(searchParams.get('brand') || 'All brands');
  const [sortOption, setSortOption] = useState<SortOption>('az');

  // Sync state if URL changes
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlCategory = searchParams.get('category') || 'All categories';
    const urlBrand = searchParams.get('brand') || 'All brands';

    setSearchQuery(urlSearch);
    setSelectedCategory(urlCategory);
    setSelectedBrand(urlBrand);
  }, [searchParams]);

  // SEO
  useEffect(() => {
    document.title = 'Product Catalogue | Whitefield Trading';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Search the supplied range by product name, model, brand or SKU. Consumer electronics trade pricing and availability on request.'
      );
    }
  }, []);

  // Update URL search params
  const updateParams = (newSearch: string, newCat: string, newBrand: string) => {
    const params = new URLSearchParams();
    if (newSearch) params.set('search', newSearch);
    if (newCat && newCat !== 'All categories') params.set('category', newCat);
    if (newBrand && newBrand !== 'All brands') params.set('brand', newBrand);
    setSearchParams(params, { replace: true });
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    updateParams(val, selectedCategory, selectedBrand);
  };

  const handleCategoryChange = (val: string) => {
    setSelectedCategory(val);
    updateParams(searchQuery, val, selectedBrand);
  };

  const handleBrandChange = (val: string) => {
    setSelectedBrand(val);
    updateParams(searchQuery, selectedCategory, val);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All categories');
    setSelectedBrand('All brands');
    setSortOption('az');
    setSearchParams({}, { replace: true });
  };

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Filter by category
    if (selectedCategory !== 'All categories') {
      result = result.filter(p => p.displayCategory === selectedCategory);
    }

    // Filter by brand
    if (selectedBrand !== 'All brands') {
      result = result.filter(p => p.brand.toLowerCase() === selectedBrand.toLowerCase());
    }

    // Filter by search query (name, model, SKU, brand)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.model && p.model.toLowerCase().includes(q)) ||
        (p.aiContent?.search_tags && p.aiContent.search_tags.some(tag => tag.toLowerCase().includes(q)))
      );
    }

    // Sorting
    result.sort((a, b) => {
      if (sortOption === 'az') {
        return a.name.localeCompare(b.name);
      }
      if (sortOption === 'za') {
        return b.name.localeCompare(a.name);
      }
      if (sortOption === 'brand') {
        const brandCompare = a.brand.localeCompare(b.brand);
        return brandCompare !== 0 ? brandCompare : a.name.localeCompare(b.name);
      }
      return 0;
    });

    return result;
  }, [products, selectedCategory, selectedBrand, searchQuery, sortOption]);

  // Construct summary line
  const summaryParts: string[] = [];
  if (selectedCategory !== 'All categories') summaryParts.push(selectedCategory);
  if (selectedBrand !== 'All brands') summaryParts.push(selectedBrand);
  if (searchQuery.trim()) summaryParts.push(`Matching "${searchQuery.trim()}"`);

  const summaryText = summaryParts.length > 0 ? summaryParts.join(' · ') : 'Browse all listed products';
  const hasActiveFilters = selectedCategory !== 'All categories' || selectedBrand !== 'All brands' || searchQuery.trim().length > 0;

  return (
    <div className="max-w-site mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-[#E5EBE7]">
        <div>
          <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#9C6B1B] block mb-2">
            Trade catalogue
          </span>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-[#0B1D14] mb-2">
            Products
          </h1>
          <p className="text-[#5C7065] text-sm sm:text-base max-w-2xl leading-relaxed">
            Search the supplied range by product name, model, brand or SKU. Prices are available on request.
          </p>
        </div>

        {/* Live Count Pill */}
        <div className="shrink-0">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#E8F4EC] text-[#033D21] font-bold text-sm">
            {isLoading ? 'Loading...' : `${filteredProducts.length} items`}
          </span>
        </div>
      </div>

      {/* Filter Panel (White Card) */}
      <div className="bg-white border border-[#E5EBE7] rounded-[20px] p-5 sm:p-6 shadow-xs flex flex-col gap-5">
        <div className="flex items-center gap-2 text-[#033D21] font-semibold text-sm">
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filter the catalogue</span>
        </div>

        {/* Filter Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Live Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search name, model, brand or SKU"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-xl text-[#0B1D14] placeholder-[#718078] focus:bg-white transition-all"
              data-testid="filter-search-input"
            />
            <Search className="w-4 h-4 text-[#718078] absolute left-3 top-3.5" />
          </div>

          {/* 2. Category Dropdown */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3 py-2.5 text-xs sm:text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-xl text-[#0B1D14] focus:bg-white transition-all"
              data-testid="filter-category-select"
            >
              <option value="All categories">All categories</option>
              {DISPLAY_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* 3. Brand Dropdown */}
          <div>
            <select
              value={selectedBrand}
              onChange={(e) => handleBrandChange(e.target.value)}
              className="w-full px-3 py-2.5 text-xs sm:text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-xl text-[#0B1D14] focus:bg-white transition-all"
              data-testid="filter-brand-select"
            >
              <option value="All brands">All brands</option>
              {brands.map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </div>

          {/* 4. Sort Dropdown */}
          <div>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="w-full px-3 py-2.5 text-xs sm:text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-xl text-[#0B1D14] focus:bg-white transition-all"
              data-testid="filter-sort-select"
            >
              <option value="az">Sort: A–Z</option>
              <option value="za">Sort: Z–A</option>
              <option value="brand">Sort: brand</option>
            </select>
          </div>
        </div>

        {/* Filter Summary & Clear Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E5EBE7] text-xs">
          <span className="text-[#5C7065] font-medium">
            {summaryText}
          </span>
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 text-[#033D21] hover:text-[#07532D] font-semibold underline underline-offset-2 self-start sm:self-auto"
              data-testid="filter-clear-btn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Grid / Empty State */}
      {isLoading ? (
        <div className="py-20 text-center text-[#5C7065]">
          Loading product catalogue...
        </div>
      ) : filteredProducts.length === 0 ? (
        /* No Matches Box with Dashed Border */
        <div className="rounded-[20px] border-2 border-dashed border-[#D8E1DA] p-12 text-center flex flex-col items-center justify-center gap-4 bg-white/50">
          <h3 className="font-heading font-bold text-xl text-[#0B1D14]">
            No products found
          </h3>
          <p className="text-sm text-[#5C7065] max-w-md">
            Try another search term or clear your filters to view the full product range.
          </p>
          <button
            onClick={handleClearFilters}
            className="px-6 py-2.5 rounded-full bg-[#033D21] hover:bg-[#07532D] text-white font-semibold text-xs transition-all shadow-xs"
            data-testid="no-products-clear-btn"
          >
            Clear filters
          </button>
        </div>
      ) : (
        /* Grid: 1 col on mobile, 2 on tablet, 3 on sm/md-lg, 4 on desktop */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </div>
      )}

      {/* Bottom Note in Pale Green Box */}
      <div className="rounded-[16px] bg-[#E8F4EC] border border-[#D8E1DA]/60 p-5 text-center text-xs sm:text-sm text-[#033D21] font-medium">
        Price on request. Contact us for current availability and trade pricing.
      </div>
    </div>
  );
};
