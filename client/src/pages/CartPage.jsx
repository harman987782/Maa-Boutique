import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Heart, Tag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice, FREE_SHIPPING_THRESHOLD, resolveImageUrl } from '../utils/api';

export default function CartPage() {
  const {
    cart,
    cartStats,
    products,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isInWishlist,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    showToast,
  } = useStore();

  const [confirmClear, setConfirmClear] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  async function handleApplyCoupon(e) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponError('');
    setApplyingCoupon(true);
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err) {
      setCouponError(err.message);
    } finally {
      setApplyingCoupon(false);
    }
  }

  function handleMoveToWishlist(item) {
    const product = products.find((p) => p._id === item.productId) || {
      _id: item.productId,
      slug: item.slug,
      name: item.name,
      images: [item.image],
      price: item.originalPrice || item.price,
      discountPrice: item.price,
      category: 'Atelier',
      stock: item.stock || 10,
    };
    if (!isInWishlist(product._id)) {
      toggleWishlist(product);
    }
    removeFromCart(item.productId, item.size, item.color);
    showToast(`Moved "${item.name}" to wishlist`);
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-14 page-transition">
      <div className="border-b border-[#EFE4D8] pb-5 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] mb-1.5">
            Atelier Selection
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#382923]">Shopping Bag</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs uppercase tracking-wider text-[#765548]">
            {cartStats.itemCount} {cartStats.itemCount === 1 ? 'Piece' : 'Pieces'}
          </span>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="text-xs uppercase tracking-wider text-[#765548] hover:text-red-700 underline"
            >
              Clear Bag
            </button>
          )}
        </div>
      </div>

      {/* Clear Cart Confirmation Bar */}
      {confirmClear && (
        <div className="mb-6 bg-[#EFE4D8] border border-[#D8BEA3] p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#382923]">Remove all items from your shopping bag?</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                clearCart();
                setConfirmClear(false);
                showToast('Shopping bag cleared');
              }}
              className="px-4 py-2 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-wider"
            >
              Confirm Clear
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="px-4 py-2 bg-white border border-[#D8BEA3] text-xs uppercase tracking-wider text-[#382923]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {cart.length === 0 ? (
        <div className="text-center py-16 bg-white border border-[#EFE4D8] px-6">
          <ShoppingBag size={36} className="mx-auto text-[#AF8B5C] mb-4" strokeWidth={1.4} />
          <h2 className="font-serif text-2xl text-[#382923] mb-2">Your shopping bag is empty</h2>
          <p className="text-sm text-[#765548] mb-6 max-w-md mx-auto">
            Discover our latest Punjabi suits, silk dresses, kurti sets, and artisanal handbags.
          </p>
          <Link
            to="/shop"
            className="inline-block px-8 py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] hover:bg-[#AF8B5C] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Cart Items */}
          <div className="lg:col-span-8 divide-y divide-[#EFE4D8] border-y border-[#EFE4D8] bg-white px-3 sm:px-6">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="py-5 flex gap-3.5 sm:gap-5 items-start"
              >
                {/* Consistent Portrait Thumbnail (96px mobile / 128px desktop, neutral frame, never stretched) */}
                <Link
                  to={`/product/${item.slug}`}
                  className="w-[96px] sm:w-[128px] aspect-[4/5] bg-[#FAF7F2] border border-[#EFE4D8] p-1 shrink-0 overflow-hidden flex items-center justify-center"
                >
                  <img
                    src={resolveImageUrl(item.image)}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <Link
                        to={`/product/${item.slug}`}
                        className="font-serif text-base sm:text-lg text-[#382923] hover:text-[#AF8B5C] transition-colors block truncate"
                      >
                        {item.name}
                      </Link>
                      <p className="text-[11px] text-[#765548] uppercase tracking-wider">
                        Size: {item.size} &nbsp;•&nbsp; Colour: {item.color}
                      </p>
                      <p className="text-sm font-medium text-[#382923]">
                        Unit Price: {formatPrice(item.price)}
                      </p>
                    </div>

                    <p className="text-sm sm:text-base font-semibold text-[#382923] shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center border border-[#D8BEA3] bg-[#FAF7F2]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(
                            item.productId,
                            item.size,
                            item.color,
                            item.quantity - 1
                          )
                        }
                        className="p-2 text-[#382923] hover:bg-[#EFE4D8]"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="px-3 text-xs font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(
                            item.productId,
                            item.size,
                            item.color,
                            item.quantity + 1
                          )
                        }
                        className="p-2 text-[#382923] hover:bg-[#EFE4D8]"
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => handleMoveToWishlist(item)}
                        className="text-[#765548] hover:text-[#382923] inline-flex items-center gap-1"
                      >
                        <Heart size={13} />
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.size, item.color)}
                        className="text-[#765548] hover:text-red-700 inline-flex items-center gap-1"
                        aria-label="Remove item"
                      >
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary + Coupon */}
          <div className="lg:col-span-4">
            <div className="bg-white border border-[#EFE4D8] p-6 space-y-5 sticky top-28">
              <h2 className="font-serif text-2xl text-[#382923] border-b border-[#EFE4D8] pb-3">
                Order Summary
              </h2>

              {/* Coupon Form */}
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-wider text-[#765548] flex items-center gap-1.5">
                  <Tag size={12} className="text-[#AF8B5C]" />
                  <span>Promo / Coupon Code</span>
                </p>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-[#EFE4D8] px-3 py-2 text-xs">
                    <span className="font-medium text-[#382923]">
                      Applied: <strong>{appliedCoupon.code}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[#765548] hover:text-[#382923]"
                      aria-label="Remove coupon"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Try MAA10 or ATELIER500"
                      className="flex-1 min-w-0 px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-xs uppercase"
                    />
                    <button
                      type="submit"
                      disabled={applyingCoupon}
                      className="px-4 py-2 bg-[#382923] text-[#FAF7F2] text-[11px] uppercase tracking-wider hover:bg-[#AF8B5C]"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponError && <p className="text-[11px] text-red-700">{couponError}</p>}
              </div>

              <div className="space-y-2.5 text-sm border-t border-[#EFE4D8] pt-4">
                <div className="flex justify-between text-[#765548]">
                  <span>Subtotal</span>
                  <span className="text-[#382923] font-medium">
                    {formatPrice(cartStats.subtotal)}
                  </span>
                </div>
                {cartStats.discount > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>Coupon Discount</span>
                    <span>-{formatPrice(cartStats.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#765548]">
                  <span>Shipping</span>
                  <span className="text-[#382923] font-medium">
                    {cartStats.shipping === 0 ? 'Complimentary' : formatPrice(cartStats.shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-[#765548]">
                  <span>GST (5%)</span>
                  <span className="text-[#382923] font-medium">{formatPrice(cartStats.tax)}</span>
                </div>
                {cartStats.shipping > 0 && (
                  <p className="text-[11px] text-[#AF8B5C]">
                    Add {formatPrice(FREE_SHIPPING_THRESHOLD - (cartStats.subtotal - cartStats.discount))} more for complimentary shipping.
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#EFE4D8] flex justify-between items-baseline">
                <span className="text-xs uppercase tracking-[0.18em] text-[#382923] font-medium">
                  Total Payable
                </span>
                <span className="font-serif text-2xl text-[#382923]">
                  {formatPrice(cartStats.total)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="w-full py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-medium flex items-center justify-center gap-2 hover:bg-[#AF8B5C] transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={15} />
              </Link>

              <Link
                to="/shop"
                className="block text-center text-xs uppercase tracking-[0.16em] text-[#765548] hover:text-[#382923]"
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
