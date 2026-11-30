import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/api';

export default function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('Champagne');

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes?.[0] || 'M');
      setSelectedColor(quickViewProduct.colors?.[0]?.name || 'Champagne');
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const currentPrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const wishlisted = isInWishlist(product._id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D302B]/55 backdrop-blur-xs">
      <div className="bg-[#F8F5F0] border border-[#D8BBA8] max-w-3xl w-full grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl relative page-transition">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[#F8F5F0]/90 flex items-center justify-center text-[#3D302B] hover:bg-[#3D302B] hover:text-[#F8F5F0] transition-colors"
          aria-label="Close Quick View"
        >
          <X size={18} />
        </button>

        {/* Left Image */}
        <div className="aspect-[3/4] bg-[#E8D5C4]/30">
          <img
            src={product.images?.[0] || '/images/hero-banner.jpg'}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right Details */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#6E5D55]">
                {product.category}
              </span>
              <div className="flex items-center gap-1 text-xs">
                <Star size={13} className="text-[#C5A477] fill-[#C5A477]" />
                <span className="font-medium">{product.rating}</span>
              </div>
            </div>

            <h2 className="font-serif text-2xl text-[#3D302B] leading-snug">{product.name}</h2>

            <div className="flex items-baseline gap-3">
              <span className="text-xl font-semibold text-[#3D302B]">
                {formatPrice(currentPrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-sm text-[#6E5D55] line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="text-xs text-[#B08E60] font-medium">
                    Save {product.discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-[#6E5D55] leading-relaxed line-clamp-3">
              {product.description}
            </p>

            {/* Color Selection */}
            {product.colors?.length > 0 && (
              <div className="pt-2">
                <p className="text-xs uppercase tracking-wider text-[#3D302B] mb-2">
                  Color: <span className="text-[#6E5D55]">{selectedColor}</span>
                </p>
                <div className="flex items-center gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        selectedColor === c.name
                          ? 'border-[#3D302B] scale-110'
                          : 'border-[#D8BBA8]'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes?.length > 0 && (
              <div className="pt-2">
                <p className="text-xs uppercase tracking-wider text-[#3D302B] mb-2">Size</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-1.5 text-xs border transition-colors ${
                        selectedSize === size
                          ? 'bg-[#3D302B] text-[#F8F5F0] border-[#3D302B]'
                          : 'bg-transparent text-[#3D302B] border-[#D8BBA8] hover:border-[#3D302B]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  addToCart(product, { size: selectedSize, color: selectedColor });
                  setQuickViewProduct(null);
                }}
                className="flex-1 py-3 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.18em] font-medium flex items-center justify-center gap-2 hover:bg-[#C5A477] transition-colors"
              >
                <ShoppingBag size={15} />
                <span>Add to Bag</span>
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className="px-4 py-3 border border-[#D8BBA8] text-[#3D302B] hover:border-[#3D302B] transition-colors"
                aria-label="Save to Wishlist"
              >
                <Heart size={16} fill={wishlisted ? '#C5A477' : 'none'} className={wishlisted ? 'text-[#C5A477]' : ''} />
              </button>
            </div>

            <Link
              to={`/product/${product.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] text-[#3D302B] hover:text-[#C5A477] transition-colors"
            >
              <span>View Full Details</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
