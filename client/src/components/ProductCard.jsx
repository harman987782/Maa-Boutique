import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/api';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useStore();
  const wishlisted = isInWishlist(product._id);
  const currentPrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;

  return (
    <article className="group bg-[#FBF9F6] border border-[#E6DDD3] flex flex-col transition-all duration-300 hover:shadow-[0_14px_34px_rgba(61,48,43,0.08)]">
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#E8D5C4]/30">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images?.[0] || '/images/hero-banner.jpg'}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        {/* Discount & New Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.discountPercent > 0 && (
            <span className="px-2.5 py-1 bg-[#3D302B] text-[#F8F5F0] text-[10px] tracking-[0.12em] uppercase font-medium">
              -{product.discountPercent}% Off
            </span>
          )}
          {product.isNewArrival && (
            <span className="px-2.5 py-1 bg-[#F8F5F0]/90 text-[#3D302B] text-[10px] tracking-[0.12em] uppercase font-medium border border-[#D8BBA8]">
              New
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label="Toggle Wishlist"
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-200 ${
            wishlisted
              ? 'bg-[#3D302B] text-[#C5A477]'
              : 'bg-[#F8F5F0]/85 text-[#3D302B] hover:bg-[#3D302B] hover:text-[#F8F5F0]'
          }`}
        >
          <Heart size={15} fill={wishlisted ? '#C5A477' : 'none'} />
        </button>

        {/* Quick View & Add to Cart Overlay */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-100 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="flex-1 py-2.5 px-3 bg-[#F8F5F0]/95 backdrop-blur-sm text-[#3D302B] text-[11px] uppercase tracking-[0.12em] font-medium flex items-center justify-center gap-1.5 hover:bg-[#E8D5C4] transition-colors"
          >
            <Eye size={14} />
            <span>Quick View</span>
          </button>
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            className="flex-1 py-2.5 px-3 bg-[#3D302B] text-[#F8F5F0] text-[11px] uppercase tracking-[0.12em] font-medium flex items-center justify-center gap-1.5 hover:bg-[#C5A477] transition-colors disabled:opacity-50"
          >
            <ShoppingBag size={14} />
            <span>{product.stock === 0 ? 'Sold Out' : 'Add to Bag'}</span>
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E5D55]">
              {product.category}
            </span>
            <div className="flex items-center gap-1 text-xs text-[#3D302B]">
              <Star size={12} className="text-[#C5A477] fill-[#C5A477]" />
              <span className="font-medium">{Number(product.rating || 4.8).toFixed(1)}</span>
              <span className="text-[#6E5D55] text-[11px]">({product.numReviews || 18})</span>
            </div>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="font-serif text-base sm:text-[17px] text-[#3D302B] hover:text-[#C5A477] transition-colors line-clamp-1 block"
          >
            {product.name}
          </Link>
        </div>

        {/* Price Row */}
        <div className="flex items-baseline gap-2.5">
          <span className="text-sm sm:text-base font-semibold text-[#3D302B]">
            {formatPrice(currentPrice)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-[#6E5D55] line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* Colors & Sizes */}
        <div className="pt-2 border-t border-[#E6DDD3] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" title="Available Colors">
            {(product.colors || []).slice(0, 4).map((color) => (
              <span
                key={color.name}
                title={color.name}
                className="w-3.5 h-3.5 rounded-full border border-[#D8BBA8]"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
          <span className="text-[11px] text-[#6E5D55] tracking-wider">
            {(product.sizes || []).join(' · ')}
          </span>
        </div>
      </div>
    </article>
  );
}
