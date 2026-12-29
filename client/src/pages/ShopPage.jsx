import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, RefreshCw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { formatPrice } from '../utils/api';

const PAGE_SIZE = 12;

export default function ShopPage() {
  const { products, categories, catalogLoading, catalogError, refreshCatalog } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory =
    searchParams.get('sale') === 'true'
      ? 'Sale Collection'
      : searchParams.get('category') || 'All';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(searchParams.get('sale') === 'true');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const saleFlag = searchParams.get('sale') === 'true';
    if (saleFlag) {
      setSelectedCategory('Sale Collection');
      setOnSaleOnly(true);
    } else if (searchParams.get('category')) {
      setSelectedCategory(searchParams.get('category'));
      setOnSaleOnly(false);
    } else {
      setSelectedCategory('All');
      setOnSaleOnly(false);
    }
    const q = searchParams.get('search') || '';
    setSearchInput(q);
    setDebouncedSearch(q);
    setSortBy(searchParams.get('sort') || 'newest');
    setPage(1);
  }, [searchParams]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  const categoryTabs = useMemo(() => {
    const names = categories.map((c) => c.name);
    return ['All', ...names];
  }, [categories]);

  const availableSizes = useMemo(() => {
    const set = new Set();
    products.forEach((p) => (p.sizes || []).forEach((s) => set.add(s)));
    return Array.from(set);
  }, [products]);

  const availableColors = useMemo(() => {
    const map = new Map();
    products.forEach((p) =>
      (p.colors || []).forEach((c) => {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      })
    );
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  function handleTabChange(tab) {
    setSelectedCategory(tab);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    next.delete('sale');
    if (tab === 'All') {
      next.delete('category');
      setOnSaleOnly(false);
    } else if (tab === 'Sale Collection') {
      next.delete('category');
      next.set('sale', 'true');
      setOnSaleOnly(true);
    } else {
      next.set('category', tab);
      setOnSaleOnly(false);
    }
    setSearchParams(next);
  }

  function clearAllFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedSizes([]);
    setSelectedColors([]);
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSortBy('newest');
    setPage(1);
    handleTabChange('All');
  }

  function toggleSize(size) {
    setPage(1);
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  }

  function toggleColor(colorName) {
    setPage(1);
    setSelectedColors((prev) =>
      prev.includes(colorName) ? prev.filter((c) => c !== colorName) : [...prev, colorName]
    );
  }

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory === 'New Arrivals') {
      list = list.filter((p) => p.isNewArrival);
    } else if (selectedCategory === 'Sale Collection') {
      list = list.filter((p) => p.discountPercent > 0 || p.category === 'Sale Collection');
    } else if (selectedCategory !== 'All') {
      const normalized =
        selectedCategory === 'Tops'
          ? 'Tops and Blouses'
          : selectedCategory === 'Dresses'
            ? 'Designer Dresses'
            : selectedCategory;
      list = list.filter((p) => p.category.toLowerCase() === normalized.toLowerCase());
    }

    if (onSaleOnly) list = list.filter((p) => p.discountPercent > 0);
    if (inStockOnly) list = list.filter((p) => p.stock > 0);

    if (selectedSizes.length > 0) {
      list = list.filter((p) => (p.sizes || []).some((s) => selectedSizes.includes(s)));
    }
    if (selectedColors.length > 0) {
      list = list.filter((p) =>
        (p.colors || []).some((c) => selectedColors.includes(c.name))
      );
    }

    const effectivePrice = (p) => (p.discountPrice != null ? p.discountPrice : p.price);
    if (minPrice !== '') list = list.filter((p) => effectivePrice(p) >= Number(minPrice));
    if (maxPrice !== '') list = list.filter((p) => effectivePrice(p) <= Number(maxPrice));

    if (debouncedSearch.trim()) {
      const q = debouncedSearch.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.fabric || '').toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.colors || []).some((c) => c.name.toLowerCase().includes(q)) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => effectivePrice(b) - effectivePrice(a));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'bestselling') {
      list.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return list;
  }, [
    products,
    selectedCategory,
    onSaleOnly,
    inStockOnly,
    selectedSizes,
    selectedColors,
    minPrice,
    maxPrice,
    debouncedSearch,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedProducts = filteredProducts.slice(0, page * PAGE_SIZE);
  const activeFilterCount =
    selectedSizes.length +
    selectedColors.length +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly && selectedCategory !== 'Sale Collection' ? 1 : 0);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#EFE4D8] pb-3">
        <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-[#382923]">
          Filters
        </h2>
        {(activeFilterCount > 0 || debouncedSearch || selectedCategory !== 'All') && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[11px] text-[#AF8B5C] hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Price Range */}
      <div className="space-y-2.5">
        <p className="text-xs uppercase tracking-wider text-[#382923] font-medium">
          Price Range (₹)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min ₹"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-xs focus:outline-none focus:border-[#382923]"
          />
          <input
            type="number"
            min="0"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-xs focus:outline-none focus:border-[#382923]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Under ₹3,500', min: '', max: '3500' },
            { label: '₹3,500–₹8,000', min: '3500', max: '8000' },
            { label: '₹8,000+', min: '8000', max: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setMinPrice(preset.min);
                setMaxPrice(preset.max);
                setPage(1);
              }}
              className="px-2.5 py-1 bg-white border border-[#EFE4D8] text-[10px] text-[#765548] hover:border-[#382923] hover:text-[#382923]"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability & Discount */}
      <div className="space-y-2.5">
        <p className="text-xs uppercase tracking-wider text-[#382923] font-medium">
          Availability &amp; Offers
        </p>
        <label className="flex items-center gap-2 text-xs text-[#765548] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              setPage(1);
            }}
          />
          <span>In Stock Only</span>
        </label>
        <label className="flex items-center gap-2 text-xs text-[#765548] cursor-pointer">
          <input
            type="checkbox"
            checked={onSaleOnly}
            onChange={(e) => {
              setOnSaleOnly(e.target.checked);
              setPage(1);
            }}
          />
          <span>On Sale / Discounted</span>
        </label>
      </div>

      {/* Size Filter */}
      <div className="space-y-2.5">
        <p className="text-xs uppercase tracking-wider text-[#382923] font-medium">Sizes</p>
        <div className="flex flex-wrap gap-1.5">
          {availableSizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => toggleSize(size)}
              className={`px-2.5 py-1 text-[11px] border transition-colors ${
                selectedSizes.includes(size)
                  ? 'bg-[#382923] text-[#FAF7F2] border-[#382923]'
                  : 'bg-white text-[#382923] border-[#D8BEA3]'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Colour Filter */}
      <div className="space-y-2.5">
        <p className="text-xs uppercase tracking-wider text-[#382923] font-medium">Colours</p>
        <div className="flex flex-wrap gap-2">
          {availableColors.slice(0, 12).map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => toggleColor(c.name)}
              title={c.name}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] border ${
                selectedColors.includes(c.name)
                  ? 'border-[#382923] bg-[#EFE4D8] text-[#382923] font-medium'
                  : 'border-[#EFE4D8] bg-white text-[#765548]'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-[#D8BEA3]"
                style={{ backgroundColor: c.hex }}
              />
              <span>{c.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-14 page-transition">
      {/* Page Header */}
      <div className="border-b border-[#EFE4D8] pb-6 mb-6 flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] mb-1.5">
            Maa Boutique Collection
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#382923]">
            {selectedCategory === 'All' ? 'Shop All Pieces' : selectedCategory}
          </h1>
        </div>
        <p className="text-xs uppercase tracking-[0.15em] text-[#765548]">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'Piece' : 'Pieces'} Available
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-5">
        {categoryTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => handleTabChange(tab)}
            className={`px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] whitespace-nowrap border transition-colors shrink-0 ${
              selectedCategory === tab
                ? 'bg-[#382923] text-[#FAF7F2] border-[#382923]'
                : 'bg-white text-[#382923] border-[#D8BEA3] hover:border-[#382923]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search, Mobile Filter Trigger, & Sort Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#765548]"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by garment, fabric, colour, or keyword..."
            className="w-full pl-10 pr-9 py-2.5 bg-white border border-[#D8BEA3] text-sm text-[#382923] focus:outline-none focus:border-[#382923]"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#765548] hover:text-[#382923]"
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden px-3.5 py-2.5 bg-white border border-[#D8BEA3] text-xs uppercase tracking-wider text-[#382923] inline-flex items-center gap-1.5"
          >
            <SlidersHorizontal size={14} />
            <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs uppercase tracking-wider text-[#765548] hidden sm:inline">
              Sort:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2.5 bg-white border border-[#D8BEA3] text-xs uppercase tracking-wider text-[#382923] focus:outline-none focus:border-[#382923]"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="bestselling">Best Selling</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Layout: Desktop Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-white border border-[#EFE4D8] p-6 sticky top-28">
            {FilterPanel}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {catalogError ? (
            <div className="text-center py-16 bg-white border border-[#D8BEA3] px-6 space-y-4">
              <h3 className="font-serif text-2xl text-[#382923]">Unable to Load Catalogue</h3>
              <p className="text-sm text-[#765548]">{catalogError}</p>
              <button
                type="button"
                onClick={refreshCatalog}
                className="px-6 py-3 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-widest inline-flex items-center gap-2"
              >
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          ) : catalogLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
              {[...Array(6)].map((_, idx) => (
                <div key={idx} className="aspect-[4/5] bg-[#EFE4D8]/60 animate-pulse" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white border border-[#EFE4D8] px-6">
              <h3 className="font-serif text-2xl text-[#382923] mb-2">No matching pieces found</h3>
              <p className="text-sm text-[#765548] mb-6">
                {debouncedSearch
                  ? `No pieces matched "${debouncedSearch}".`
                  : 'Try adjusting your filters or exploring another curated collection.'}
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-7 py-3 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em]"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Load More Pagination */}
              <div className="mt-10 flex flex-col items-center gap-3">
                <p className="text-xs text-[#765548]">
                  Showing {paginatedProducts.length} of {filteredProducts.length} pieces
                  {minPrice || maxPrice
                    ? ` (${minPrice ? formatPrice(minPrice) : '₹0'} – ${maxPrice ? formatPrice(maxPrice) : 'Any'})`
                    : ''}
                </p>
                {page < totalPages && (
                  <button
                    type="button"
                    onClick={() => setPage((p) => p + 1)}
                    className="px-8 py-3 border border-[#382923] text-[#382923] text-xs uppercase tracking-[0.2em] hover:bg-[#382923] hover:text-[#FAF7F2] transition-colors"
                  >
                    Load More Pieces
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#382923]/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-80 max-w-[85vw] bg-[#FAF7F2] h-full p-6 overflow-y-auto shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute top-4 right-4 text-[#765548] hover:text-[#382923]"
              aria-label="Close filters"
            >
              <X size={20} />
            </button>
            {FilterPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-3 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.18em]"
            >
              Show {filteredProducts.length} Pieces
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
