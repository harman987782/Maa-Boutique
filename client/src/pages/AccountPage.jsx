import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LogOut,
  Package,
  ShieldCheck,
  User as UserIcon,
  KeyRound,
  MapPin,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiRequest, formatPrice, resolveImageUrl } from '../utils/api';

export default function AccountPage() {
  const {
    user,
    loading,
    login,
    register,
    updateProfile,
    changePassword,
    addAddress,
    deleteAddress,
    logout,
  } = useAuth();
  const { showToast } = useStore();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '' });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', phone: user.phone || '' });
      setAddrForm((prev) => ({
        ...prev,
        fullName: user.name || '',
        phone: user.phone || '',
      }));
      apiRequest('/orders/my-orders')
        .then((data) => setOrders(data.orders || []))
        .catch(() => setOrders([]));
    }
  }, [user]);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(authForm.email, authForm.password);
        showToast('Welcome back to Maa Boutique');
      } else if (mode === 'register') {
        await register(authForm);
        showToast('Your Maa Boutique account has been created');
      } else {
        const res = await apiRequest('/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email: authForm.email }),
        });
        setAuthMessage(res.message);
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleProfileSave(e) {
    e.preventDefault();
    try {
      await updateProfile(profileForm);
      showToast('Profile details updated');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handlePasswordSave(e) {
    e.preventDefault();
    try {
      const res = await changePassword(pwdForm.currentPassword, pwdForm.newPassword);
      setPwdForm({ currentPassword: '', newPassword: '' });
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleAddAddress(e) {
    e.preventDefault();
    try {
      await addAddress(addrForm);
      setAddrForm({
        label: 'Home',
        fullName: user.name || '',
        phone: user.phone || '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
      });
      showToast('Delivery address saved');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleCancelOrder(orderId) {
    try {
      const res = await apiRequest(`/orders/${orderId}/cancel`, {
        method: 'PATCH',
        body: JSON.stringify({ reason: 'Cancelled by customer from My Account' }),
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(res.order);
      showToast('Order cancelled');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center text-sm text-[#765548]">
        Loading your atelier profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 page-transition">
        <div className="bg-white border border-[#D8BEA3] p-6 sm:p-8 space-y-5">
          <div className="text-center space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C]">
              Maa Boutique Client Portal
            </p>
            <h1 className="font-serif text-3xl text-[#382923]">
              {mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                  ? 'Create Account'
                  : 'Reset Password'}
            </h1>
          </div>

          <div className="grid grid-cols-2 border border-[#D8BEA3]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setAuthError('');
                setAuthMessage('');
              }}
              className={`py-2.5 text-xs uppercase tracking-wider ${
                mode === 'login' ? 'bg-[#382923] text-[#FAF7F2]' : 'text-[#382923]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setAuthError('');
                setAuthMessage('');
              }}
              className={`py-2.5 text-xs uppercase tracking-wider ${
                mode === 'register' ? 'bg-[#382923] text-[#FAF7F2]' : 'text-[#382923]'
              }`}
            >
              Register
            </button>
          </div>

          {authError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
              {authError}
            </p>
          )}
          {authMessage && (
            <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2">
              {authMessage}
            </p>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={authForm.phone}
                    onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs uppercase tracking-wider text-[#765548]">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setAuthError('');
                        setAuthMessage('');
                      }}
                      className="text-[11px] text-[#AF8B5C] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] hover:bg-[#AF8B5C] transition-colors disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Send Reset Link'}
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full text-xs text-[#765548] hover:text-[#382923] underline"
              >
                Back to Sign In
              </button>
            )}
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-14 page-transition">
      <div className="border-b border-[#EFE4D8] pb-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] mb-1">
            Welcome Back
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#382923]">{user.name}</h1>
          <p className="text-xs text-[#765548] mt-1">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="px-5 py-2.5 bg-[#AF8B5C] text-[#382923] text-xs uppercase tracking-wider font-medium inline-flex items-center gap-1.5 hover:bg-[#EFE4D8]"
            >
              <ShieldCheck size={15} />
              <span>Admin Dashboard</span>
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="px-5 py-2.5 border border-[#D8BEA3] text-[#382923] text-xs uppercase tracking-wider inline-flex items-center gap-1.5 hover:border-[#382923]"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
        {/* Left Column: Profile, Password, Saved Addresses */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#EFE4D8] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <UserIcon size={18} className="text-[#AF8B5C]" />
              <h2 className="font-serif text-xl text-[#382923]">Profile Details</h2>
            </div>
            <form onSubmit={handleProfileSave} className="space-y-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-widest hover:bg-[#AF8B5C]"
              >
                Update Profile
              </button>
            </form>
          </div>

          <div className="bg-white border border-[#EFE4D8] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound size={18} className="text-[#AF8B5C]" />
              <h2 className="font-serif text-xl text-[#382923]">Change Password</h2>
            </div>
            <form onSubmit={handlePasswordSave} className="space-y-3">
              <input
                type="password"
                required
                placeholder="Current Password"
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="New Password (min 6 chars)"
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 border border-[#382923] text-[#382923] text-xs uppercase tracking-widest hover:bg-[#EFE4D8]"
              >
                Update Password
              </button>
            </form>
          </div>

          {/* Saved Addresses */}
          <div className="bg-white border border-[#EFE4D8] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-[#AF8B5C]" />
              <h2 className="font-serif text-xl text-[#382923]">Saved Delivery Addresses</h2>
            </div>

            {(user.addresses || []).length > 0 && (
              <div className="space-y-2.5">
                {user.addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className="p-3 bg-[#FAF7F2] border border-[#EFE4D8] flex items-start justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#382923]">
                        {addr.label} — {addr.fullName}
                      </p>
                      <p className="text-[#765548]">
                        {addr.street}, {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p className="text-[#765548]">{addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr._id)}
                      className="text-[#765548] hover:text-red-700 p-1"
                      aria-label="Delete address"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddAddress} className="space-y-2.5 pt-2 border-t border-[#EFE4D8]">
              <p className="text-[11px] uppercase tracking-wider text-[#765548]">
                Add New Address
              </p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Label (Home/Work)"
                  value={addrForm.label}
                  onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                  className="px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={addrForm.fullName}
                  onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                  className="px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-xs"
                />
              </div>
              <input
                type="tel"
                required
                placeholder="Phone"
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-xs"
              />
              <input
                type="text"
                required
                placeholder="Street Address"
                value={addrForm.street}
                onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-xs"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="PIN"
                  value={addrForm.postalCode}
                  onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                  className="px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-widest hover:bg-[#AF8B5C]"
              >
                Save Address
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Order History */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center gap-2">
            <Package size={18} className="text-[#AF8B5C]" />
            <h2 className="font-serif text-2xl text-[#382923]">Order History</h2>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white border border-[#EFE4D8] p-10 text-center">
              <p className="text-sm text-[#765548] mb-4">You have not placed any orders yet.</p>
              <Link
                to="/shop"
                className="inline-block px-6 py-2.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-widest"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white border border-[#EFE4D8] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE4D8] pb-3">
                    <div>
                      <p className="font-serif text-lg text-[#382923]">{order.orderNumber}</p>
                      <p className="text-xs text-[#765548]">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-[#EFE4D8] text-[#382923] text-[11px] uppercase tracking-wider">
                        {order.status}
                      </span>
                      <span className="font-semibold text-sm text-[#382923]">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-xs text-[#765548]">
                        <img
                          src={resolveImageUrl(item.image)}
                          alt={item.name}
                          className="w-10 h-12 object-contain bg-[#FAF7F2] border border-[#EFE4D8]"
                        />
                        <span className="flex-1 text-[#382923] truncate">{item.name}</span>
                        <span className="shrink-0">
                          {item.size} · ×{item.quantity}
                        </span>
                        <span className="font-medium text-[#382923] shrink-0">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE4D8]">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="text-xs uppercase tracking-wider text-[#AF8B5C] hover:underline"
                    >
                      View Order Details
                    </button>
                    {['Pending', 'Confirmed'].includes(order.status) && (
                      <button
                        type="button"
                        onClick={() => handleCancelOrder(order._id)}
                        className="text-xs uppercase tracking-wider text-red-700 hover:underline"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Individual Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#382923]/60"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-[#FAF7F2] border border-[#D8BEA3] max-w-xl w-full p-6 sm:p-8 space-y-4 relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 text-[#765548] hover:text-[#382923]"
              aria-label="Close order details"
            >
              <X size={20} />
            </button>

            <h3 className="font-serif text-2xl text-[#382923]">{selectedOrder.orderNumber}</h3>
            <p className="text-xs text-[#765548]">
              Status: <strong className="text-[#382923]">{selectedOrder.status}</strong> • Payment:{' '}
              {selectedOrder.paymentMethod}
            </p>

            <div className="bg-white border border-[#EFE4D8] p-4 text-xs space-y-1">
              <p className="uppercase tracking-wider text-[#AF8B5C] font-medium">Shipping To</p>
              <p className="font-medium text-[#382923]">{selectedOrder.customerName}</p>
              <p className="text-[#765548]">
                {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city},{' '}
                {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.postalCode}
              </p>
              <p className="text-[#765548]">{selectedOrder.customerPhone}</p>
            </div>

            <div className="bg-white border border-[#EFE4D8] p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(selectedOrder.subtotal)}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <span>Discount ({selectedOrder.couponCode})</span>
                  <span>-{formatPrice(selectedOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {selectedOrder.shippingFee === 0
                    ? 'Complimentary'
                    : formatPrice(selectedOrder.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>GST (5%)</span>
                <span>{formatPrice(selectedOrder.taxAmount || 0)}</span>
              </div>
              <div className="flex justify-between font-serif text-base text-[#382923] pt-2 border-t border-[#EFE4D8]">
                <span>Total</span>
                <span>{formatPrice(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
