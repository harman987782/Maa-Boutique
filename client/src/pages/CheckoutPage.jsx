import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest, formatPrice } from '../utils/api';

export default function CheckoutPage() {
  const { cart, cartStats, clearCart, showToast } = useStore();
  const { user } = useAuth();

  const [form, setForm] = useState({
    customerName: user?.name || '',
    customerEmail: user?.email || '',
    customerPhone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || 'India',
    paymentMethod: 'Card / UPI',
  });

  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const data = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          userId: user?._id || null,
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
          items: cart.map((c) => ({
            productId: c.productId,
            name: c.name,
            image: c.image,
            price: c.price,
            quantity: c.quantity,
            size: c.size,
            color: c.color,
          })),
          paymentMethod: form.paymentMethod,
        }),
      });
      setConfirmedOrder(data.order);
      clearCart();
      showToast('Order confirmed! Thank you for shopping with Maa Boutique.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 page-transition">
        <div className="bg-[#FBF9F6] border border-[#D8BBA8] p-8 sm:p-12 text-center space-y-6">
          <CheckCircle2 size={46} className="mx-auto text-[#C5A477]" strokeWidth={1.5} />
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477]">
              Order Confirmed
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">
              Thank You, {confirmedOrder.customerName}
            </h1>
            <p className="text-sm text-[#6E5D55]">
              Your atelier order <strong className="text-[#3D302B]">{confirmedOrder.orderNumber}</strong>{' '}
              has been received and is being prepared with care.
            </p>
          </div>

          <div className="bg-[#F8F5F0] border border-[#E6DDD3] p-6 text-left space-y-4">
            <div className="flex justify-between text-xs uppercase tracking-wider text-[#6E5D55] border-b border-[#E6DDD3] pb-3">
              <span>Order Reference</span>
              <span className="text-[#3D302B] font-medium">{confirmedOrder.orderNumber}</span>
            </div>
            <div className="space-y-2.5">
              {confirmedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-[#3D302B]">
                    {item.name} ({item.size}, {item.color}) × {item.quantity}
                  </span>
                  <span className="font-medium text-[#3D302B]">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#E6DDD3] pt-3 flex justify-between font-serif text-lg text-[#3D302B]">
              <span>Total Paid</span>
              <span>{formatPrice(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              to="/shop"
              className="px-8 py-3.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] hover:bg-[#C5A477] transition-colors"
            >
              Continue Shopping
            </Link>
            <Link
              to="/account"
              className="px-8 py-3.5 border border-[#3D302B] text-[#3D302B] text-xs uppercase tracking-[0.2em] hover:bg-[#E8D5C4] transition-colors"
            >
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <ShoppingBag size={36} className="mx-auto text-[#C5A477] mb-4" />
        <h1 className="font-serif text-3xl text-[#3D302B] mb-2">Nothing to Checkout</h1>
        <p className="text-sm text-[#6E5D55] mb-6">Add pieces to your shopping bag first.</p>
        <Link
          to="/shop"
          className="px-8 py-3.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em]"
        >
          Explore Boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 page-transition">
      <div className="border-b border-[#E6DDD3] pb-6 mb-10">
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] mb-2">
          Complimentary Atelier Packaging
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">Secure Checkout</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-[#FBF9F6] border border-[#E6DDD3] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-xl text-[#3D302B]">Contact &amp; Shipping Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="customerName"
                  required
                  value={form.customerName}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="customerEmail"
                  required
                  value={form.customerEmail}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                name="customerPhone"
                required
                value={form.customerPhone}
                onChange={handleChange}
                placeholder="+91 98200 00000"
                className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1.5">
                Street Address *
              </label>
              <input
                type="text"
                name="street"
                required
                value={form.street}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={form.city}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1.5">
                  State *
                </label>
                <input
                  type="text"
                  name="state"
                  required
                  value={form.state}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1.5">
                  Postal Code *
                </label>
                <input
                  type="text"
                  name="postalCode"
                  required
                  value={form.postalCode}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
                />
              </div>
            </div>
          </div>

          <div className="bg-[#FBF9F6] border border-[#E6DDD3] p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-xl text-[#3D302B]">Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {['Card / UPI', 'Net Banking', 'Cash on Delivery'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, paymentMethod: method }))}
                  className={`py-3 px-4 border text-xs uppercase tracking-wider transition-colors ${
                    form.paymentMethod === method
                      ? 'bg-[#3D302B] text-[#F8F5F0] border-[#3D302B]'
                      : 'bg-[#F8F5F0] text-[#3D302B] border-[#D8BBA8]'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <div className="bg-[#FBF9F6] border border-[#E6DDD3] p-6 sm:p-8 space-y-6 sticky top-28">
            <h2 className="font-serif text-2xl text-[#3D302B] border-b border-[#E6DDD3] pb-4">
              Order Summary
            </h2>

            <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex items-center gap-3.5"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-18 object-cover bg-[#E8D5C4]/30 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-sm text-[#3D302B] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#6E5D55]">
                      {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-[#3D302B]">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E6DDD3] pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#6E5D55]">
                <span>Subtotal</span>
                <span className="text-[#3D302B]">{formatPrice(cartStats.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6E5D55]">
                <span>Shipping</span>
                <span className="text-[#3D302B]">
                  {cartStats.shipping === 0 ? 'Complimentary' : formatPrice(cartStats.shipping)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-[#E6DDD3]">
                <span className="text-xs uppercase tracking-[0.18em] text-[#3D302B] font-medium">
                  Total
                </span>
                <span className="font-serif text-2xl text-[#3D302B]">
                  {formatPrice(cartStats.total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] font-medium flex items-center justify-center gap-2 hover:bg-[#C5A477] transition-colors disabled:opacity-60"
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
