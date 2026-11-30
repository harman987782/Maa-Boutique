import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

const filterTabs = [
  'All',
  'New Arrivals',
  'Western Wear',
  'Ethnic Wear',
  'Dresses',
  'Co-ord Sets',
  'Tops',
  'Sale / Offers',
];

export default function ShopPage() {
  const { products, catalogLoading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('sale') === 'true'
    ? 'Sale / Offers'
    : searchParams.get('category') || 'All';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');

  useEffect(() => {
    if (searchParams.get('sale') === 'true') {
      setSelectedCategory('Sale / Offers');
    } else if (searchParams.get('category')) {
      setSelectedCategory(searchParams.get('category'));
    } else {
      setSelectedCategory('All');
    }
    setSearchTerm(searchParams.get('search') || '');
    setSortBy(searchParams.get('sort') || 'newest');
  }, [searchParams]);

  function handleTabChange(tab) {
    setSelectedCategory(tab);
    const next = new URLSearchParams(searchParams);
    next.delete('sale');
    if (tab === 'All') {
      next.delete('category');
    } else if (tab === 'Sale / Offers') {
      next.delete('category');
      next.set('sale', 'true');
    } else {
      next.set('category', tab);
    }
    setSearchParams(next);
  }

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory === 'New Arrivals') {
      list = list.filter((p) => p.isNewArrival);
    } else if (selectedCategory === 'Sale / Offers') {
      list = list.filter((p) => p.discountPercent > 0);
    } else if (selectedCategory !== 'All') {
      list = list.filter(
        (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    const effectivePrice = (p) => (p.discountPrice != null ? p.discountPrice : p.price);
    if (sortBy === 'price-asc') {
      list.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => effectivePrice(b) - effectivePrice(a));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return list;
  }, [products, selectedCategory, searchTerm, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 page-transition">
      {/* Page Header */}
      <div className="border-b border-[#E6DDD3] pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] mb-2">
            Maa Boutique Collection
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">
            {selectedCategory === 'All' ? 'Shop All Pieces' : selectedCategory}
          </h1>
        </div>
        <p className="text-xs uppercase tracking-[0.15em] text-[#6E5D55]">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'Piece' : 'Pieces'} Available
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
        {filterTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => handleTabChange(tab)}
            className={`px-4 py-2 text-xs uppercase tracking-[0.14em] whitespace-nowrap border transition-colors ${
              selectedCategory === tab
                ? 'bg-[#3D302B] text-[#F8F5F0] border-[#3D302B]'
                : 'bg-[#FBF9F6] text-[#3D302B] border-[#D8BBA8] hover:border-[#3D302B]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search & Sort Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-10">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E5D55]"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by garment, fabric, or style..."
            className="w-full pl-10 pr-9 py-2.5 bg-[#FBF9F6] border border-[#D8BBA8] text-sm text-[#3D302B] focus:outline-none focus:border-[#3D302B]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E5D55] hover:text-[#3D302B]"
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <SlidersHorizontal size={15} className="text-[#6E5D55]" />
          <label htmlFor="sort-select" className="text-xs uppercase tracking-wider text-[#6E5D55]">
            Sort:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3.5 py-2.5 bg-[#FBF9F6] border border-[#D8BBA8] text-xs uppercase tracking-wider text-[#3D302B] focus:outline-none focus:border-[#3D302B]"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {catalogLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, idx) => (
            <div key={idx} className="aspect-[3/4] bg-[#E8D5C4]/40 animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-[#FBF9F6] border border-[#E6DDD3] px-6">
          <h3 className="font-serif text-2xl text-[#3D302B] mb-2">No matching pieces found</h3>
          <p className="text-sm text-[#6E5D55] mb-6">
            Try adjusting your search or exploring another curated collection.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              handleTabChange('All');
            }}
            className="px-7 py-3 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em]"
          >
            View All Pieces
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
