import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  FolderTree,
  Tag,
  MessageSquare,
  Mail,
  Star,
  Plus,
  Pencil,
  Trash2,
  Archive,
  Upload,
  X,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiRequest, formatPrice, resolveImageUrl } from '../utils/api';

const emptyProductForm = {
  name: '',
  category: 'Designer Dresses',
  sku: '',
  fabric: '',
  price: '',
  discountPrice: '',
  stock: 20,
  description: '',
  careInstructions: 'Dry clean recommended.',
  images: '',
  sizes: 'XS, S, M, L, XL',
  colorsText: 'Champagne:#D8BEA3, Dark Espresso:#382923',
  isNewArrival: true,
  isBestSeller: false,
  isTrending: false,
  isFeatured: false,
};

export default function AdminDashboardPage() {
  const { user, login } = useAuth();
  const { categories, refreshCatalog, showToast } = useStore();

  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [salesByCategory, setSalesByCategory] = useState([]);
  const [salesByDay, setSalesByDay] = useState([]);
  const [dbStatus, setDbStatus] = useState(null);

  const [adminProducts, setAdminProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [customers, setCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Admin Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginErr, setLoginErr] = useState('');

  // Product Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [uploading, setUploading] = useState(false);

  // Category Form
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');

  // Coupon Form
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    type: 'percentage',
    value: '10',
    minOrderAmount: '1999',
    maxDiscount: '2000',
    usageLimit: '100',
    expiresAt: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
  });

  async function loadAdminData() {
    try {
      const [
        statsRes,
        prodRes,
        ordersRes,
        custRes,
        couponsRes,
        enqRes,
        newsRes,
        revRes,
      ] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/admin/products?limit=200'),
        apiRequest('/admin/orders'),
        apiRequest('/admin/customers'),
        apiRequest('/admin/coupons'),
        apiRequest('/admin/enquiries'),
        apiRequest('/admin/newsletter'),
        apiRequest('/admin/reviews'),
      ]);

      setStats(statsRes.stats);
      setLowStockProducts(statsRes.lowStockProducts || []);
      setSalesByCategory(statsRes.salesByCategory || []);
      setSalesByDay(statsRes.salesByDay || []);
      setDbStatus(statsRes.dbStatus);
      setAdminProducts(prodRes.products || []);
      setOrders(ordersRes.orders || []);
      setCustomers(custRes.customers || []);
      setCoupons(couponsRes.coupons || []);
      setEnquiries(enqRes.enquiries || []);
      setSubscribers(newsRes.subscribers || []);
      setReviews(revRes.reviews || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdminData();
    }
  }, [user]);

  async function handleAdminLogin(e) {
    e.preventDefault();
    setLoginErr('');
    try {
      const signedIn = await login(loginEmail, loginPassword);
      if (signedIn.role !== 'admin') {
        setLoginErr('This account does not have administrator privileges.');
      }
    } catch (err) {
      setLoginErr(err.message);
    }
  }

  function openNewProductModal() {
    setEditingId(null);
    setProductForm(emptyProductForm);
    setModalOpen(true);
  }

  function openEditProductModal(p) {
    setEditingId(p._id);
    setProductForm({
      name: p.name,
      category: p.category,
      sku: p.sku || '',
      fabric: p.fabric || '',
      price: p.price,
      discountPrice: p.discountPrice ?? '',
      stock: p.stock,
      description: p.description,
      careInstructions: p.careInstructions || p.fabricCare || '',
      images: (p.images || []).join(', '),
      sizes: (p.sizes || []).join(', '),
      colorsText: (p.colors || []).map((c) => `${c.name}:${c.hex}`).join(', '),
      isNewArrival: Boolean(p.isNewArrival),
      isBestSeller: Boolean(p.isBestSeller),
      isTrending: Boolean(p.isTrending),
      isFeatured: Boolean(p.isFeatured),
    });
    setModalOpen(true);
  }

  async function handleMultiImageUpload(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append('images', f));
      const data = await apiRequest('/admin/upload-multiple', {
        method: 'POST',
        body: formData,
      });
      const joined = (data.imageUrls || []).join(', ');
      setProductForm((prev) => ({
        ...prev,
        images: prev.images ? `${prev.images}, ${joined}` : joined,
      }));
      showToast(`${files.length} image(s) uploaded`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    const parsedColors = productForm.colorsText
      .split(',')
      .map((entry) => {
        const [name, hex] = entry.split(':').map((s) => s.trim());
        return name ? { name, hex: hex || '#D8BEA3' } : null;
      })
      .filter(Boolean);

    const payload = {
      name: productForm.name,
      category: productForm.category,
      sku: productForm.sku || undefined,
      fabric: productForm.fabric || 'Pure Natural Blend',
      price: Number(productForm.price),
      discountPrice: productForm.discountPrice !== '' ? Number(productForm.discountPrice) : null,
      stock: Number(productForm.stock),
      description: productForm.description,
      careInstructions: productForm.careInstructions,
      fabricCare: productForm.careInstructions,
      images: productForm.images
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      sizes: productForm.sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: parsedColors.length > 0 ? parsedColors : [{ name: 'Champagne', hex: '#D8BEA3' }],
      isNewArrival: productForm.isNewArrival,
      isBestSeller: productForm.isBestSeller,
      isTrending: productForm.isTrending,
      isFeatured: productForm.isFeatured,
    };

    try {
      if (editingId) {
        await apiRequest(`/admin/products/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated');
      } else {
        await apiRequest('/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('New product published');
      }
      setModalOpen(false);
      await Promise.all([refreshCatalog(), loadAdminData()]);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleArchiveToggle(id) {
    try {
      await apiRequest(`/admin/products/${id}/archive`, { method: 'PATCH' });
      showToast('Product visibility updated');
      await Promise.all([refreshCatalog(), loadAdminData()]);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleOrderStatusChange(orderId, status) {
    try {
      const res = await apiRequest(`/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(res.order);
      showToast(`Order status updated to ${status}`);
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await apiRequest('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCategoryName, description: newCategoryDesc }),
      });
      setNewCategoryName('');
      setNewCategoryDesc('');
      showToast('Category created');
      await Promise.all([refreshCatalog(), loadAdminData()]);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteCategory(id) {
    try {
      await apiRequest(`/admin/categories/${id}`, { method: 'DELETE' });
      showToast('Category removed');
      await Promise.all([refreshCatalog(), loadAdminData()]);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleCreateCoupon(e) {
    e.preventDefault();
    try {
      await apiRequest('/admin/coupons', {
        method: 'POST',
        body: JSON.stringify(couponForm),
      });
      setCouponForm({ ...couponForm, code: '', description: '' });
      showToast('Coupon created');
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleToggleCoupon(id) {
    try {
      await apiRequest(`/admin/coupons/${id}/toggle`, { method: 'PATCH' });
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteCoupon(id) {
    try {
      await apiRequest(`/admin/coupons/${id}`, { method: 'DELETE' });
      showToast('Coupon deleted');
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleEnquiryStatus(id, status) {
    try {
      await apiRequest(`/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast('Enquiry updated');
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteReview(id) {
    try {
      await apiRequest(`/admin/reviews/${id}`, { method: 'DELETE' });
      showToast('Review removed');
      loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 page-transition">
        <div className="bg-white border border-[#D8BEA3] p-8 space-y-5">
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] mb-1">
              Protected Portal
            </p>
            <h1 className="font-serif text-3xl text-[#382923]">Atelier Admin Login</h1>
            <p className="text-xs text-[#765548] mt-2">
              Sign in with authorized administrator credentials to manage products, orders, and
              operations.
            </p>
          </div>
          {loginErr && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
              {loginErr}
            </p>
          )}
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@maaboutique.com"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] hover:bg-[#AF8B5C] transition-colors"
            >
              Sign In to Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'All' || o.status === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerEmail.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const maxCatRevenue = Math.max(1, ...salesByCategory.map((c) => c.revenue));
  const maxDayRevenue = Math.max(1, ...salesByDay.map((d) => d.revenue));
  const previewImages = productForm.images
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-12 page-transition">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EFE4D8] pb-6 mb-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] mb-1">
            Maa Boutique Operations
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#382923]">Admin Dashboard</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {dbStatus && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] border ${
                dbStatus.mode === 'mongodb'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-[#EFE4D8] border-[#AF8B5C] text-[#382923]'
              }`}
              title={dbStatus.error || 'Connected'}
            >
              <Database size={13} />
              <span>
                {dbStatus.mode === 'mongodb' ? 'MongoDB Atlas Connected' : `DB Mode: ${dbStatus.mode}`}
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={openNewProductModal}
            className="px-5 py-2.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.16em] inline-flex items-center gap-1.5 hover:bg-[#AF8B5C] transition-colors"
          >
            <Plus size={15} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mb-8">
        {[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'products', label: `Products (${adminProducts.length})`, icon: Package },
          { id: 'categories', label: `Categories (${categories.length})`, icon: FolderTree },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
          { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
          { id: 'coupons', label: `Coupons (${coupons.length})`, icon: Tag },
          { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: MessageSquare },
          { id: 'newsletter', label: `Subscribers (${subscribers.length})`, icon: Mail },
          { id: 'reviews', label: `Reviews (${reviews.length})`, icon: Star },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2.5 text-xs uppercase tracking-wider inline-flex items-center gap-1.5 border whitespace-nowrap transition-colors shrink-0 ${
                tab === item.id
                  ? 'bg-[#382923] text-[#FAF7F2] border-[#382923]'
                  : 'bg-white text-[#382923] border-[#D8BEA3] hover:border-[#382923]'
              }`}
            >
              <Icon size={14} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              { label: 'Eligible Revenue', value: formatPrice(stats.totalRevenue) },
              { label: 'Total Orders', value: stats.totalOrders },
              { label: 'Active Products', value: stats.totalProducts },
              { label: 'Total Customers', value: stats.totalCustomers },
            ].map((card) => (
              <div key={card.label} className="bg-white border border-[#EFE4D8] p-5 sm:p-6">
                <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#765548] mb-2">
                  {card.label}
                </p>
                <p className="font-serif text-2xl sm:text-3xl text-[#382923]">{card.value}</p>
              </div>
            ))}
          </div>

          {/* Genuine DB Sales Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#EFE4D8] p-6 space-y-4">
              <h2 className="font-serif text-xl text-[#382923]">Sales by Category</h2>
              {salesByCategory.length === 0 ? (
                <p className="text-xs text-[#765548]">No eligible order sales recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {salesByCategory.map((item) => (
                    <div key={item.category} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#382923]">{item.category}</span>
                        <span className="font-medium">{formatPrice(item.revenue)}</span>
                      </div>
                      <div className="h-2.5 bg-[#FAF7F2] overflow-hidden">
                        <div
                          className="h-full bg-[#AF8B5C]"
                          style={{ width: `${Math.round((item.revenue / maxCatRevenue) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#EFE4D8] p-6 space-y-4">
              <h2 className="font-serif text-xl text-[#382923]">Daily Sales Trend</h2>
              {salesByDay.length === 0 ? (
                <p className="text-xs text-[#765548]">Orders placed will appear on this chart.</p>
              ) : (
                <div className="flex items-end gap-3 h-40 pt-4">
                  {salesByDay.map((d) => (
                    <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[10px] text-[#765548]">{formatPrice(d.revenue)}</span>
                      <div
                        className="w-full max-w-[36px] bg-[#382923]"
                        style={{
                          height: `${Math.max(12, Math.round((d.revenue / maxDayRevenue) * 100))}%`,
                        }}
                      />
                      <span className="text-[10px] text-[#765548]">{d.date}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Low Stock + Recent Orders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#EFE4D8] p-6">
              <h2 className="font-serif text-xl text-[#382923] mb-4">
                Low Stock Alerts ({stats.lowStockCount})
              </h2>
              {lowStockProducts.length === 0 ? (
                <p className="text-xs text-[#765548]">All products are well stocked.</p>
              ) : (
                <div className="divide-y divide-[#EFE4D8] text-xs">
                  {lowStockProducts.map((p) => (
                    <div key={p._id} className="py-2.5 flex justify-between items-center gap-2">
                      <span className="text-[#382923] truncate">{p.name}</span>
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-900 shrink-0">
                        {p.stock} left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#EFE4D8] p-6">
              <h2 className="font-serif text-xl text-[#382923] mb-4">Recent Orders</h2>
              {orders.length === 0 ? (
                <p className="text-xs text-[#765548]">No orders placed yet.</p>
              ) : (
                <div className="divide-y divide-[#EFE4D8] text-xs">
                  {orders.slice(0, 5).map((o) => (
                    <div key={o._id} className="py-2.5 flex justify-between items-center gap-2">
                      <div>
                        <p className="font-medium text-[#382923]">{o.orderNumber}</p>
                        <p className="text-[#765548]">{o.customerName}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatPrice(o.total)}</p>
                        <span className="text-[10px] uppercase text-[#AF8B5C]">{o.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="bg-white border border-[#EFE4D8] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EFE4D8] text-xs uppercase tracking-wider text-[#765548] bg-[#EFE4D8]/40">
              <tr>
                <th className="p-4">Piece</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE4D8]">
              {adminProducts.map((p) => (
                <tr key={p._id} className={p.isArchived ? 'opacity-60 bg-[#FAF7F2]' : ''}>
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={resolveImageUrl(p.images?.[0])}
                      alt={p.name}
                      className="w-11 h-14 object-cover bg-[#EFE4D8] shrink-0"
                    />
                    <div>
                      <p className="font-serif text-base text-[#382923]">{p.name}</p>
                      <p className="text-[11px] text-[#765548]">{p.sku || 'No SKU'}</p>
                    </div>
                  </td>
                  <td className="p-4 text-xs uppercase tracking-wider text-[#765548]">
                    {p.category}
                  </td>
                  <td className="p-4">
                    <span className="font-medium">{formatPrice(p.discountPrice ?? p.price)}</span>
                    {p.discountPrice && (
                      <span className="text-xs text-[#765548] line-through ml-2">
                        {formatPrice(p.price)}
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 text-xs ${
                        p.stock <= 10 ? 'bg-amber-100 text-amber-900' : 'bg-[#EFE4D8] text-[#382923]'
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="p-4 text-xs">
                    {p.isArchived ? 'Archived' : 'Active'}
                  </td>
                  <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditProductModal(p)}
                      className="p-2 border border-[#D8BEA3] text-[#382923] hover:border-[#382923]"
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleArchiveToggle(p._id)}
                      className="p-2 border border-[#D8BEA3] text-[#765548] hover:border-[#382923]"
                      title={p.isArchived ? 'Restore Product' : 'Archive Product'}
                    >
                      <Archive size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Categories Tab */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleAddCategory}
            className="lg:col-span-4 bg-white border border-[#EFE4D8] p-6 space-y-4 h-fit"
          >
            <h2 className="font-serif text-xl text-[#382923]">Add Category</h2>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
            />
            <textarea
              rows={3}
              placeholder="Short description..."
              value={newCategoryDesc}
              onChange={(e) => setNewCategoryDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
            />
            <button
              type="submit"
              className="w-full py-3 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] hover:bg-[#AF8B5C]"
            >
              Create Category
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="bg-white border border-[#EFE4D8] p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <h3 className="font-serif text-lg text-[#382923]">{cat.name}</h3>
                  <p className="text-xs text-[#765548] mt-1">{cat.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat._id)}
                  className="p-2 text-red-700 hover:bg-red-50"
                  aria-label="Delete category"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search order # or customer..."
              className="px-3.5 py-2 bg-white border border-[#D8BEA3] text-sm sm:w-72"
            />
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="px-3.5 py-2 bg-white border border-[#D8BEA3] text-xs uppercase tracking-wider"
            >
              {['All', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                (st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="bg-white border border-[#EFE4D8] overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EFE4D8] text-xs uppercase tracking-wider text-[#765548] bg-[#EFE4D8]/40">
                <tr>
                  <th className="p-4">Order #</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE4D8]">
                {filteredOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="p-4 font-medium">{o.orderNumber}</td>
                    <td className="p-4">
                      <p className="text-[#382923]">{o.customerName}</p>
                      <p className="text-xs text-[#765548]">{o.customerEmail}</p>
                    </td>
                    <td className="p-4 font-medium">{formatPrice(o.total)}</td>
                    <td className="p-4">
                      <select
                        value={o.status}
                        onChange={(e) => handleOrderStatusChange(o._id, e.target.value)}
                        className="px-2.5 py-1.5 bg-[#FAF7F2] border border-[#D8BEA3] text-xs"
                      >
                        {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(o)}
                        className="text-xs uppercase tracking-wider text-[#AF8B5C] hover:underline"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customers Tab */}
      {tab === 'customers' && (
        <div className="bg-white border border-[#EFE4D8] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EFE4D8] text-xs uppercase tracking-wider text-[#765548] bg-[#EFE4D8]/40">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE4D8]">
              {customers.map((c) => (
                <tr key={c._id}>
                  <td className="p-4 font-medium">{c.name}</td>
                  <td className="p-4 text-[#765548]">{c.email}</td>
                  <td className="p-4 text-[#765548]">{c.phone || '—'}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 bg-[#EFE4D8] text-[11px] uppercase tracking-wider">
                      {c.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Coupons Tab */}
      {tab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-4 bg-white border border-[#EFE4D8] p-6 space-y-3 h-fit"
          >
            <h2 className="font-serif text-xl text-[#382923]">Create Coupon</h2>
            <input
              type="text"
              required
              placeholder="Code (e.g. FESTIVE15)"
              value={couponForm.code}
              onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm uppercase"
            />
            <input
              type="text"
              placeholder="Description"
              value={couponForm.description}
              onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={couponForm.type}
                onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                className="px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (₹)</option>
              </select>
              <input
                type="number"
                required
                min="1"
                placeholder="Value"
                value={couponForm.value}
                onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                className="px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                placeholder="Min Order ₹"
                value={couponForm.minOrderAmount}
                onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: e.target.value })}
                className="px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
              <input
                type="date"
                required
                value={couponForm.expiresAt}
                onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
                className="px-3 py-2 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-widest hover:bg-[#AF8B5C]"
            >
              Create Coupon
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {coupons.map((cp) => (
              <div
                key={cp._id}
                className="bg-white border border-[#EFE4D8] p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-sm text-[#382923]">
                    {cp.code} — {cp.type === 'percentage' ? `${cp.value}% Off` : `${formatPrice(cp.value)} Off`}
                  </p>
                  <p className="text-xs text-[#765548]">
                    Min: {formatPrice(cp.minOrderAmount)} • Used: {cp.usedCount}/{cp.usageLimit} • Expires:{' '}
                    {new Date(cp.expiresAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleCoupon(cp._id)}
                    className={`px-3 py-1.5 text-xs border ${
                      cp.isActive
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-[#FAF7F2] border-[#D8BEA3] text-[#765548]'
                    }`}
                  >
                    {cp.isActive ? 'Active' : 'Inactive'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCoupon(cp._id)}
                    className="p-2 text-red-700 hover:bg-red-50"
                    aria-label="Delete coupon"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Enquiries Tab */}
      {tab === 'enquiries' && (
        <div className="space-y-3">
          {enquiries.length === 0 ? (
            <div className="bg-white border border-[#EFE4D8] p-8 text-center text-sm text-[#765548]">
              No customer enquiries yet.
            </div>
          ) : (
            enquiries.map((eq) => (
              <div key={eq._id} className="bg-white border border-[#EFE4D8] p-5 space-y-2">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-serif text-lg text-[#382923]">{eq.subject}</p>
                    <p className="text-xs text-[#765548]">
                      {eq.name} ({eq.email})
                    </p>
                  </div>
                  <select
                    value={eq.status}
                    onChange={(e) => handleEnquiryStatus(eq._id, e.target.value)}
                    className="px-3 py-1 bg-[#FAF7F2] border border-[#D8BEA3] text-xs h-fit"
                  >
                    <option value="New">New</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
                <p className="text-sm text-[#765548]">{eq.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Newsletter Tab */}
      {tab === 'newsletter' && (
        <div className="bg-white border border-[#EFE4D8] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EFE4D8] text-xs uppercase tracking-wider text-[#765548] bg-[#EFE4D8]/40">
              <tr>
                <th className="p-4">Email</th>
                <th className="p-4">Status</th>
                <th className="p-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE4D8]">
              {subscribers.map((s) => (
                <tr key={s._id}>
                  <td className="p-4">{s.email}</td>
                  <td className="p-4 text-xs">
                    {s.isSubscribed === false ? 'Unsubscribed' : 'Subscribed'}
                  </td>
                  <td className="p-4 text-xs text-[#765548]">
                    {new Date(s.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reviews Moderation Tab */}
      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="bg-white border border-[#EFE4D8] p-8 text-center text-sm text-[#765548]">
              No customer reviews submitted yet.
            </div>
          ) : (
            reviews.map((r) => (
              <div
                key={r._id}
                className="bg-white border border-[#EFE4D8] p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#AF8B5C] uppercase tracking-wider">
                    {r.productName || r.productId} • {r.rating}/5 Stars
                  </p>
                  <p className="font-medium text-sm text-[#382923]">{r.userName}</p>
                  <p className="text-sm text-[#765548]">{r.comment}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteReview(r._id)}
                  className="p-2 text-red-700 hover:bg-red-50"
                  aria-label="Delete review"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#382923]/60"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-[#FAF7F2] border border-[#D8BEA3] max-w-xl w-full p-6 space-y-4 relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 text-[#765548] hover:text-[#382923]"
            >
              <X size={20} />
            </button>
            <h3 className="font-serif text-2xl text-[#382923]">{selectedOrder.orderNumber}</h3>
            <p className="text-xs text-[#765548]">
              {selectedOrder.customerName} • {selectedOrder.customerEmail} •{' '}
              {selectedOrder.customerPhone}
            </p>
            <p className="text-xs text-[#765548]">
              Address: {selectedOrder.shippingAddress?.street},{' '}
              {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{' '}
              {selectedOrder.shippingAddress?.postalCode}
            </p>
            <div className="bg-white border border-[#EFE4D8] p-4 space-y-2 text-xs">
              {selectedOrder.items.map((item, i) => (
                <div key={i} className="flex justify-between">
                  <span>
                    {item.name} ({item.size}, {item.color}) × {item.quantity}
                  </span>
                  <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="border-t border-[#EFE4D8] pt-2 flex justify-between font-semibold text-sm">
                <span>Total</span>
                <span>{formatPrice(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#382923]/60">
          <div className="bg-[#FAF7F2] border border-[#D8BEA3] max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto relative">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-[#765548] hover:text-[#382923]"
            >
              <X size={20} />
            </button>
            <h2 className="font-serif text-2xl text-[#382923] mb-5">
              {editingId ? 'Edit Piece' : 'Add New Atelier Piece'}
            </h2>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                    Category
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-sm"
                  >
                    {categories
                      .filter((c) => c.name !== 'New Arrivals')
                      .map((cat) => (
                        <option key={cat._id || cat.name} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    placeholder="Auto-generated if blank"
                    className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                    Fabric / Material
                  </label>
                  <input
                    type="text"
                    value={productForm.fabric}
                    onChange={(e) => setProductForm({ ...productForm, fabric: e.target.value })}
                    placeholder="100% Mulberry Silk"
                    className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                    Sale Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={productForm.discountPrice}
                    onChange={(e) =>
                      setProductForm({ ...productForm, discountPrice: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                    Stock *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                    Sizes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={productForm.sizes}
                    onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                    Colours (Name:#HEX)
                  </label>
                  <input
                    type="text"
                    value={productForm.colorsText}
                    onChange={(e) => setProductForm({ ...productForm, colorsText: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#D8BEA3] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                  Images (URLs or Multi-Upload)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={productForm.images}
                    onChange={(e) => setProductForm({ ...productForm, images: e.target.value })}
                    placeholder="/images/hero-mobile.jpg, https://..."
                    className="flex-1 px-3 py-2 bg-white border border-[#D8BEA3] text-sm"
                  />
                  <label className="px-4 py-2 bg-[#EFE4D8] text-[#382923] text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5 hover:bg-[#D8BEA3] shrink-0">
                    <Upload size={14} />
                    <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleMultiImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {previewImages.length > 0 && (
                  <div className="flex gap-2 mt-2 overflow-x-auto">
                    {previewImages.map((src, idx) => (
                      <img
                        key={idx}
                        src={resolveImageUrl(src)}
                        alt={`Preview ${idx + 1}`}
                        className="w-14 h-18 object-cover border border-[#D8BEA3]"
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#382923]">
                {[
                  { key: 'isNewArrival', label: 'New Arrival' },
                  { key: 'isBestSeller', label: 'Best Seller' },
                  { key: 'isTrending', label: 'Trending' },
                  { key: 'isFeatured', label: 'Featured' },
                ].map((flag) => (
                  <label key={flag.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm[flag.key]}
                      onChange={(e) =>
                        setProductForm({ ...productForm, [flag.key]: e.target.checked })
                      }
                    />
                    <span>{flag.label}</span>
                  </label>
                ))}
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-6 py-2.5 border border-[#D8BEA3] text-xs uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.18em] hover:bg-[#AF8B5C]"
                >
                  {editingId ? 'Save Changes' : 'Publish Piece'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
