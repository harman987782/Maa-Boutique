import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Package, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiRequest, formatPrice } from '../utils/api';

export default function AccountPage() {
  const { user, loading, login, register, updateProfile, logout } = useAuth();
  const { showToast } = useStore();

  const [mode, setMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [orders, setOrders] = useState([]);
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        street: user.address?.street || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        postalCode: user.address?.postalCode || '',
      });
      apiRequest('/orders/my-orders')
        .then((data) => setOrders(data.orders || []))
        .catch(() => setOrders([]));
    }
  }, [user]);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(authForm.email, authForm.password);
        showToast('Welcome back to Maa Boutique');
      } else {
        await register(authForm);
        showToast('Your Maa Boutique account has been created');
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
      await updateProfile({
        name: profileForm.name,
        phone: profileForm.phone,
        address: {
          street: profileForm.street,
          city: profileForm.city,
          state: profileForm.state,
          postalCode: profileForm.postalCode,
          country: 'India',
        },
      });
      showToast('Profile details updated');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center text-sm text-[#6E5D55]">
        Loading your atelier profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 page-transition">
        <div className="bg-[#FBF9F6] border border-[#D8BBA8] p-8 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477]">
              Maa Boutique Client Portal
            </p>
            <h1 className="font-serif text-3xl text-[#3D302B]">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </h1>
          </div>

          <div className="grid grid-cols-2 border border-[#D8BBA8]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setAuthError('');
              }}
              className={`py-2.5 text-xs uppercase tracking-wider ${
                mode === 'login' ? 'bg-[#3D302B] text-[#F8F5F0]' : 'text-[#3D302B]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setAuthError('');
              }}
              className={`py-2.5 text-xs uppercase tracking-wider ${
                mode === 'register' ? 'bg-[#3D302B] text-[#F8F5F0]' : 'text-[#3D302B]'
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

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm focus:outline-none focus:border-[#3D302B]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] hover:bg-[#C5A477] transition-colors disabled:opacity-60"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="pt-4 border-t border-[#E6DDD3] space-y-2 text-xs text-[#6E5D55]">
            <p className="uppercase tracking-wider text-[10px] text-[#3D302B] font-medium">
              Demo Credentials
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setAuthForm({ ...authForm, email: 'riya@example.com', password: 'Customer@123' });
                }}
                className="px-3 py-1.5 bg-[#E8D5C4] text-[#3D302B] hover:bg-[#D8BBA8] transition-colors"
              >
                Fill Customer
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setAuthForm({
                    ...authForm,
                    email: 'admin@maaboutique.com',
                    password: 'Admin@123',
                  });
                }}
                className="px-3 py-1.5 bg-[#E8D5C4] text-[#3D302B] hover:bg-[#D8BBA8] transition-colors"
              >
                Fill Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 page-transition">
      <div className="border-b border-[#E6DDD3] pb-6 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] mb-1">
            Welcome Back
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">{user.name}</h1>
          <p className="text-xs text-[#6E5D55] mt-1">{user.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="px-5 py-2.5 bg-[#C5A477] text-[#3D302B] text-xs uppercase tracking-wider font-medium inline-flex items-center gap-1.5 hover:bg-[#E8D5C4]"
            >
              <ShieldCheck size={15} />
              <span>Admin Dashboard</span>
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="px-5 py-2.5 border border-[#D8BBA8] text-[#3D302B] text-xs uppercase tracking-wider inline-flex items-center gap-1.5 hover:border-[#3D302B]"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Profile Form */}
        <div className="lg:col-span-5 bg-[#FBF9F6] border border-[#E6DDD3] p-6 sm:p-8 h-fit">
          <div className="flex items-center gap-2 mb-5">
            <UserIcon size={18} className="text-[#C5A477]" />
            <h2 className="font-serif text-2xl text-[#3D302B]">Profile &amp; Address</h2>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2 bg-[#F8F5F0] border border-[#D8BBA8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                Phone
              </label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-3.5 py-2 bg-[#F8F5F0] border border-[#D8BBA8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                Street Address
              </label>
              <input
                type="text"
                value={profileForm.street}
                onChange={(e) => setProfileForm({ ...profileForm, street: e.target.value })}
                className="w-full px-3.5 py-2 bg-[#F8F5F0] border border-[#D8BBA8] text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="City"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="px-3 py-2 bg-[#F8F5F0] border border-[#D8BBA8] text-sm"
              />
              <input
                type="text"
                placeholder="State"
                value={profileForm.state}
                onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                className="px-3 py-2 bg-[#F8F5F0] border border-[#D8BBA8] text-sm"
              />
              <input
                type="text"
                placeholder="ZIP"
                value={profileForm.postalCode}
                onChange={(e) => setProfileForm({ ...profileForm, postalCode: e.target.value })}
                className="px-3 py-2 bg-[#F8F5F0] border border-[#D8BBA8] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.18em] hover:bg-[#C5A477] transition-colors"
            >
              Save Changes
            </button>
          </form>
        </div>

        {/* Orders History */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center gap-2">
            <Package size={18} className="text-[#C5A477]" />
            <h2 className="font-serif text-2xl text-[#3D302B]">Order History</h2>
          </div>

          {orders.length === 0 ? (
            <div className="bg-[#FBF9F6] border border-[#E6DDD3] p-10 text-center">
              <p className="text-sm text-[#6E5D55] mb-4">You have not placed any orders yet.</p>
              <Link
                to="/shop"
                className="inline-block px-6 py-2.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-widest"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-[#FBF9F6] border border-[#E6DDD3] p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DDD3] pb-3">
                    <div>
                      <p className="font-serif text-lg text-[#3D302B]">{order.orderNumber}</p>
                      <p className="text-xs text-[#6E5D55]">
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-[#E8D5C4] text-[#3D302B] text-[11px] uppercase tracking-wider">
                        {order.status}
                      </span>
                      <span className="font-semibold text-sm text-[#3D302B]">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-xs text-[#6E5D55]">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-12 object-cover bg-[#E8D5C4]/30"
                        />
                        <span className="flex-1 text-[#3D302B]">{item.name}</span>
                        <span>
                          {item.size} · Qty {item.quantity}
                        </span>
                        <span className="font-medium text-[#3D302B]">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
