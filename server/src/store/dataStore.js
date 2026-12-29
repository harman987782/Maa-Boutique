import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { dbStatus } from '../config/db.js';
import { calculateOrderTotals } from '../config/pricing.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Coupon from '../models/Coupon.js';
import Review from '../models/Review.js';
import ContactEnquiry from '../models/ContactEnquiry.js';
import Newsletter from '../models/Newsletter.js';
import { initialCategories, initialProducts, initialCoupons } from '../seed/seedData.js';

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

function assertDbAvailable() {
  if (dbStatus.mode === 'disconnected') {
    const err = new Error('Database connection is unavailable. Please check MongoDB Atlas.');
    err.status = 503;
    throw err;
  }
}

const memory = {
  users: [],
  categories: [],
  products: [],
  orders: [],
  coupons: [],
  reviews: [],
  enquiries: [],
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

  memory.products = initialProducts.map((p, idx) => ({
    _id: makeId(),
    ...p,
    createdAt: new Date(Date.now() - idx * 60000).toISOString(),
  }));

  memory.coupons = initialCoupons.map((c) => ({
    _id: makeId(),
    ...c,
    usedCount: 0,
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
      street: '14 Kala Ghoda Art Precinct',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
      country: 'India',
    },
    addresses: [],
    wishlist: [],
    cart: [],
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
    addresses: [
      {
        _id: makeId(),
        label: 'Home',
        fullName: 'Riya Kapoor',
        phone: '+91 98112 33094',
        street: '28B Jor Bagh Lane',
        city: 'New Delhi',
        state: 'Delhi',
        postalCode: '110003',
        country: 'India',
        isDefault: true,
      },
    ],
    wishlist: [memory.products[0]._id],
    cart: [],
    createdAt: now,
  };

  memory.users = [adminUser, demoCustomer];
  memory.orders = [];
  memory.reviews = [];
  memory.enquiries = [];
  memory.initialized = true;
}

export async function ensureSeeded() {
  if (dbStatus.mode === 'disconnected') return;

  if (dbStatus.mode === 'in-memory-fallback') {
    await initMemoryStore();
    return;
  }

  // Never automatically seed production DB unless explicitly requested
  if (
    (process.env.NODE_ENV === 'production' || process.env.RENDER === 'true') &&
    process.env.AUTO_SEED !== 'true'
  ) {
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

  const couponCount = await Coupon.countDocuments();
  if (couponCount === 0) {
    await Coupon.insertMany(initialCoupons);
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
      addresses: [
        {
          label: 'Home',
          fullName: 'Riya Kapoor',
          phone: '+91 98112 33094',
          street: '28B Jor Bagh Lane',
          city: 'New Delhi',
          state: 'Delhi',
          postalCode: '110003',
          country: 'India',
          isDefault: true,
        },
      ],
    });
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  return obj;
}

function normalizeCategoryFilter(cat) {
  if (!cat) return null;
  const lower = cat.trim().toLowerCase();
  if (lower === 'tops') return 'Tops and Blouses';
  if (lower === 'dresses') return 'Designer Dresses';
  if (lower === 'sale' || lower === 'sale / offers') return 'Sale Collection';
  return cat.trim();
}

export const store = {
  // Categories
  async getCategories() {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      const [categories, counts] = await Promise.all([
        Category.find().sort({ displayOrder: 1, name: 1 }).lean(),
        Product.aggregate([
          { $match: { isArchived: { $ne: true } } },
          { $group: { _id: '$category', count: { $sum: 1 } } },
        ]),
      ]);
      const countMap = new Map(counts.map((c) => [c._id, c.count]));
      return categories.map((cat) => ({
        ...cat,
        productCount: countMap.get(cat.name) || 0,
      }));
    }
    await initMemoryStore();
    return memory.categories.map((cat) => ({
      ...cat,
      productCount: memory.products.filter((p) => !p.isArchived && p.category === cat.name).length,
    }));
  },

  async createCategory(data) {
    assertDbAvailable();
    const payload = {
      name: data.name.trim(),
      slug: data.slug || slugify(data.name),
      description: data.description || '',
      image:
        data.image ||
        '/images/hero-mobile.jpg',
      featured: data.featured ?? true,
      displayOrder: Number(data.displayOrder || 99),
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
    assertDbAvailable();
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
  async getProducts(filters = {}, { includeArchived = false } = {}) {
    assertDbAvailable();
    const {
      category,
      search,
      sort,
      sale,
      onSale,
      newArrivals,
      bestSellers,
      trending,
      featured,
      sizes,
      colors,
      minPrice,
      maxPrice,
      inStock,
      page,
      limit,
    } = filters;

    const normalizedCategory = normalizeCategoryFilter(category);

    if (dbStatus.mode === 'mongodb') {
      const query = includeArchived ? {} : { isArchived: { $ne: true } };

      if (normalizedCategory && normalizedCategory !== 'All' && normalizedCategory !== 'Shop All') {
        if (normalizedCategory === 'New Arrivals') {
          query.isNewArrival = true;
        } else if (normalizedCategory === 'Sale Collection') {
          query.$or = [{ discountPercent: { $gt: 0 } }, { category: 'Sale Collection' }];
        } else {
          query.category = new RegExp(`^${normalizedCategory.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
        }
      }

      if (sale === 'true' || onSale === 'true') query.discountPercent = { $gt: 0 };
      if (newArrivals === 'true') query.isNewArrival = true;
      if (bestSellers === 'true') query.isBestSeller = true;
      if (trending === 'true') query.isTrending = true;
      if (featured === 'true') query.isFeatured = true;
      if (inStock === 'true') query.stock = { $gt: 0 };

      if (sizes) {
        const sizeList = String(sizes).split(',').map((s) => s.trim()).filter(Boolean);
        if (sizeList.length > 0) query.sizes = { $in: sizeList };
      }
      if (colors) {
        const colorList = String(colors).split(',').map((c) => new RegExp(c.trim(), 'i'));
        if (colorList.length > 0) query['colors.name'] = { $in: colorList };
      }

      if (minPrice || maxPrice) {
        const priceExpr = [];
        if (minPrice) priceExpr.push({ $gte: [{ $ifNull: ['$discountPrice', '$price'] }, Number(minPrice)] });
        if (maxPrice) priceExpr.push({ $lte: [{ $ifNull: ['$discountPrice', '$price'] }, Number(maxPrice)] });
        if (priceExpr.length > 0) query.$expr = { $and: priceExpr };
      }

      if (search) {
        const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        const searchClause = [
          { name: rx },
          { category: rx },
          { fabric: rx },
          { description: rx },
          { 'colors.name': rx },
          { tags: rx },
        ];
        if (query.$or) {
          query.$and = [{ $or: query.$or }, { $or: searchClause }];
          delete query.$or;
        } else {
          query.$or = searchClause;
        }
      }

      let sortObj = { createdAt: -1 };
      if (sort === 'price-asc') sortObj = { discountPrice: 1, price: 1 };
      else if (sort === 'price-desc') sortObj = { discountPrice: -1, price: -1 };
      else if (sort === 'rating') sortObj = { rating: -1, numReviews: -1 };
      else if (sort === 'bestselling') sortObj = { soldCount: -1, isBestSeller: -1 };

      const total = await Product.countDocuments(query);
      let cursor = Product.find(query).sort(sortObj).lean();

      const pageNum = Math.max(1, Number(page) || 1);
      const limitNum = limit ? Math.min(200, Math.max(1, Number(limit))) : 0;
      if (limitNum > 0) {
        cursor = cursor.skip((pageNum - 1) * limitNum).limit(limitNum);
      }

      const items = await cursor;
      return {
        products: items,
        total,
        page: pageNum,
        pages: limitNum > 0 ? Math.max(1, Math.ceil(total / limitNum)) : 1,
      };
    }

    await initMemoryStore();
    let list = includeArchived
      ? [...memory.products]
      : memory.products.filter((p) => !p.isArchived);

    if (normalizedCategory && normalizedCategory !== 'All' && normalizedCategory !== 'Shop All') {
      if (normalizedCategory === 'New Arrivals') {
        list = list.filter((p) => p.isNewArrival);
      } else if (normalizedCategory === 'Sale Collection') {
        list = list.filter((p) => p.discountPercent > 0 || p.category === 'Sale Collection');
      } else {
        list = list.filter((p) => p.category.toLowerCase() === normalizedCategory.toLowerCase());
      }
    }

    if (sale === 'true' || onSale === 'true') list = list.filter((p) => p.discountPercent > 0);
    if (newArrivals === 'true') list = list.filter((p) => p.isNewArrival);
    if (bestSellers === 'true') list = list.filter((p) => p.isBestSeller);
    if (trending === 'true') list = list.filter((p) => p.isTrending);
    if (featured === 'true') list = list.filter((p) => p.isFeatured);
    if (inStock === 'true') list = list.filter((p) => p.stock > 0);

    if (sizes) {
      const sizeList = String(sizes).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (sizeList.length > 0) {
        list = list.filter((p) => (p.sizes || []).some((s) => sizeList.includes(s.toLowerCase())));
      }
    }
    if (colors) {
      const colorList = String(colors).split(',').map((c) => c.trim().toLowerCase()).filter(Boolean);
      if (colorList.length > 0) {
        list = list.filter((p) =>
          (p.colors || []).some((c) => colorList.some((q) => c.name.toLowerCase().includes(q)))
        );
      }
    }

    const effectivePrice = (p) => (p.discountPrice != null ? p.discountPrice : p.price);
    if (minPrice) list = list.filter((p) => effectivePrice(p) >= Number(minPrice));
    if (maxPrice) list = list.filter((p) => effectivePrice(p) <= Number(maxPrice));

    if (search) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.fabric || '').toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.colors || []).some((c) => c.name.toLowerCase().includes(q)) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    if (sort === 'price-asc') {
      list.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    } else if (sort === 'price-desc') {
      list.sort((a, b) => effectivePrice(b) - effectivePrice(a));
    } else if (sort === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sort === 'bestselling') {
      list.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const total = list.length;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = limit ? Math.min(200, Math.max(1, Number(limit))) : 0;
    const paged = limitNum > 0 ? list.slice((pageNum - 1) * limitNum, pageNum * limitNum) : list;

    return {
      products: paged,
      total,
      page: pageNum,
      pages: limitNum > 0 ? Math.max(1, Math.ceil(total / limitNum)) : 1,
    };
  },

  async getSearchSuggestions(queryText) {
    assertDbAvailable();
    const q = String(queryText || '').trim();
    if (!q) return [];
    const { products } = await this.getProducts({ search: q, limit: 6 });
    return products.map((p) => ({
      _id: p._id,
      name: p.name,
      slug: p.slug,
      category: p.category,
      price: p.discountPrice ?? p.price,
      image: p.images?.[0],
    }));
  },

  async getProductByIdOrSlug(idOrSlug) {
    assertDbAvailable();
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
    assertDbAvailable();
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
      name: data.name.trim(),
      slug: data.slug || `${slugify(data.name)}-${Date.now().toString().slice(-4)}`,
      sku: data.sku || `MB-ATL-${Date.now().toString().slice(-5)}`,
      description: data.description || 'Crafted in small batches at our Mumbai atelier.',
      fabric: data.fabric || 'Pure Natural Blend',
      fabricCare: data.fabricCare || 'Dry clean recommended.',
      careInstructions: data.careInstructions || data.fabricCare || 'Dry clean only.',
      deliveryInfo:
        data.deliveryInfo || 'Complimentary express shipping above ₹2,999 in 3–5 business days.',
      returnInfo: data.returnInfo || 'Easy 14-day return or size exchange.',
      category: data.category || 'Designer Dresses',
      price,
      discountPrice,
      discountPercent,
      images:
        Array.isArray(data.images) && data.images.length > 0
          ? data.images
          : ['/images/hero-mobile.jpg'],
      sizes: Array.isArray(data.sizes) && data.sizes.length > 0 ? data.sizes : ['XS', 'S', 'M', 'L'],
      colors:
        Array.isArray(data.colors) && data.colors.length > 0
          ? data.colors
          : [{ name: 'Champagne', hex: '#D8BEA3' }],
      tags: Array.isArray(data.tags) ? data.tags : [],
      stock: Number(data.stock ?? 20),
      soldCount: 0,
      rating: 0,
      numReviews: 0,
      isNewArrival: Boolean(data.isNewArrival),
      isBestSeller: Boolean(data.isBestSeller),
      isTrending: Boolean(data.isTrending),
      isFeatured: Boolean(data.isFeatured),
      isArchived: Boolean(data.isArchived),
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
    assertDbAvailable();
    const clean = { ...updates };
    if (clean.price !== undefined) clean.price = Number(clean.price);
    if (clean.discountPrice !== undefined && clean.discountPrice !== '' && clean.discountPrice !== null) {
      clean.discountPrice = Number(clean.discountPrice);
    } else if (clean.discountPrice === '' || clean.discountPrice === null) {
      clean.discountPrice = null;
      clean.discountPercent = 0;
    }
    if (clean.price && clean.discountPrice && clean.discountPrice < clean.price) {
      clean.discountPercent = Math.round(((clean.price - clean.discountPrice) / clean.price) * 100);
    }
    if (clean.stock !== undefined) clean.stock = Number(clean.stock);

    if (dbStatus.mode === 'mongodb') {
      return Product.findByIdAndUpdate(id, clean, { new: true }).lean();
    }
    await initMemoryStore();
    const idx = memory.products.findIndex((p) => p._id === id);
    if (idx === -1) return null;
    memory.products[idx] = { ...memory.products[idx], ...clean };
    return memory.products[idx];
  },

  async deleteProduct(id) {
    assertDbAvailable();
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
    assertDbAvailable();
    const clean = email.toLowerCase().trim();
    if (dbStatus.mode === 'mongodb') {
      return User.findOne({ email: clean });
    }
    await initMemoryStore();
    return memory.users.find((u) => u.email === clean) || null;
  },

  async findUserById(id) {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      return User.findById(id).select('-password -resetPasswordToken -resetPasswordExpires').lean();
    }
    await initMemoryStore();
    return sanitizeUser(memory.users.find((u) => u._id === id));
  },

  async createUser({ name, email, password, phone = '' }) {
    assertDbAvailable();
    const cleanEmail = email.toLowerCase().trim();
    if (dbStatus.mode === 'mongodb') {
      const user = await User.create({ name: name.trim(), email: cleanEmail, password, phone, role: 'customer' });
      return sanitizeUser(user);
    }
    await initMemoryStore();
    const hashed = await bcrypt.hash(password, 10);
    const created = {
      _id: makeId(),
      name: name.trim(),
      email: cleanEmail,
      password: hashed,
      role: 'customer',
      phone,
      address: { street: '', city: '', state: '', postalCode: '', country: 'India' },
      addresses: [],
      wishlist: [],
      cart: [],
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

  async changeUserPassword(id, currentPassword, newPassword) {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      const user = await User.findById(id);
      if (!user) return { ok: false, status: 404, message: 'User not found.' };
      const match = await user.comparePassword(currentPassword);
      if (!match) return { ok: false, status: 400, message: 'Current password is incorrect.' };
      user.password = newPassword;
      await user.save();
      return { ok: true };
    }
    await initMemoryStore();
    const user = memory.users.find((u) => u._id === id);
    if (!user) return { ok: false, status: 404, message: 'User not found.' };
    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return { ok: false, status: 400, message: 'Current password is incorrect.' };
    user.password = await bcrypt.hash(newPassword, 10);
    return { ok: true };
  },

  async setResetToken(email, tokenHash, expiresAt) {
    assertDbAvailable();
    const clean = email.toLowerCase().trim();
    if (dbStatus.mode === 'mongodb') {
      return User.findOneAndUpdate(
        { email: clean },
        { resetPasswordToken: tokenHash, resetPasswordExpires: expiresAt },
        { new: true }
      );
    }
    await initMemoryStore();
    const user = memory.users.find((u) => u.email === clean);
    if (!user) return null;
    user.resetPasswordToken = tokenHash;
    user.resetPasswordExpires = expiresAt;
    return user;
  },

  async resetPasswordWithToken(tokenHash, newPassword) {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      const user = await User.findOne({
        resetPasswordToken: tokenHash,
        resetPasswordExpires: { $gt: new Date() },
      });
      if (!user) return null;
      user.password = newPassword;
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();
      return sanitizeUser(user);
    }
    await initMemoryStore();
    const user = memory.users.find(
      (u) =>
        u.resetPasswordToken === tokenHash &&
        u.resetPasswordExpires &&
        new Date(u.resetPasswordExpires) > new Date()
    );
    if (!user) return null;
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    return sanitizeUser(user);
  },

  async updateUserProfile(id, updates) {
    assertDbAvailable();
    const allowed = {};
    if (updates.name) allowed.name = updates.name.trim();
    if (updates.phone !== undefined) allowed.phone = updates.phone;
    if (updates.address) allowed.address = updates.address;

    if (dbStatus.mode === 'mongodb') {
      return User.findByIdAndUpdate(id, allowed, { new: true })
        .select('-password -resetPasswordToken -resetPasswordExpires')
        .lean();
    }
    await initMemoryStore();
    const idx = memory.users.findIndex((u) => u._id === id);
    if (idx === -1) return null;
    memory.users[idx] = { ...memory.users[idx], ...allowed };
    return sanitizeUser(memory.users[idx]);
  },

  // Saved Addresses
  async addAddress(userId, addr) {
    assertDbAvailable();
    const cleanAddr = {
      label: addr.label || 'Home',
      fullName: addr.fullName,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country || 'India',
      isDefault: Boolean(addr.isDefault),
    };
    if (dbStatus.mode === 'mongodb') {
      const user = await User.findById(userId);
      if (!user) return null;
      if (cleanAddr.isDefault || user.addresses.length === 0) {
        user.addresses.forEach((a) => (a.isDefault = false));
        cleanAddr.isDefault = true;
      }
      user.addresses.push(cleanAddr);
      await user.save();
      return sanitizeUser(user);
    }
    await initMemoryStore();
    const user = memory.users.find((u) => u._id === userId);
    if (!user) return null;
    if (cleanAddr.isDefault || user.addresses.length === 0) {
      user.addresses.forEach((a) => (a.isDefault = false));
      cleanAddr.isDefault = true;
    }
    user.addresses.push({ _id: makeId(), ...cleanAddr });
    return sanitizeUser(user);
  },

  async deleteAddress(userId, addrId) {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      const user = await User.findById(userId);
      if (!user) return null;
      user.addresses = user.addresses.filter((a) => a._id.toString() !== addrId);
      await user.save();
      return sanitizeUser(user);
    }
    await initMemoryStore();
    const user = memory.users.find((u) => u._id === userId);
    if (!user) return null;
    user.addresses = user.addresses.filter((a) => a._id !== addrId);
    return sanitizeUser(user);
  },

  // Wishlist Sync
  async getUserWishlist(userId) {
    assertDbAvailable();
    const user = await this.findUserById(userId);
    if (!user) return [];
    const ids = user.wishlist || [];
    if (ids.length === 0) return [];
    if (dbStatus.mode === 'mongodb') {
      const validIds = ids.filter((id) => /^[0-9a-fA-F]{24}$/.test(String(id)));
      return Product.find({ _id: { $in: validIds }, isArchived: { $ne: true } }).lean();
    }
    await initMemoryStore();
    return memory.products.filter((p) => ids.includes(p._id) && !p.isArchived);
  },

  async syncWishlist(userId, productIds = []) {
    assertDbAvailable();
    const cleanIds = [...new Set(productIds.map(String).filter(Boolean))];
    if (dbStatus.mode === 'mongodb') {
      const user = await User.findById(userId);
      if (!user) return [];
      const merged = [...new Set([...(user.wishlist || []).map(String), ...cleanIds])];
      user.wishlist = merged;
      await user.save();
      return this.getUserWishlist(userId);
    }
    await initMemoryStore();
    const user = memory.users.find((u) => u._id === userId);
    if (!user) return [];
    user.wishlist = [...new Set([...(user.wishlist || []), ...cleanIds])];
    return this.getUserWishlist(userId);
  },

  async toggleWishlistItem(userId, productId) {
    assertDbAvailable();
    const pid = String(productId);
    if (dbStatus.mode === 'mongodb') {
      const user = await User.findById(userId);
      if (!user) return [];
      const exists = user.wishlist.includes(pid);
      user.wishlist = exists
        ? user.wishlist.filter((id) => id !== pid)
        : [...user.wishlist, pid];
      await user.save();
      return this.getUserWishlist(userId);
    }
    await initMemoryStore();
    const user = memory.users.find((u) => u._id === userId);
    if (!user) return [];
    const exists = user.wishlist.includes(pid);
    user.wishlist = exists
      ? user.wishlist.filter((id) => id !== pid)
      : [...user.wishlist, pid];
    return this.getUserWishlist(userId);
  },

  // Cart Sync (MongoDB persisted per logged-in customer)
  async getValidatedCart(items = []) {
    assertDbAvailable();
    const validItems = [];
    for (const item of items) {
      const prod = await this.getProductByIdOrSlug(item.productId);
      if (!prod || prod.isArchived || prod.stock <= 0) continue;
      const qty = Math.min(prod.stock, Math.max(1, Number(item.quantity) || 1));
      const matchedColor = (prod.colors || []).find(
        (c) => c.name.toLowerCase() === String(item.color || '').toLowerCase()
      );
      validItems.push({
        productId: prod._id.toString(),
        slug: prod.slug,
        name: prod.name,
        image: matchedColor?.image || prod.images?.[0] || '/images/hero-mobile.jpg',
        price: prod.discountPrice ?? prod.price,
        originalPrice: prod.price,
        stock: prod.stock,
        size: item.size || prod.sizes?.[0] || 'M',
        color: matchedColor?.name || item.color || prod.colors?.[0]?.name || 'Champagne',
        quantity: qty,
      });
    }
    return validItems;
  },

  async getUserCart(userId) {
    assertDbAvailable();
    const user = await this.findUserById(userId);
    if (!user) return [];
    return this.getValidatedCart(user.cart || []);
  },

  async setUserCart(userId, items = []) {
    assertDbAvailable();
    const validated = await this.getValidatedCart(items);
    if (dbStatus.mode === 'mongodb') {
      await User.findByIdAndUpdate(userId, { cart: validated });
      return validated;
    }
    await initMemoryStore();
    const user = memory.users.find((u) => u._id === userId);
    if (user) user.cart = validated;
    return validated;
  },

  async mergeUserCart(userId, guestItems = []) {
    assertDbAvailable();
    const existing = await this.getUserCart(userId);
    const mergedMap = new Map();
    for (const item of [...existing, ...guestItems]) {
      const key = `${item.productId}::${item.size || 'M'}::${item.color || 'Champagne'}`;
      if (mergedMap.has(key)) {
        const prev = mergedMap.get(key);
        prev.quantity += Number(item.quantity || 1);
      } else {
        mergedMap.set(key, { ...item, quantity: Number(item.quantity || 1) });
      }
    }
    return this.setUserCart(userId, Array.from(mergedMap.values()));
  },

  async getAllCustomers() {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      return User.find().select('-password -resetPasswordToken -resetPasswordExpires').sort({ createdAt: -1 }).lean();
    }
    await initMemoryStore();
    return memory.users.map(sanitizeUser);
  },

  // Coupons
  async validateCoupon(code, subtotal) {
    assertDbAvailable();
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) return { valid: false, message: 'Please enter a coupon code.' };

    let coupon = null;
    if (dbStatus.mode === 'mongodb') {
      coupon = await Coupon.findOne({ code: cleanCode }).lean();
    } else {
      await initMemoryStore();
      coupon = memory.coupons.find((c) => c.code === cleanCode) || null;
    }

    if (!coupon || !coupon.isActive) {
      return { valid: false, message: 'Invalid or inactive coupon code.' };
    }
    if (new Date(coupon.expiresAt) < new Date()) {
      return { valid: false, message: 'This coupon has expired.' };
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return { valid: false, message: 'This coupon has reached its maximum usage limit.' };
    }
    if (Number(subtotal) < coupon.minOrderAmount) {
      return {
        valid: false,
        message: `Minimum order of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required for ${cleanCode}.`,
      };
    }

    let discount =
      coupon.type === 'percentage'
        ? Math.round((Number(subtotal) * coupon.value) / 100)
        : Math.round(coupon.value);

    if (coupon.maxDiscount != null) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
    discount = Math.min(discount, Number(subtotal));

    return {
      valid: true,
      coupon: {
        _id: coupon._id,
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        description: coupon.description,
      },
      discount,
    };
  },

  async getAllCoupons() {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      return Coupon.find().sort({ createdAt: -1 }).lean();
    }
    await initMemoryStore();
    return [...memory.coupons];
  },

  async createCoupon(data) {
    assertDbAvailable();
    const payload = {
      code: String(data.code).trim().toUpperCase(),
      description: data.description || '',
      type: data.type === 'fixed' ? 'fixed' : 'percentage',
      value: Number(data.value),
      minOrderAmount: Number(data.minOrderAmount || 0),
      maxDiscount: data.maxDiscount ? Number(data.maxDiscount) : null,
      expiresAt: new Date(data.expiresAt || Date.now() + 30 * 86400000),
      usageLimit: Number(data.usageLimit || 100),
      isActive: data.isActive !== false,
    };
    if (dbStatus.mode === 'mongodb') {
      return Coupon.create(payload);
    }
    await initMemoryStore();
    if (memory.coupons.some((c) => c.code === payload.code)) {
      throw new Error('Coupon code already exists');
    }
    const created = { _id: makeId(), ...payload, usedCount: 0, createdAt: new Date().toISOString() };
    memory.coupons.unshift(created);
    return created;
  },

  async toggleCoupon(id) {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      const c = await Coupon.findById(id);
      if (!c) return null;
      c.isActive = !c.isActive;
      await c.save();
      return c.toObject();
    }
    await initMemoryStore();
    const c = memory.coupons.find((item) => item._id === id);
    if (!c) return null;
    c.isActive = !c.isActive;
    return c;
  },

  async deleteCoupon(id) {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      return Coupon.findByIdAndDelete(id);
    }
    await initMemoryStore();
    const idx = memory.coupons.findIndex((c) => c._id === id);
    if (idx === -1) return null;
    const [removed] = memory.coupons.splice(idx, 1);
    return removed;
  },

  // Orders (Server-side validation of price, stock, coupon, totals, idempotency)
  async createOrder(orderInput) {
    assertDbAvailable();

    // Prevent duplicate submissions with same idempotencyKey
    if (orderInput.idempotencyKey) {
      if (dbStatus.mode === 'mongodb') {
        const existing = await Order.findOne({ idempotencyKey: orderInput.idempotencyKey }).lean();
        if (existing) return existing;
      } else {
        await initMemoryStore();
        const existing = memory.orders.find((o) => o.idempotencyKey === orderInput.idempotencyKey);
        if (existing) return existing;
      }
    }

    const verifiedItems = [];
    for (const rawItem of orderInput.items || []) {
      const prod = await this.getProductByIdOrSlug(rawItem.productId);
      if (!prod || prod.isArchived) {
        const err = new Error(`Product "${rawItem.name || rawItem.productId}" is no longer available.`);
        err.status = 400;
        throw err;
      }
      const qty = Math.max(1, Number(rawItem.quantity) || 1);
      if (prod.stock < qty) {
        const err = new Error(`Only ${prod.stock} unit(s) left in stock for "${prod.name}".`);
        err.status = 400;
        throw err;
      }
      if (prod.sizes?.length > 0 && rawItem.size && !prod.sizes.includes(rawItem.size)) {
        const err = new Error(`Selected size "${rawItem.size}" is unavailable for "${prod.name}".`);
        err.status = 400;
        throw err;
      }
      const unitPrice = prod.discountPrice ?? prod.price;
      const matchedColor = (prod.colors || []).find(
        (c) => c.name.toLowerCase() === String(rawItem.color || '').toLowerCase()
      );

      verifiedItems.push({
        productId: prod._id.toString(),
        slug: prod.slug,
        sku: prod.sku || '',
        name: prod.name,
        image: matchedColor?.image || prod.images?.[0] || '/images/hero-mobile.jpg',
        price: unitPrice,
        originalPrice: prod.price,
        quantity: qty,
        size: rawItem.size || prod.sizes?.[0] || 'M',
        color: matchedColor?.name || rawItem.color || prod.colors?.[0]?.name || 'Champagne',
      });
    }

    if (verifiedItems.length === 0) {
      const err = new Error('No valid items in order.');
      err.status = 400;
      throw err;
    }

    const rawSubtotal = verifiedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    let discount = 0;
    let appliedCouponCode = null;
    if (orderInput.couponCode) {
      const check = await this.validateCoupon(orderInput.couponCode, rawSubtotal);
      if (!check.valid) {
        const err = new Error(check.message);
        err.status = 400;
        throw err;
      }
      discount = check.discount;
      appliedCouponCode = check.coupon.code;
    }

    const totals = calculateOrderTotals({ subtotal: rawSubtotal, discount });
    const orderNumber = `MAA-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const paymentMethod = orderInput.paymentMethod || 'Cash on Delivery';

    const payload = {
      orderNumber,
      idempotencyKey: orderInput.idempotencyKey || undefined,
      userId: orderInput.userId || null,
      customerName: orderInput.customerName.trim(),
      customerEmail: orderInput.customerEmail.toLowerCase().trim(),
      customerPhone: orderInput.customerPhone.trim(),
      shippingAddress: orderInput.shippingAddress,
      items: verifiedItems,
      subtotal: totals.subtotal,
      discount: totals.discount,
      couponCode: appliedCouponCode,
      shippingFee: totals.shippingFee,
      taxAmount: totals.taxAmount,
      total: totals.total,
      paymentMethod,
      paymentStatus: paymentMethod.includes('Demo') ? 'Paid' : 'Pending',
      status: 'Confirmed',
      statusHistory: [
        { status: 'Confirmed', note: 'Order confirmed at Maa Boutique', updatedAt: new Date() },
      ],
    };

    if (dbStatus.mode === 'mongodb') {
      // Atomic stock decrement with condition stock >= qty
      const decremented = [];
      try {
        for (const item of verifiedItems) {
          const updated = await Product.findOneAndUpdate(
            { _id: item.productId, stock: { $gte: item.quantity } },
            { $inc: { stock: -item.quantity, soldCount: item.quantity } },
            { new: true }
          );
          if (!updated) {
            throw new Error(`Insufficient stock for "${item.name}".`);
          }
          decremented.push(item);
        }

        const order = await Order.create(payload);

        if (appliedCouponCode) {
          await Coupon.updateOne({ code: appliedCouponCode }, { $inc: { usedCount: 1 } });
        }

        if (orderInput.userId && orderInput.clearUserCart !== false) {
          await User.findByIdAndUpdate(orderInput.userId, { cart: [] });
        }

        return order.toObject();
      } catch (err) {
        // Roll back decremented stock on failure
        for (const item of decremented) {
          await Product.updateOne(
            { _id: item.productId },
            { $inc: { stock: item.quantity, soldCount: -item.quantity } }
          );
        }
        throw err;
      }
    }

    await initMemoryStore();
    for (const item of verifiedItems) {
      const p = memory.products.find((prod) => prod._id === item.productId);
      if (p) {
        p.stock = Math.max(0, p.stock - item.quantity);
        p.soldCount = (p.soldCount || 0) + item.quantity;
      }
    }
    if (appliedCouponCode) {
      const c = memory.coupons.find((cp) => cp.code === appliedCouponCode);
      if (c) c.usedCount += 1;
    }
    if (orderInput.userId && orderInput.clearUserCart !== false) {
      const u = memory.users.find((usr) => usr._id === orderInput.userId);
      if (u) u.cart = [];
    }
    const created = { _id: makeId(), ...payload, createdAt: new Date().toISOString() };
    memory.orders.unshift(created);
    return created;
  },

  async getOrdersByUser(userId, email) {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      return Order.find({ $or: [{ userId }, { customerEmail: email.toLowerCase() }] })
        .sort({ createdAt: -1 })
        .lean();
    }
    await initMemoryStore();
    return memory.orders.filter(
      (o) => o.userId === userId || o.customerEmail === email.toLowerCase()
    );
  },

  async getOrderById(id) {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      if (/^[0-9a-fA-F]{24}$/.test(id)) {
        return Order.findById(id).lean();
      }
      return Order.findOne({ orderNumber: id }).lean();
    }
    await initMemoryStore();
    return memory.orders.find((o) => o._id === id || o.orderNumber === id) || null;
  },

  async getAllOrders({ search, status } = {}) {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      const query = {};
      if (status && status !== 'All') query.status = status;
      if (search) {
        const rx = new RegExp(search.trim(), 'i');
        query.$or = [{ orderNumber: rx }, { customerName: rx }, { customerEmail: rx }];
      }
      return Order.find(query).sort({ createdAt: -1 }).lean();
    }
    await initMemoryStore();
    let list = [...memory.orders];
    if (status && status !== 'All') list = list.filter((o) => o.status === status);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q)
      );
    }
    return list;
  },

  async updateOrderStatus(id, status, reason = '') {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      const existing = await Order.findById(id);
      if (!existing) return null;
      const wasCancelled = existing.status === 'Cancelled';
      existing.status = status;
      if (reason) existing.cancellationReason = reason;
      existing.statusHistory.push({ status, note: reason || `Status updated to ${status}`, updatedAt: new Date() });
      await existing.save();

      // Restore stock if transitioning into Cancelled
      if (status === 'Cancelled' && !wasCancelled) {
        for (const item of existing.items) {
          if (/^[0-9a-fA-F]{24}$/.test(item.productId)) {
            await Product.updateOne(
              { _id: item.productId },
              { $inc: { stock: item.quantity, soldCount: -item.quantity } }
            );
          }
        }
      }
      return existing.toObject();
    }
    await initMemoryStore();
    const idx = memory.orders.findIndex((o) => o._id === id);
    if (idx === -1) return null;
    const wasCancelled = memory.orders[idx].status === 'Cancelled';
    memory.orders[idx] = {
      ...memory.orders[idx],
      status,
      cancellationReason: reason || memory.orders[idx].cancellationReason,
    };
    if (status === 'Cancelled' && !wasCancelled) {
      for (const item of memory.orders[idx].items) {
        const p = memory.products.find((prod) => prod._id === item.productId);
        if (p) p.stock += item.quantity;
      }
    }
    return memory.orders[idx];
  },

  // Reviews
  async getProductReviews(productId) {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      return Review.find({ productId: String(productId) }).sort({ createdAt: -1 }).lean();
    }
    await initMemoryStore();
    return memory.reviews.filter((r) => r.productId === String(productId));
  },

  async getAllReviews() {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      return Review.find().sort({ createdAt: -1 }).lean();
    }
    await initMemoryStore();
    return [...memory.reviews];
  },

  async createOrUpdateReview({ productId, userId, userName, rating, title, comment }) {
    assertDbAvailable();
    const prod = await this.getProductByIdOrSlug(productId);
    if (!prod) {
      const err = new Error('Product not found.');
      err.status = 404;
      throw err;
    }
    const pid = prod._id.toString();

    // Check if customer purchased this product
    const userOrders = await this.getOrdersByUser(userId, '');
    const verifiedPurchase = userOrders.some(
      (o) => o.status !== 'Cancelled' && o.items.some((i) => i.productId === pid)
    );

    if (dbStatus.mode === 'mongodb') {
      const review = await Review.findOneAndUpdate(
        { productId: pid, userId },
        {
          productId: pid,
          productName: prod.name,
          productSlug: prod.slug,
          userId,
          userName,
          rating: Number(rating),
          title: title || '',
          comment,
          verifiedPurchase,
        },
        { upsert: true, new: true }
      ).lean();

      const all = await Review.find({ productId: pid }).lean();
      const avg = all.reduce((s, r) => s + r.rating, 0) / all.length;
      await Product.findByIdAndUpdate(pid, {
        rating: Number(avg.toFixed(1)),
        numReviews: all.length,
      });
      return review;
    }

    await initMemoryStore();
    const existingIdx = memory.reviews.findIndex(
      (r) => r.productId === pid && r.userId === userId
    );
    const revObj = {
      _id: existingIdx > -1 ? memory.reviews[existingIdx]._id : makeId(),
      productId: pid,
      productName: prod.name,
      productSlug: prod.slug,
      userId,
      userName,
      rating: Number(rating),
      title: title || '',
      comment,
      verifiedPurchase,
      createdAt: new Date().toISOString(),
    };
    if (existingIdx > -1) memory.reviews[existingIdx] = revObj;
    else memory.reviews.unshift(revObj);

    const all = memory.reviews.filter((r) => r.productId === pid);
    const avg = all.reduce((s, r) => s + r.rating, 0) / all.length;
    const p = memory.products.find((item) => item._id === pid);
    if (p) {
      p.rating = Number(avg.toFixed(1));
      p.numReviews = all.length;
    }
    return revObj;
  },

  async deleteReview(id) {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      const removed = await Review.findByIdAndDelete(id).lean();
      if (removed) {
        const all = await Review.find({ productId: removed.productId }).lean();
        const avg = all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0;
        await Product.findByIdAndUpdate(removed.productId, {
          rating: Number(avg.toFixed(1)),
          numReviews: all.length,
        });
      }
      return removed;
    }
    await initMemoryStore();
    const idx = memory.reviews.findIndex((r) => r._id === id);
    if (idx === -1) return null;
    const [removed] = memory.reviews.splice(idx, 1);
    return removed;
  },

  // Contact Enquiries
  async createContactEnquiry(data) {
    assertDbAvailable();
    const payload = {
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      subject: data.subject.trim(),
      message: data.message.trim(),
      status: 'New',
    };
    if (dbStatus.mode === 'mongodb') {
      return ContactEnquiry.create(payload);
    }
    await initMemoryStore();
    const created = { _id: makeId(), ...payload, createdAt: new Date().toISOString() };
    memory.enquiries.unshift(created);
    return created;
  },

  async getAllEnquiries() {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      return ContactEnquiry.find().sort({ createdAt: -1 }).lean();
    }
    await initMemoryStore();
    return [...memory.enquiries];
  },

  async updateEnquiryStatus(id, status, adminNote = '') {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      return ContactEnquiry.findByIdAndUpdate(id, { status, adminNote }, { new: true }).lean();
    }
    await initMemoryStore();
    const e = memory.enquiries.find((item) => item._id === id);
    if (!e) return null;
    e.status = status;
    e.adminNote = adminNote;
    return e;
  },

  // Newsletter
  async subscribeNewsletter(email) {
    assertDbAvailable();
    const clean = email.toLowerCase().trim();
    if (dbStatus.mode === 'mongodb') {
      const existing = await Newsletter.findOne({ email: clean });
      if (existing && existing.isSubscribed) {
        return { alreadySubscribed: true, email: clean };
      }
      if (existing) {
        existing.isSubscribed = true;
        existing.unsubscribedAt = null;
        await existing.save();
        return { alreadySubscribed: false, resubscribed: true, email: clean };
      }
      await Newsletter.create({ email: clean, isSubscribed: true });
      return { alreadySubscribed: false, email: clean };
    }
    await initMemoryStore();
    const existing = memory.newsletters.find((n) => n.email === clean);
    if (existing && existing.isSubscribed) {
      return { alreadySubscribed: true, email: clean };
    }
    if (existing) {
      existing.isSubscribed = true;
      return { alreadySubscribed: false, resubscribed: true, email: clean };
    }
    memory.newsletters.push({
      _id: makeId(),
      email: clean,
      isSubscribed: true,
      createdAt: new Date().toISOString(),
    });
    return { alreadySubscribed: false, email: clean };
  },

  async unsubscribeNewsletter(email) {
    assertDbAvailable();
    const clean = email.toLowerCase().trim();
    if (dbStatus.mode === 'mongodb') {
      const doc = await Newsletter.findOneAndUpdate(
        { email: clean },
        { isSubscribed: false, unsubscribedAt: new Date() },
        { new: true }
      );
      return Boolean(doc);
    }
    await initMemoryStore();
    const doc = memory.newsletters.find((n) => n.email === clean);
    if (!doc) return false;
    doc.isSubscribed = false;
    doc.unsubscribedAt = new Date().toISOString();
    return true;
  },

  async getAllNewsletterSubscribers() {
    assertDbAvailable();
    if (dbStatus.mode === 'mongodb') {
      return Newsletter.find().sort({ createdAt: -1 }).lean();
    }
    await initMemoryStore();
    return [...memory.newsletters];
  },

  // Admin Analytics
  async getAdminStats() {
    assertDbAvailable();
    const [{ products }, orders, customers, categories, enquiries, subscribers] = await Promise.all([
      this.getProducts({}, { includeArchived: true }),
      this.getAllOrders(),
      this.getAllCustomers(),
      this.getCategories(),
      this.getAllEnquiries(),
      this.getAllNewsletterSubscribers(),
    ]);

    const eligibleOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = eligibleOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const lowStockProducts = products.filter((p) => !p.isArchived && p.stock <= 10);

    // Build genuine sales breakdown by date (last 7 orders or grouped days) and category
    const byCategoryMap = new Map();
    const byDayMap = new Map();
    for (const order of eligibleOrders) {
      const dayKey = new Date(order.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
      });
      byDayMap.set(dayKey, (byDayMap.get(dayKey) || 0) + Number(order.total || 0));

      for (const item of order.items || []) {
        const prod = products.find((p) => p._id.toString() === String(item.productId));
        const catName = prod?.category || 'Atelier';
        byCategoryMap.set(
          catName,
          (byCategoryMap.get(catName) || 0) + Number(item.price) * Number(item.quantity)
        );
      }
    }

    return {
      stats: {
        totalRevenue,
        totalOrders: orders.length,
        totalProducts: products.filter((p) => !p.isArchived).length,
        archivedProducts: products.filter((p) => p.isArchived).length,
        totalCustomers: customers.filter((c) => c.role === 'customer').length,
        totalCategories: categories.length,
        lowStockCount: lowStockProducts.length,
        openEnquiries: enquiries.filter((e) => e.status !== 'Resolved').length,
        activeSubscribers: subscribers.filter((s) => s.isSubscribed !== false).length,
      },
      lowStockProducts: lowStockProducts.slice(0, 8),
      salesByCategory: Array.from(byCategoryMap.entries()).map(([category, revenue]) => ({
        category,
        revenue,
      })),
      salesByDay: Array.from(byDayMap.entries())
        .slice(0, 7)
        .reverse()
        .map(([date, revenue]) => ({ date, revenue })),
    };
  },
};
