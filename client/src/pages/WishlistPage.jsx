import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice, resolveImageUrl } from '../utils/api';

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();

  function handleMoveToBag(product) {
    const added = addToCart(product);
    if (added) toggleWishlist(product);
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-14 page-transition">
      <div className="border-b border-[#EFE4D8] pb-5 mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] mb-1.5">
            Saved Curations
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#382923]">Your Wishlist</h1>
        </div>
        <span className="text-xs uppercase tracking-wider text-[#765548]">
          {wishlist.length} {wishlist.length === 1 ? 'Item' : 'Items'}
        </span>
      </div>

      {wishlist.length === 0 ? (
        <div className="text-center py-16 bg-white border border-[#EFE4D8] px-6">
          <Heart size={36} className="mx-auto text-[#AF8B5C] mb-4" strokeWidth={1.4} />
          <h2 className="font-serif text-2xl text-[#382923] mb-2">Your wishlist is empty</h2>
          <p className="text-sm text-[#765548] mb-6 max-w-md mx-auto">
            Save your favourite Punjabi suits, silk dresses, handbags, and jewellery to revisit
            anytime.
          </p>
          <Link
            to="/shop"
            className="inline-block px-8 py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] hover:bg-[#AF8B5C] transition-colors"
          >
            Explore Collections
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {wishlist.map((product) => {
            const price = product.discountPrice ?? product.price;
            const outOfStock = Number(product.stock) <= 0;
            return (
              <div
                key={product._id}
                className="bg-white border border-[#EFE4D8] flex flex-col justify-between"
              >
                <Link
                  to={`/product/${product.slug}`}
                  className="aspect-[4/5] overflow-hidden block bg-[#FAF7F2]"
                >
                  <img
                    src={resolveImageUrl(product.images?.[0])}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="p-3 sm:p-4 space-y-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#765548] truncate">
                      {product.category}
                    </p>
                    <Link
                      to={`/product/${product.slug}`}
                      className="font-serif text-sm sm:text-base text-[#382923] hover:text-[#AF8B5C] line-clamp-1 block"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm font-semibold text-[#382923] mt-1">
                      {formatPrice(price)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleMoveToBag(product)}
                      className="flex-1 py-2.5 bg-[#382923] text-[#FAF7F2] text-[10px] sm:text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[#AF8B5C] transition-colors disabled:opacity-50"
                    >
                      <ShoppingBag size={13} />
                      <span>{outOfStock ? 'Sold Out' : 'Move to Bag'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className="p-2.5 border border-[#D8BEA3] text-[#765548] hover:text-[#382923] hover:border-[#382923]"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
