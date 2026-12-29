import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Lock, ShoppingBag, Tag, X, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest, calculateCartTotals, formatPrice, resolveImageUrl } from '../utils/api';

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const isBuyNowMode = searchParams.get('mode') === 'buy-now';

  const {
    cart,
    buyNowItem,
    setBuyNowItem,
    clearCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    refreshCatalog,
    showToast,
  } = useStore();
  const { user, addAddress } = useAuth();

  const checkoutItems = isBuyNowMode && buyNowItem ? [buyNowItem] : cart;
  const savedAddresses = user?.addresses || [];

  const defaultAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];

  const [form, setForm] = useState({
    customerName: defaultAddr?.fullName || user?.name || '',
    customerEmail: user?.email || '',
    customerPhone: defaultAddr?.phone || user?.phone || '',
    street: defaultAddr?.street || user?.address?.street || '',
    city: defaultAddr?.city || user?.address?.city || '',
    state: defaultAddr?.state || user?.address?.state || '',
    postalCode: defaultAddr?.postalCode || user?.address?.postalCode || '',
    country: defaultAddr?.country || user?.address?.country || 'India',
    paymentMethod: 'Cash on Delivery',
    saveAddress: false,
  });

  const [couponInput, setCouponInput] = useState('');
  const [couponErr, setCouponErr] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const idempotencyRef = useRef(
    `ord_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  );

  const summary = useMemo(() => {
    const subtotal = checkoutItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    let discount = 0;
    if (appliedCoupon) {
      discount =
        appliedCoupon.type === 'percentage'
          ? Math.round((subtotal * appliedCoupon.value) / 100)
          : Math.round(appliedCoupon.value);
      if (appliedCoupon.maxDiscount) discount = Math.min(discount, appliedCoupon.maxDiscount);
    }
    return calculateCartTotals(subtotal, discount);
  }, [checkoutItems, appliedCoupon]);

  function handleSelectAddress(addr) {
    setForm((prev) => ({
      ...prev,
      customerName: addr.fullName,
      customerPhone: addr.phone,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country || 'India',
    }));
  }

  function handleChange(e) {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [e.target.name]: value }));
  }

  async function handleApplyCoupon(e) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponErr('');
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err) {
      setCouponErr(err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting || checkoutItems.length === 0) return;

    setFormError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (form.customerPhone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (form.postalCode.trim().length < 5) {
      setFormError('Please enter a valid PIN / postal code.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          customerPhone: form.customerPhone,
          shippingAddress: {
            street: form.street,
            city: form.city,
            state: form.state,
            postalCode: form.postalCode,
            country: form.country,
          },
          items: checkoutItems.map((c) => ({
            productId: c.productId,
            name: c.name,
            image: c.image,
            price: c.price,
            quantity: c.quantity,
            size: c.size,
            color: c.color,
          })),
          paymentMethod: form.paymentMethod,
          couponCode: appliedCoupon?.code || null,
          idempotencyKey: idempotencyRef.current,
          clearUserCart: !isBuyNowMode,
        }),
      });

      if (user && form.saveAddress) {
        await addAddress({
          label: 'Saved Checkout',
          fullName: form.customerName,
          phone: form.customerPhone,
          street: form.street,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        }).catch(() => {});
      }

      setConfirmedOrder(data.order);
      if (isBuyNowMode) {
        setBuyNowItem(null);
      } else {
        clearCart();
      }
      await refreshCatalog();
      showToast('Order placed! Thank you for shopping with Maa Boutique.');
    } catch (err) {
      setFormError(err.message);
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 page-transition">
        <div className="bg-white border border-[#D8BEA3] p-6 sm:p-10 text-center space-y-6">
          <CheckCircle2 size={46} className="mx-auto text-[#AF8B5C]" strokeWidth={1.5} />
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C]">
              Order Confirmed
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#382923]">
              Thank You, {confirmedOrder.customerName}
            </h1>
            <p className="text-sm text-[#765548]">
              Your atelier order <strong className="text-[#382923]">{confirmedOrder.orderNumber}</strong>{' '}
              has been saved and confirmed.
            </p>
          </div>

          <div className="bg-[#FAF7F2] border border-[#EFE4D8] p-5 text-left space-y-3">
            <div className="flex justify-between text-xs uppercase tracking-wider text-[#765548] border-b border-[#EFE4D8] pb-2.5">
              <span>Order ID</span>
              <span className="text-[#382923] font-medium">{confirmedOrder.orderNumber}</span>
            </div>
            <div className="space-y-2">
              {confirmedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm gap-3">
                  <span className="text-[#382923]">
                    {item.name} ({item.size}, {item.color}) × {item.quantity}
                  </span>
                  <span className="font-medium text-[#382923] shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#EFE4D8] pt-3 space-y-1 text-xs text-[#765548]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(confirmedOrder.subtotal)}</span>
              </div>
              {confirmedOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <span>Discount ({confirmedOrder.couponCode})</span>
                  <span>-{formatPrice(confirmedOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {confirmedOrder.shippingFee === 0
                    ? 'Complimentary'
                    : formatPrice(confirmedOrder.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>GST (5%)</span>
                <span>{formatPrice(confirmedOrder.taxAmount)}</span>
              </div>
            </div>
            <div className="border-t border-[#EFE4D8] pt-3 flex justify-between font-serif text-lg text-[#382923]">
              <span>Total</span>
              <span>{formatPrice(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/shop"
              className="px-7 py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] hover:bg-[#AF8B5C] transition-colors"
            >
              Continue Shopping
            </Link>
            <Link
              to="/account"
              className="px-7 py-3.5 border border-[#382923] text-[#382923] text-xs uppercase tracking-[0.2em] hover:bg-[#EFE4D8] transition-colors"
            >
              View Order History
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <ShoppingBag size={36} className="mx-auto text-[#AF8B5C]" />
        <h1 className="font-serif text-3xl text-[#382923]">Nothing to Checkout</h1>
        <p className="text-sm text-[#765548]">Add pieces to your shopping bag first.</p>
        <Link
          to="/shop"
          className="inline-block px-8 py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em]"
        >
          Explore Boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-14 page-transition">
      <div className="border-b border-[#EFE4D8] pb-5 mb-8">
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] mb-1.5">
          {isBuyNowMode ? 'Express Single-Item Checkout' : 'Complimentary Atelier Packaging'}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#382923]">Secure Checkout</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Saved Address Quick Selector */}
          {savedAddresses.length > 0 && (
            <div className="bg-white border border-[#EFE4D8] p-5 space-y-3">
              <p className="text-xs uppercase tracking-wider text-[#382923] font-medium flex items-center gap-1.5">
                <MapPin size={14} className="text-[#AF8B5C]" />
                <span>Saved Delivery Addresses</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => handleSelectAddress(addr)}
                    className="text-left p-3 border border-[#D8BEA3] bg-[#FAF7F2] hover:border-[#382923] text-xs space-y-1"
                  >
                    <p className="font-semibold text-[#382923]">
                      {addr.label} — {addr.fullName}
                    </p>
                    <p className="text-[#765548]">
                      {addr.street}, {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white border border-[#EFE4D8] p-5 sm:p-8 space-y-4">
            <h2 className="font-serif text-xl text-[#382923]">Contact &amp; Delivery Address</h2>

            {formError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="customerName"
                  required
                  value={form.customerName}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="customerEmail"
                  required
                  value={form.customerEmail}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                name="customerPhone"
                required
                value={form.customerPhone}
                onChange={handleChange}
                placeholder="+91 98200 00000"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                Street Address *
              </label>
              <input
                type="text"
                name="street"
                required
                value={form.street}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                  City *
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={form.city}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                  State *
                </label>
                <input
                  type="text"
                  name="state"
                  required
                  value={form.state}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                  PIN Code *
                </label>
                <input
                  type="text"
                  name="postalCode"
                  required
                  value={form.postalCode}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                  Country *
                </label>
                <input
                  type="text"
                  name="country"
                  required
                  value={form.country}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
                />
              </div>
            </div>

            {user && (
              <label className="inline-flex items-center gap-2 text-xs text-[#765548] cursor-pointer">
                <input
                  type="checkbox"
                  name="saveAddress"
                  checked={form.saveAddress}
                  onChange={handleChange}
                />
                <span>Save this delivery address to my account</span>
              </label>
            )}
          </div>

          <div className="bg-white border border-[#EFE4D8] p-5 sm:p-8 space-y-4">
            <h2 className="font-serif text-xl text-[#382923]">Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'Cash on Delivery', desc: 'Pay upon delivery' },
                { id: 'Demo Card / UPI (Test Mode)', desc: 'Simulated test checkout (no real charge)' },
              ].map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, paymentMethod: method.id }))}
                  className={`p-3.5 border text-left transition-colors ${
                    form.paymentMethod === method.id
                      ? 'bg-[#382923] text-[#FAF7F2] border-[#382923]'
                      : 'bg-[#FAF7F2] text-[#382923] border-[#D8BEA3]'
                  }`}
                >
                  <p className="text-xs uppercase tracking-wider font-medium">{method.id}</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      form.paymentMethod === method.id ? 'text-[#EFE4D8]' : 'text-[#765548]'
                    }`}
                  >
                    {method.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-[#EFE4D8] p-5 sm:p-7 space-y-5 sticky top-28">
            <h2 className="font-serif text-2xl text-[#382923] border-b border-[#EFE4D8] pb-3">
              Order Summary
            </h2>

            <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
              {checkoutItems.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex items-center gap-3"
                >
                  <div className="w-14 aspect-[4/5] bg-[#FAF7F2] border border-[#EFE4D8] p-0.5 shrink-0 flex items-center justify-center">
                    <img
                      src={resolveImageUrl(item.image)}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-sm text-[#382923] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#765548]">
                      {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-[#382923] shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="border-t border-[#EFE4D8] pt-4 space-y-2">
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-[#EFE4D8] px-3 py-2 text-xs">
                  <span>
                    Coupon <strong>{appliedCoupon.code}</strong> applied
                  </span>
                  <button type="button" onClick={removeCoupon}>
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (e.g. MAA10)"
                    className="flex-1 min-w-0 px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-xs uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-wider inline-flex items-center gap-1"
                  >
                    <Tag size={12} />
                    <span>Apply</span>
                  </button>
                </div>
              )}
              {couponErr && <p className="text-[11px] text-red-700">{couponErr}</p>}
            </div>

            <div className="border-t border-[#EFE4D8] pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#765548]">
                <span>Subtotal</span>
                <span className="text-[#382923]">{formatPrice(summary.subtotal)}</span>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <span>Discount</span>
                  <span>-{formatPrice(summary.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#765548]">
                <span>Shipping</span>
                <span className="text-[#382923]">
                  {summary.shipping === 0 ? 'Complimentary' : formatPrice(summary.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-[#765548]">
                <span>GST (5%)</span>
                <span className="text-[#382923]">{formatPrice(summary.tax)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-[#EFE4D8]">
                <span className="text-xs uppercase tracking-[0.18em] text-[#382923] font-medium">
                  Final Total
                </span>
                <span className="font-serif text-2xl text-[#382923]">
                  {formatPrice(summary.total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-medium flex items-center justify-center gap-2 hover:bg-[#AF8B5C] transition-colors disabled:opacity-60"
            >
              <Lock size={14} />
              <span>{submitting ? 'Confirming Order...' : 'Place Order'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
