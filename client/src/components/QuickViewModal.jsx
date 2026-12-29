import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice, resolveImageUrl } from '../utils/api';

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

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') setQuickViewProduct(null);
    }
    if (quickViewProduct) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickViewProduct, setQuickViewProduct]);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const currentPrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const wishlisted = isInWishlist(product._id);
  const matchedColor = (product.colors || []).find((c) => c.name === selectedColor);
  const displayImage = resolveImageUrl(matchedColor?.image || product.images?.[0]);
  const outOfStock = Number(product.stock) <= 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#382923]/60 backdrop-blur-xs"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        className="bg-[#FAF7F2] border border-[#D8BEA3] max-w-3xl w-full grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl relative page-transition max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-[#382923] hover:bg-[#382923] hover:text-white transition-colors"
          aria-label="Close Quick View"
        >
          <X size={18} />
        </button>

        {/* Left Image */}
        <div className="aspect-[4/5] bg-[#EFE4D8]/40">
          <img
            src={displayImage}
            alt={product.name}
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* Right Details */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between pr-8">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#765548]">
                {product.category}
              </span>
              {product.numReviews > 0 && (
                <div className="flex items-center gap-1 text-xs">
                  <Star size={13} className="text-[#AF8B5C] fill-[#AF8B5C]" />
                  <span className="font-medium">{product.rating}</span>
                </div>
              )}
            </div>

            <h2 className="font-serif text-2xl text-[#382923] leading-snug">{product.name}</h2>

            <div className="flex items-baseline gap-3">
              <span className="text-xl font-semibold text-[#382923]">
                {formatPrice(currentPrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-sm text-[#765548] line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="text-xs text-[#AF8B5C] font-medium">
                    Save {product.discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-[#765548] leading-relaxed line-clamp-3">
              {product.description}
            </p>

            {product.colors?.length > 0 && (
              <div className="pt-2">
                <p className="text-xs uppercase tracking-wider text-[#382923] mb-2">
                  Color: <span className="text-[#765548]">{selectedColor}</span>
                </p>
                <div className="flex items-center gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        selectedColor === c.name
                          ? 'border-[#382923] scale-110'
                          : 'border-[#D8BEA3]'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {product.sizes?.length > 0 && (
              <div className="pt-2">
                <p className="text-xs uppercase tracking-wider text-[#382923] mb-2">Size</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-1.5 text-xs border transition-colors ${
                        selectedSize === size
                          ? 'bg-[#382923] text-[#FAF7F2] border-[#382923]'
                          : 'bg-white text-[#382923] border-[#D8BEA3] hover:border-[#382923]'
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
                disabled={outOfStock}
                onClick={() => {
                  addToCart(product, { size: selectedSize, color: selectedColor });
                  setQuickViewProduct(null);
                }}
                className="flex-1 py-3 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.18em] font-medium flex items-center justify-center gap-2 hover:bg-[#AF8B5C] transition-colors disabled:opacity-50"
              >
                <ShoppingBag size={15} />
                <span>{outOfStock ? 'Sold Out' : 'Add to Bag'}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className="px-4 py-3 border border-[#D8BEA3] text-[#382923] hover:border-[#382923] transition-colors"
                aria-label="Save to Wishlist"
              >
                <Heart
                  size={16}
                  fill={wishlisted ? '#AF8B5C' : 'none'}
                  className={wishlisted ? 'text-[#AF8B5C]' : ''}
                />
              </button>
            </div>

            <Link
              to={`/product/${product.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] text-[#382923] hover:text-[#AF8B5C] transition-colors"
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
