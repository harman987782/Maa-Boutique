import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  FolderTree,
  Plus,
  Pencil,
  Trash2,
  Upload,
  X,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiRequest, formatPrice } from '../utils/api';

const emptyProductForm = {
  name: '',
  category: 'Dresses',
  price: '',
  discountPrice: '',
  stock: 20,
  description: '',
  fabricCare: 'Dry clean only.',
  images: '',
  sizes: 'XS, S, M, L',
  isNewArrival: true,
  isBestSeller: false,
  isTrending: false,
};

export default function AdminDashboardPage() {
  const { user, login } = useAuth();
  const { products, categories, refreshCatalog, showToast } = useStore();

  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [dbStatus, setDbStatus] = useState(null);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);

  // Admin quick login state
  const [loginEmail, setLoginEmail] = useState('admin@maaboutique.com');
  const [loginPassword, setLoginPassword] = useState('Admin@123');
  const [loginErr, setLoginErr] = useState('');

  // Product modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [uploading, setUploading] = useState(false);

  // Category form state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');

  async function loadAdminData() {
    try {
      const [statsRes, ordersRes, custRes] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/admin/orders'),
        apiRequest('/admin/customers'),
      ]);
      setStats(statsRes.stats);
      setDbStatus(statsRes.dbStatus);
      setOrders(ordersRes.orders || []);
      setCustomers(custRes.customers || []);
    } catch (err) {
      console.error('Admin load error:', err);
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
      price: p.price,
      discountPrice: p.discountPrice ?? '',
      stock: p.stock,
      description: p.description,
      fabricCare: p.fabricCare || '',
      images: (p.images || []).join(', '),
      sizes: (p.sizes || []).join(', '),
      isNewArrival: Boolean(p.isNewArrival),
      isBestSeller: Boolean(p.isBestSeller),
      isTrending: Boolean(p.isTrending),
    });
    setModalOpen(true);
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const data = await apiRequest('/admin/upload', {
        method: 'POST',
        body: formData,
      });
      setProductForm((prev) => ({
        ...prev,
        images: prev.images ? `${prev.images}, ${data.imageUrl}` : data.imageUrl,
      }));
      showToast('Image uploaded to atelier server');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      category: productForm.category,
      price: Number(productForm.price),
      discountPrice: productForm.discountPrice !== '' ? Number(productForm.discountPrice) : null,
      stock: Number(productForm.stock),
      description: productForm.description,
      fabricCare: productForm.fabricCare,
      images: productForm.images
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      sizes: productForm.sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      isNewArrival: productForm.isNewArrival,
      isBestSeller: productForm.isBestSeller,
      isTrending: productForm.isTrending,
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
        showToast('New product added to catalog');
      }
      setModalOpen(false);
      await refreshCatalog();
      await loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteProduct(id) {
    try {
      await apiRequest(`/admin/products/${id}`, { method: 'DELETE' });
      showToast('Product deleted');
      await refreshCatalog();
      await loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleOrderStatusChange(orderId, status) {
    try {
      await apiRequest(`/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
      showToast(`Order status updated to ${status}`);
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
      await refreshCatalog();
      await loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteCategory(id) {
    try {
      await apiRequest(`/admin/categories/${id}`, { method: 'DELETE' });
      showToast('Category removed');
      await refreshCatalog();
      await loadAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 page-transition">
        <div className="bg-[#FBF9F6] border border-[#D8BBA8] p-8 space-y-5">
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] mb-1">
              Restricted Access
            </p>
            <h1 className="font-serif text-3xl text-[#3D302B]">Atelier Admin Portal</h1>
            <p className="text-xs text-[#6E5D55] mt-2">
              Sign in with your administrator credentials to manage products, inventory, and orders.
            </p>
          </div>
          {loginErr && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
              {loginErr}
            </p>
          )}
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] hover:bg-[#C5A477] transition-colors"
            >
              Enter Admin Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 page-transition">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E6DDD3] pb-6 mb-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A477] mb-1">
            Maa Boutique Operations
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#3D302B]">Admin Dashboard</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {dbStatus && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] border ${
                dbStatus.mode === 'mongodb'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-[#E8D5C4]/70 border-[#C5A477] text-[#3D302B]'
              }`}
              title={dbStatus.error || 'Connected'}
            >
              <Database size={13} />
              <span>
                {dbStatus.mode === 'mongodb'
                  ? 'MongoDB Connected'
                  : 'In-Memory Demo Store (Configure MONGODB_URI for persistence)'}
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={openNewProductModal}
            className="px-5 py-2.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.16em] inline-flex items-center gap-1.5 hover:bg-[#C5A477] transition-colors"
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
          { id: 'products', label: `Products & Inventory (${products.length})`, icon: Package },
          { id: 'categories', label: `Categories (${categories.length})`, icon: FolderTree },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
          { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 text-xs uppercase tracking-wider inline-flex items-center gap-2 border whitespace-nowrap transition-colors ${
                tab === item.id
                  ? 'bg-[#3D302B] text-[#F8F5F0] border-[#3D302B]'
                  : 'bg-[#FBF9F6] text-[#3D302B] border-[#D8BBA8] hover:border-[#3D302B]'
              }`}
            >
              <Icon size={14} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {tab === 'overview' && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: 'Total Revenue', value: formatPrice(stats.totalRevenue) },
              { label: 'Total Orders', value: stats.totalOrders },
              { label: 'Catalog Products', value: stats.totalProducts },
              { label: 'Low Stock Alerts (≤10)', value: stats.lowStockCount },
            ].map((card) => (
              <div key={card.label} className="bg-[#FBF9F6] border border-[#E6DDD3] p-6">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#6E5D55] mb-2">
                  {card.label}
                </p>
                <p className="font-serif text-3xl text-[#3D302B]">{card.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-[#FBF9F6] border border-[#E6DDD3] p-6">
            <h2 className="font-serif text-xl text-[#3D302B] mb-4">Recent Orders</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E6DDD3] text-xs uppercase tracking-wider text-[#6E5D55]">
                  <tr>
                    <th className="py-3 pr-4">Order #</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Total</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DDD3]">
                  {orders.slice(0, 5).map((o) => (
                    <tr key={o._id}>
                      <td className="py-3 pr-4 font-medium">{o.orderNumber}</td>
                      <td className="py-3 pr-4 text-[#6E5D55]">{o.customerName}</td>
                      <td className="py-3 pr-4">{formatPrice(o.total)}</td>
                      <td className="py-3">
                        <span className="px-2.5 py-1 bg-[#E8D5C4] text-xs">{o.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Products & Inventory */}
      {tab === 'products' && (
        <div className="bg-[#FBF9F6] border border-[#E6DDD3] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E6DDD3] text-xs uppercase tracking-wider text-[#6E5D55] bg-[#E8D5C4]/30">
              <tr>
                <th className="p-4">Piece</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDD3]">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-[#F8F5F0]">
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={p.images?.[0] || '/images/hero-banner.jpg'}
                      alt={p.name}
                      className="w-11 h-14 object-cover bg-[#E8D5C4]/40 shrink-0"
                    />
                    <div>
                      <p className="font-serif text-base text-[#3D302B]">{p.name}</p>
                      <p className="text-[11px] text-[#6E5D55]">{(p.sizes || []).join(', ')}</p>
                    </div>
                  </td>
                  <td className="p-4 text-xs uppercase tracking-wider text-[#6E5D55]">
                    {p.category}
                  </td>
                  <td className="p-4">
                    <span className="font-medium">{formatPrice(p.discountPrice ?? p.price)}</span>
                    {p.discountPrice && (
                      <span className="text-xs text-[#6E5D55] line-through ml-2">
                        {formatPrice(p.price)}
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 text-xs ${
                        p.stock <= 10
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-[#E8D5C4]/60 text-[#3D302B]'
                      }`}
                    >
                      {p.stock} in stock
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEditProductModal(p)}
                      className="p-2 border border-[#D8BBA8] text-[#3D302B] hover:border-[#3D302B]"
                      aria-label="Edit product"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p._id)}
                      className="p-2 border border-[#D8BBA8] text-red-700 hover:border-red-700"
                      aria-label="Delete product"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Categories */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleAddCategory}
            className="lg:col-span-4 bg-[#FBF9F6] border border-[#E6DDD3] p-6 space-y-4 h-fit"
          >
            <h2 className="font-serif text-xl text-[#3D302B]">Add Category</h2>
            <input
              type="text"
              required
              placeholder="Category Name (e.g., Bridal Couture)"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm"
            />
            <textarea
              rows={3}
              placeholder="Short editorial description..."
              value={newCategoryDesc}
              onChange={(e) => setNewCategoryDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F8F5F0] border border-[#D8BBA8] text-sm"
            />
            <button
              type="submit"
              className="w-full py-3 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.2em] hover:bg-[#C5A477]"
            >
              Create Category
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="bg-[#FBF9F6] border border-[#E6DDD3] p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <h3 className="font-serif text-lg text-[#3D302B]">{cat.name}</h3>
                  <p className="text-xs text-[#6E5D55] mt-1">{cat.description}</p>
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

      {/* Tab 4: Orders */}
      {tab === 'orders' && (
        <div className="bg-[#FBF9F6] border border-[#E6DDD3] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E6DDD3] text-xs uppercase tracking-wider text-[#6E5D55] bg-[#E8D5C4]/30">
              <tr>
                <th className="p-4">Order #</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Items</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDD3]">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="p-4 font-medium">{o.orderNumber}</td>
                  <td className="p-4">
                    <p className="text-[#3D302B]">{o.customerName}</p>
                    <p className="text-xs text-[#6E5D55]">{o.customerEmail}</p>
                  </td>
                  <td className="p-4 text-xs text-[#6E5D55]">
                    {o.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                  </td>
                  <td className="p-4 font-medium">{formatPrice(o.total)}</td>
                  <td className="p-4">
                    <select
                      value={o.status}
                      onChange={(e) => handleOrderStatusChange(o._id, e.target.value)}
                      className="px-3 py-1.5 bg-[#F8F5F0] border border-[#D8BBA8] text-xs"
                    >
                      {['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(
                        (st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        )
                      )}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 5: Customers */}
      {tab === 'customers' && (
        <div className="bg-[#FBF9F6] border border-[#E6DDD3] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E6DDD3] text-xs uppercase tracking-wider text-[#6E5D55] bg-[#E8D5C4]/30">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDD3]">
              {customers.map((c) => (
                <tr key={c._id}>
                  <td className="p-4 font-medium">{c.name}</td>
                  <td className="p-4 text-[#6E5D55]">{c.email}</td>
                  <td className="p-4 text-[#6E5D55]">{c.phone || '—'}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 bg-[#E8D5C4] text-[11px] uppercase tracking-wider">
                      {c.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D302B]/55 backdrop-blur-xs">
          <div className="bg-[#F8F5F0] border border-[#D8BBA8] max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto relative">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-[#6E5D55] hover:text-[#3D302B]"
            >
              <X size={20} />
            </button>
            <h2 className="font-serif text-2xl text-[#3D302B] mb-5">
              {editingId ? 'Edit Piece' : 'Add New Atelier Piece'}
            </h2>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FBF9F6] border border-[#D8BBA8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                    Category
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FBF9F6] border border-[#D8BBA8] text-sm"
                  >
                    {['Dresses', 'Western Wear', 'Ethnic Wear', 'Co-ord Sets', 'Tops'].map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                    Price ($) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FBF9F6] border border-[#D8BBA8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                    Discount Price ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={productForm.discountPrice}
                    onChange={(e) =>
                      setProductForm({ ...productForm, discountPrice: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#FBF9F6] border border-[#D8BBA8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                    Stock *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FBF9F6] border border-[#D8BBA8] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FBF9F6] border border-[#D8BBA8] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6E5D55] mb-1">
                  Image URLs (comma-separated) or Upload
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={productForm.images}
                    onChange={(e) => setProductForm({ ...productForm, images: e.target.value })}
                    placeholder="/images/hero-banner.jpg or https://..."
                    className="flex-1 px-3 py-2 bg-[#FBF9F6] border border-[#D8BBA8] text-sm"
                  />
                  <label className="px-4 py-2 bg-[#E8D5C4] text-[#3D302B] text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5 hover:bg-[#D8BBA8]">
                    <Upload size={14} />
                    <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs text-[#3D302B]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isNewArrival}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isNewArrival: e.target.checked })
                    }
                  />
                  <span>New Arrival</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isBestSeller}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isBestSeller: e.target.checked })
                    }
                  />
                  <span>Best Seller</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isTrending}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isTrending: e.target.checked })
                    }
                  />
                  <span>Trending</span>
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-6 py-2.5 border border-[#D8BBA8] text-xs uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-[#3D302B] text-[#F8F5F0] text-xs uppercase tracking-[0.18em] hover:bg-[#C5A477]"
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
