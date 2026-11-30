import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/api';

export default function CartPage() {
  const { cart, cartStats, updateCartQuantity, removeFromCart } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 page-transition">
      <div className="border-b border-[#E6DDD3] pb-6 mb-10 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] mb-2">
            Atelier Selection
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">Shopping Bag</h1>
        </div>
        <span className="text-xs uppercase tracking-wider text-[#6E5D55]">
          {cartStats.itemCount} {cartStats.itemCount === 1 ? 'Piece' : 'Pieces'}
        </span>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-20 bg-[#FBF9F6] border border-[#E6DDD3] px-6">
          <ShoppingBag size={36} className="mx-auto text-[#C5A477] mb-4" strokeWidth={1.4} />
          <h2 className="font-serif text-2xl text-[#3D302B] mb-2">Your shopping bag is empty</h2>
          <p className="text-sm text-[#6E5D55] mb-6 max-w-md mx-auto">
            Discover our latest silk dresses, hand-embroidered ethnic wear, and tailored co-ord
            sets.
          </p>
          <Link
            to="/shop"
            className="inline-block px-8 py-3.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] hover:bg-[#C5A477] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Cart Items */}
          <div className="lg:col-span-8 divide-y divide-[#E6DDD3] border-t border-b border-[#E6DDD3]">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="py-6 flex gap-4 sm:gap-6 items-start"
              >
                <Link
                  to={`/product/${item.slug}`}
                  className="w-24 sm:w-28 aspect-[3/4] bg-[#E8D5C4]/30 shrink-0 overflow-hidden"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <Link
                      to={`/product/${item.slug}`}
                      className="font-serif text-lg text-[#3D302B] hover:text-[#C5A477] transition-colors"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#6E5D55] uppercase tracking-wider">
                      Size: {item.size} &nbsp;•&nbsp; Color: {item.color}
                    </p>
                    <p className="text-sm font-medium text-[#3D302B]">
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 sm:gap-6">
                    <div className="flex items-center border border-[#D8BBA8] bg-[#FBF9F6]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.size, item.color, item.quantity - 1)
                        }
                        className="p-2 text-[#3D302B] hover:bg-[#E8D5C4]/50"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-3 text-xs font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.size, item.color, item.quantity + 1)
                        }
                        className="p-2 text-[#3D302B] hover:bg-[#E8D5C4]/50"
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <p className="text-sm font-semibold text-[#3D302B] min-w-[64px] text-right">
                      {formatPrice(item.price * item.quantity)}
                    </p>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.size, item.color)}
                      className="text-[#6E5D55] hover:text-[#3D302B] p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="bg-[#FBF9F6] border border-[#E6DDD3] p-6 sm:p-8 space-y-6 sticky top-28">
              <h2 className="font-serif text-2xl text-[#3D302B] border-b border-[#E6DDD3] pb-4">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-[#6E5D55]">
                  <span>Subtotal</span>
                  <span className="text-[#3D302B] font-medium">
                    {formatPrice(cartStats.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#6E5D55]">
                  <span>Express Shipping</span>
                  <span className="text-[#3D302B] font-medium">
                    {cartStats.shipping === 0 ? 'Complimentary' : formatPrice(cartStats.shipping)}
                  </span>
                </div>
                {cartStats.shipping > 0 && (
                  <p className="text-[11px] text-[#B08E60]">
                    Add {formatPrice(200 - cartStats.subtotal)} more for complimentary express
                    shipping.
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-[#E6DDD3] flex justify-between items-baseline">
                <span className="text-xs uppercase tracking-[0.18em] text-[#3D302B] font-medium">
                  Estimated Total
                </span>
                <span className="font-serif text-2xl text-[#3D302B]">
                  {formatPrice(cartStats.total)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="w-full py-4 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] font-medium flex items-center justify-center gap-2 hover:bg-[#C5A477] transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={15} />
              </Link>

              <Link
                to="/shop"
                className="block text-center text-xs uppercase tracking-[0.16em] text-[#6E5D55] hover:text-[#3D302B]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
