import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice, resolveImageUrl } from '../utils/api';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useStore();
  const wishlisted = isInWishlist(product._id);
  const currentPrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const primaryImage = resolveImageUrl(product.images?.[0]);
  const secondaryImage = product.images?.[1] ? resolveImageUrl(product.images[1]) : null;
  const outOfStock = Number(product.stock) <= 0;

  return (
    <article className="group bg-white border border-[#EFE4D8] flex flex-col transition-all duration-300 hover:shadow-[0_12px_30px_rgba(56,41,35,0.08)] min-w-0">
      {/* 4:5 Portrait Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#FAF7F2]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-cover object-top transition-all duration-700 ${
              secondaryImage ? 'group-hover:opacity-0' : 'group-hover:scale-105'
            }`}
          />
          {secondaryImage && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              loading="lazy"
              className="hidden sm:block absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
          {product.discountPercent > 0 && (
            <span className="px-2 py-0.5 bg-[#382923] text-[#FAF7F2] text-[10px] tracking-[0.1em] uppercase font-medium">
              -{product.discountPercent}%
            </span>
          )}
          {product.isNewArrival && (
            <span className="px-2 py-0.5 bg-white/90 text-[#382923] text-[10px] tracking-[0.1em] uppercase font-medium border border-[#D8BEA3]">
              New
            </span>
          )}
          {outOfStock && (
            <span className="px-2 py-0.5 bg-red-900/90 text-white text-[10px] tracking-[0.1em] uppercase font-medium">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors ${
            wishlisted
              ? 'bg-[#382923] text-[#AF8B5C]'
              : 'bg-white/90 text-[#382923] hover:bg-[#382923] hover:text-white'
          }`}
        >
          <Heart size={15} fill={wishlisted ? '#AF8B5C' : 'none'} />
        </button>

        {/* Desktop Quick View / Quick Add Hover Bar */}
        <div className="hidden sm:flex absolute inset-x-2.5 bottom-2.5 items-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="flex-1 py-2 px-2 bg-white/95 text-[#382923] text-[10px] uppercase tracking-[0.12em] font-medium flex items-center justify-center gap-1 hover:bg-[#EFE4D8] transition-colors"
          >
            <Eye size={13} />
            <span>Quick View</span>
          </button>
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={outOfStock}
            className="flex-1 py-2 px-2 bg-[#382923] text-[#FAF7F2] text-[10px] uppercase tracking-[0.12em] font-medium flex items-center justify-center gap-1 hover:bg-[#AF8B5C] transition-colors disabled:opacity-50"
          >
            <ShoppingBag size={13} />
            <span>{outOfStock ? 'Sold Out' : 'Add to Bag'}</span>
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2 min-w-0">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] uppercase tracking-[0.12em] text-[#765548] truncate">
              {product.category}
            </span>
            {product.numReviews > 0 && (
              <div className="flex items-center gap-0.5 text-[11px] text-[#382923] shrink-0">
                <Star size={11} className="text-[#AF8B5C] fill-[#AF8B5C]" />
                <span className="font-medium">{Number(product.rating).toFixed(1)}</span>
              </div>
            )}
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="font-serif text-sm sm:text-base text-[#382923] hover:text-[#AF8B5C] transition-colors line-clamp-1 block"
          >
            {product.name}
          </Link>
        </div>

        {/* Price & Stock */}
        <div className="flex items-baseline justify-between gap-2 flex-wrap">
          <div className="flex items-baseline gap-2">
            <span className="text-sm sm:text-base font-semibold text-[#382923]">
              {formatPrice(currentPrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#765548] line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          {!outOfStock && product.stock <= 6 && (
            <span className="text-[10px] text-[#AF8B5C] font-medium">
              Only {product.stock} left
            </span>
          )}
        </div>

        {/* Colour Swatches */}
        <div className="pt-2 border-t border-[#EFE4D8] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(product.colors || []).slice(0, 4).map((color) => (
              <span
                key={color.name}
                title={color.name}
                className="w-3 h-3 rounded-full border border-[#D8BEA3]"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
          <span className="text-[10px] text-[#765548] truncate">
            {(product.sizes || []).slice(0, 4).join(' · ')}
          </span>
        </div>

        {/* Mobile Touch-Friendly Actions (always accessible without hover) */}
        <div className="grid grid-cols-2 gap-1.5 pt-1 sm:hidden">
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="py-2 border border-[#D8BEA3] text-[#382923] text-[10px] uppercase tracking-wider font-medium"
          >
            Quick View
          </button>
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={outOfStock}
            className="py-2 bg-[#382923] text-[#FAF7F2] text-[10px] uppercase tracking-wider font-medium disabled:opacity-50"
          >
            {outOfStock ? 'Sold Out' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </article>
  );
}
