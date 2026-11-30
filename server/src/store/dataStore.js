import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { dbStatus } from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Newsletter from '../models/Newsletter.js';
import { initialCategories, initialProducts } from '../seed/seedData.js';

function makeId() {
  return crypto.randomBytes(12).toString('hex');
}

function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const memory = {
  users: [],
  categories: [],
  products: [],
  orders: [],
  newsletters: [],
  initialized: false,
};

async function initMemoryStore() {
  if (memory.initialized) return;
  const now = new Date().toISOString();

  memory.categories = initialCategories.map((c) => ({
    _id: makeId(),
    ...c,
    createdAt: now,
  }));

  memory.products = initialProducts.map((p) => ({
    _id: makeId(),
    ...p,
    createdAt: now,
  }));

  const adminPasswordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10);
  const customerPasswordHash = await bcrypt.hash('Customer@123', 10);

  const adminUser = {
    _id: makeId(),
    name: 'Ananya Sharma (Atelier Director)',
    email: (process.env.ADMIN_EMAIL || 'admin@maaboutique.com').toLowerCase(),
    password: adminPasswordHash,
    role: 'admin',
    phone: '+91 98201 44510',
    address: {
      street: '14 Rue de la Paix, Kala Ghoda',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
      country: 'India',
    },
    wishlist: [],
    createdAt: now,
  };

  const demoCustomer = {
    _id: makeId(),
    name: 'Riya Kapoor',
    email: 'riya@example.com',
    password: customerPasswordHash,
    role: 'customer',
    phone: '+91 98112 33094',
    address: {
      street: '28B Jor Bagh Lane',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110003',
      country: 'India',
    },
    wishlist: [memory.products[0]._id, memory.products[2]._id],
    createdAt: now,
  };

  memory.users = [adminUser, demoCustomer];

  memory.orders = [
    {
      _id: makeId(),
      orderNumber: 'MAA-2026-1041',
      userId: demoCustomer._id,
      customerName: demoCustomer.name,
      customerEmail: demoCustomer.email,
      customerPhone: demoCustomer.phone,
      shippingAddress: demoCustomer.address,
      items: [
        {
          productId: memory.products[0]._id,
          name: memory.products[0].name,
          image: memory.products[0].images[0],
          price: memory.products[0].discountPrice || memory.products[0].price,
          quantity: 1,
          size: 'S',
          color: 'Champagne',
        },
        {
          productId: memory.products[4]._id,
          name: memory.products[4].name,
          image: memory.products[4].images[0],
          price: memory.products[4].discountPrice || memory.products[4].price,
          quantity: 1,
          size: 'M',
          color: 'Pearl White',
        },
      ],
      subtotal: 323,
      shippingFee: 0,
      discount: 0,
      total: 323,
      paymentMethod: 'Card / UPI',
      paymentStatus: 'Paid',
      status: 'Delivered',
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
    {
      _id: makeId(),
      orderNumber: 'MAA-2026-1042',
      userId: demoCustomer._id,
      customerName: 'Meera Nair',
      customerEmail: 'meera.nair@example.com',
      customerPhone: '+91 98450 77812',
      shippingAddress: {
        street: '104 Indiranagar 100ft Rd',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        country: 'India',
      },
      items: [
        {
          productId: memory.products[2]._id,
          name: memory.products[2].name,
          image: memory.products[2].images[0],
          price: memory.products[2].discountPrice || memory.products[2].price,
          quantity: 1,
          size: 'M',
          color: 'Ivory Gold',
        },
      ],
      subtotal: 289,
      shippingFee: 0,
      discount: 0,
      total: 289,
      paymentMethod: 'Card / UPI',
      paymentStatus: 'Paid',
      status: 'Processing',
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
  ];

  memory.initialized = true;
}

export async function ensureSeeded() {
  if (dbStatus.mode !== 'mongodb') {
    await initMemoryStore();
    return;
  }

  const catCount = await Category.countDocuments();
  if (catCount === 0) {
    await Category.insertMany(initialCategories);
  }

  const prodCount = await Product.countDocuments();
  if (prodCount === 0) {
    await Product.insertMany(initialProducts);
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@maaboutique.com').toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: 'Ananya Sharma (Atelier Director)',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      role: 'admin',
      phone: '+91 98201 44510',
    });
  }

  const existingCustomer = await User.findOne({ email: 'riya@example.com' });
  if (!existingCustomer) {
    await User.create({
      name: 'Riya Kapoor',
      email: 'riya@example.com',
      password: 'Customer@123',
      role: 'customer',
      phone: '+91 98112 33094',
      address: {
        street: '28B Jor Bagh Lane',
        city: 'New Delhi',
        state: 'Delhi',
        postalCode: '110003',
        country: 'India',
      },
    });
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
}

export const store = {
  // Categories
  async getCategories() {
    if (dbStatus.mode === 'mongodb') {
      return Category.find().sort({ name: 1 }).lean();
    }
    await initMemoryStore();
    return [...memory.categories];
  },

  async createCategory(data) {
    const payload = {
      name: data.name,
      slug: data.slug || slugify(data.name),
      description: data.description || '',
      image:
        data.image ||
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
      featured: data.featured ?? true,
    };
    if (dbStatus.mode === 'mongodb') {
      return Category.create(payload);
    }
    await initMemoryStore();
    if (memory.categories.some((c) => c.slug === payload.slug)) {
      throw new Error('Category already exists');
    }
    const created = { _id: makeId(), ...payload, createdAt: new Date().toISOString() };
    memory.categories.push(created);
    return created;
  },

  async deleteCategory(id) {
    if (dbStatus.mode === 'mongodb') {
      return Category.findByIdAndDelete(id);
    }
    await initMemoryStore();
    const idx = memory.categories.findIndex((c) => c._id === id);
    if (idx === -1) return null;
    const [removed] = memory.categories.splice(idx, 1);
    return removed;
  },

  // Products
  async getProducts(filters = {}) {
    const { category, search, sort, sale, newArrivals, bestSellers, trending, featured } = filters;

    if (dbStatus.mode === 'mongodb') {
      const query = {};
      if (category && category !== 'All' && category !== 'Shop All') {
        if (category === 'New Arrivals') query.isNewArrival = true;
        else if (category === 'Sale' || category === 'Sale / Offers') query.discountPercent = { $gt: 0 };
        else query.category = new RegExp(`^${category}$`, 'i');
      }
      if (sale === 'true') query.discountPercent = { $gt: 0 };
      if (newArrivals === 'true') query.isNewArrival = true;
      if (bestSellers === 'true') query.isBestSeller = true;
      if (trending === 'true') query.isTrending = true;
      if (featured === 'true') query.isFeatured = true;
      if (search) {
        const rx = new RegExp(search, 'i');
        query.$or = [{ name: rx }, { category: rx }, { description: rx }];
      }

      let cursor = Product.find(query).lean();
      if (sort === 'price-asc') cursor = cursor.sort({ discountPrice: 1, price: 1 });
      else if (sort === 'price-desc') cursor = cursor.sort({ discountPrice: -1, price: -1 });
      else if (sort === 'rating') cursor = cursor.sort({ rating: -1 });
      else cursor = cursor.sort({ createdAt: -1 });

      return cursor;
    }

    await initMemoryStore();
    let list = [...memory.products];

    if (category && category !== 'All' && category !== 'Shop All') {
      if (category === 'New Arrivals') {
        list = list.filter((p) => p.isNewArrival);
      } else if (category === 'Sale' || category === 'Sale / Offers') {
        list = list.filter((p) => p.discountPercent > 0);
      } else {
        list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      }
    }
    if (sale === 'true') list = list.filter((p) => p.discountPercent > 0);
    if (newArrivals === 'true') list = list.filter((p) => p.isNewArrival);
    if (bestSellers === 'true') list = list.filter((p) => p.isBestSeller);
    if (trending === 'true') list = list.filter((p) => p.isTrending);
    if (featured === 'true') list = list.filter((p) => p.isFeatured);

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    const effectivePrice = (p) => (p.discountPrice != null ? p.discountPrice : p.price);
    if (sort === 'price-asc') {
      list.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    } else if (sort === 'price-desc') {
      list.sort((a, b) => effectivePrice(b) - effectivePrice(a));
    } else if (sort === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return list;
  },

  async getProductByIdOrSlug(idOrSlug) {
    if (dbStatus.mode === 'mongodb') {
      const bySlug = await Product.findOne({ slug: idOrSlug }).lean();
      if (bySlug) return bySlug;
      if (/^[0-9a-fA-F]{24}$/.test(idOrSlug)) {
        return Product.findById(idOrSlug).lean();
      }
      return null;
    }
    await initMemoryStore();
    return (
      memory.products.find((p) => p._id === idOrSlug || p.slug === idOrSlug) || null
    );
  },

  async createProduct(data) {
    const price = Number(data.price);
    const discountPrice =
      data.discountPrice !== undefined && data.discountPrice !== '' && data.discountPrice !== null
        ? Number(data.discountPrice)
        : null;
    const discountPercent =
      discountPrice && price > 0 && discountPrice < price
        ? Math.round(((price - discountPrice) / price) * 100)
        : Number(data.discountPercent || 0);

    const payload = {
      name: data.name,
      slug: data.slug || `${slugify(data.name)}-${Date.now().toString().slice(-4)}`,
      description: data.description || 'Crafted in small batches at our atelier.',
      fabricCare: data.fabricCare || 'Dry clean only.',
      deliveryInfo:
        data.deliveryInfo || 'Complimentary express shipping in 3–5 business days.',
      category: data.category || 'Dresses',
      price,
      discountPrice,
      discountPercent,
      images:
        Array.isArray(data.images) && data.images.length > 0
          ? data.images
          : ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80'],
      sizes: Array.isArray(data.sizes) && data.sizes.length > 0 ? data.sizes : ['XS', 'S', 'M', 'L'],
      colors:
        Array.isArray(data.colors) && data.colors.length > 0
          ? data.colors
          : [{ name: 'Champagne', hex: '#C5A477' }],
      stock: Number(data.stock ?? 20),
      rating: Number(data.rating ?? 4.8),
      numReviews: Number(data.numReviews ?? 12),
      isNewArrival: Boolean(data.isNewArrival),
      isBestSeller: Boolean(data.isBestSeller),
      isTrending: Boolean(data.isTrending),
      isFeatured: Boolean(data.isFeatured),
    };

    if (dbStatus.mode === 'mongodb') {
      return Product.create(payload);
    }
    await initMemoryStore();
    const created = { _id: makeId(), ...payload, createdAt: new Date().toISOString() };
    memory.products.unshift(created);
    return created;
  },

  async updateProduct(id, updates) {
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.discountPrice !== undefined && updates.discountPrice !== '' && updates.discountPrice !== null) {
      updates.discountPrice = Number(updates.discountPrice);
    } else if (updates.discountPrice === '' || updates.discountPrice === null) {
      updates.discountPrice = null;
      updates.discountPercent = 0;
    }
    if (updates.price && updates.discountPrice && updates.discountPrice < updates.price) {
      updates.discountPercent = Math.round(((updates.price - updates.discountPrice) / updates.price) * 100);
    }
    if (updates.stock !== undefined) updates.stock = Number(updates.stock);

    if (dbStatus.mode === 'mongodb') {
      return Product.findByIdAndUpdate(id, updates, { new: true });
    }
    await initMemoryStore();
    const idx = memory.products.findIndex((p) => p._id === id);
    if (idx === -1) return null;
    memory.products[idx] = { ...memory.products[idx], ...updates };
    return memory.products[idx];
  },

  async deleteProduct(id) {
    if (dbStatus.mode === 'mongodb') {
      return Product.findByIdAndDelete(id);
    }
    await initMemoryStore();
    const idx = memory.products.findIndex((p) => p._id === id);
    if (idx === -1) return null;
    const [removed] = memory.products.splice(idx, 1);
    return removed;
  },

  // Users & Auth
  async findUserByEmail(email) {
    const clean = email.toLowerCase().trim();
    if (dbStatus.mode === 'mongodb') {
      return User.findOne({ email: clean });
    }
    await initMemoryStore();
    return memory.users.find((u) => u.email === clean) || null;
  },

  async findUserById(id) {
    if (dbStatus.mode === 'mongodb') {
      return User.findById(id).select('-password').lean();
    }
    await initMemoryStore();
    return sanitizeUser(memory.users.find((u) => u._id === id));
  },

  async createUser({ name, email, password, phone = '' }) {
    const cleanEmail = email.toLowerCase().trim();
    if (dbStatus.mode === 'mongodb') {
      const user = await User.create({ name, email: cleanEmail, password, phone, role: 'customer' });
      return sanitizeUser(user);
    }
    await initMemoryStore();
    const hashed = await bcrypt.hash(password, 10);
    const created = {
      _id: makeId(),
      name,
      email: cleanEmail,
      password: hashed,
      role: 'customer',
      phone,
      address: { street: '', city: '', state: '', postalCode: '', country: 'India' },
      wishlist: [],
      createdAt: new Date().toISOString(),
    };
    memory.users.push(created);
    return sanitizeUser(created);
  },

  async verifyPassword(user, candidate) {
    if (typeof user.comparePassword === 'function') {
      return user.comparePassword(candidate);
    }
    return bcrypt.compare(candidate, user.password);
  },

  async updateUserProfile(id, updates) {
    const allowed = {};
    if (updates.name) allowed.name = updates.name;
    if (updates.phone !== undefined) allowed.phone = updates.phone;
    if (updates.address) allowed.address = updates.address;

    if (dbStatus.mode === 'mongodb') {
      return User.findByIdAndUpdate(id, allowed, { new: true }).select('-password').lean();
    }
    await initMemoryStore();
    const idx = memory.users.findIndex((u) => u._id === id);
    if (idx === -1) return null;
    memory.users[idx] = { ...memory.users[idx], ...allowed };
    return sanitizeUser(memory.users[idx]);
  },

  async getAllCustomers() {
    if (dbStatus.mode === 'mongodb') {
      return User.find().select('-password').sort({ createdAt: -1 }).lean();
    }
    await initMemoryStore();
    return memory.users.map(sanitizeUser);
  },

  // Orders
  async createOrder(orderData) {
    const orderNumber = `MAA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload = {
      orderNumber,
      userId: orderData.userId || null,
      customerName: orderData.customerName,
      customerEmail: orderData.customerEmail,
      customerPhone: orderData.customerPhone,
      shippingAddress: orderData.shippingAddress,
      items: orderData.items,
      subtotal: Number(orderData.subtotal),
      shippingFee: Number(orderData.shippingFee || 0),
      discount: Number(orderData.discount || 0),
      total: Number(orderData.total),
      paymentMethod: orderData.paymentMethod || 'Card / UPI',
      paymentStatus: 'Paid',
      status: 'Processing',
    };

    if (dbStatus.mode === 'mongodb') {
      const order = await Order.create(payload);
      // Decrement stock cleanly
      for (const item of payload.items) {
        if (/^[0-9a-fA-F]{24}$/.test(item.productId)) {
          await Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: -Math.abs(item.quantity) },
          });
        }
      }
      return order;
    }

    await initMemoryStore();
    const created = { _id: makeId(), ...payload, createdAt: new Date().toISOString() };
    memory.orders.unshift(created);
    for (const item of payload.items) {
      const p = memory.products.find((prod) => prod._id === item.productId);
      if (p) {
        p.stock = Math.max(0, p.stock - item.quantity);
      }
    }
    return created;
  },

  async getOrdersByUser(userId, email) {
    if (dbStatus.mode === 'mongodb') {
      return Order.find({ $or: [{ userId }, { customerEmail: email }] })
        .sort({ createdAt: -1 })
        .lean();
    }
    await initMemoryStore();
    return memory.orders.filter((o) => o.userId === userId || o.customerEmail === email);
  },

  async getAllOrders() {
    if (dbStatus.mode === 'mongodb') {
      return Order.find().sort({ createdAt: -1 }).lean();
    }
    await initMemoryStore();
    return [...memory.orders];
  },

  async updateOrderStatus(id, status) {
    if (dbStatus.mode === 'mongodb') {
      return Order.findByIdAndUpdate(id, { status }, { new: true }).lean();
    }
    await initMemoryStore();
    const idx = memory.orders.findIndex((o) => o._id === id);
    if (idx === -1) return null;
    memory.orders[idx] = { ...memory.orders[idx], status };
    return memory.orders[idx];
  },

  // Newsletter
  async subscribeNewsletter(email) {
    const clean = email.toLowerCase().trim();
    if (dbStatus.mode === 'mongodb') {
      const existing = await Newsletter.findOne({ email: clean });
      if (existing) return { alreadySubscribed: true, email: clean };
      await Newsletter.create({ email: clean });
      return { alreadySubscribed: false, email: clean };
    }
    await initMemoryStore();
    if (memory.newsletters.includes(clean)) {
      return { alreadySubscribed: true, email: clean };
    }
    memory.newsletters.push(clean);
    return { alreadySubscribed: false, email: clean };
  },
};
