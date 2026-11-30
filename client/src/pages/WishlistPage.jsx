import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/api';

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 page-transition">
      <div className="border-b border-[#E6DDD3] pb-6 mb-10 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] mb-2">
            Saved Curations
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">Your Wishlist</h1>
        </div>
        <span className="text-xs uppercase tracking-wider text-[#6E5D55]">
          {wishlist.length} {wishlist.length === 1 ? 'Item' : 'Items'}
        </span>
      </div>

      {wishlist.length === 0 ? (
        <div className="text-center py-20 bg-[#FBF9F6] border border-[#E6DDD3] px-6">
          <Heart size={36} className="mx-auto text-[#C5A477] mb-4" strokeWidth={1.4} />
          <h2 className="font-serif text-2xl text-[#3D302B] mb-2">Your wishlist is empty</h2>
          <p className="text-sm text-[#6E5D55] mb-6 max-w-md mx-auto">
            Save your favourite silk dresses, ethnic ensembles, and tailored separates to revisit
            anytime.
          </p>
          <Link
            to="/shop"
            className="inline-block px-8 py-3.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] hover:bg-[#C5A477] transition-colors"
          >
            Explore Collections
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlist.map((product) => {
            const price = product.discountPrice ?? product.price;
            return (
              <div
                key={product._id}
                className="bg-[#FBF9F6] border border-[#E6DDD3] flex flex-col justify-between"
              >
                <Link to={`/product/${product.slug}`} className="aspect-[3/4] overflow-hidden block">
                  <img
                    src={product.images?.[0] || '/images/hero-banner.jpg'}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="p-4 space-y-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#6E5D55]">
                      {product.category}
                    </p>
                    <Link
                      to={`/product/${product.slug}`}
                      className="font-serif text-base text-[#3D302B] hover:text-[#C5A477] line-clamp-1"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm font-semibold text-[#3D302B] mt-1">{formatPrice(price)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="flex-1 py-2.5 bg-[#3D302B] text-[#F8F5F0] text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[#C5A477] transition-colors"
                    >
                      <ShoppingBag size={13} />
                      <span>Move to Bag</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className="p-2.5 border border-[#D8BBA8] text-[#6E5D55] hover:text-[#3D302B] hover:border-[#3D302B]"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 size={15} />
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
