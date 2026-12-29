import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { store } from '../store/dataStore.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { dbStatus } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 30);
    cb(null, `${base || 'garment'}-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed.'));
  },
});

const router = express.Router();
router.use(protect, adminOnly);

router.get('/stats', async (_req, res, next) => {
  try {
    const analytics = await store.getAdminStats();
    res.json({ ...analytics, dbStatus });
  } catch (err) {
    next(err);
  }
});

router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file provided.' });
  }
  res.status(201).json({ imageUrl: `/uploads/${req.file.filename}` });
});

router.post('/upload-multiple', upload.array('images', 5), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: 'No image files provided.' });
  }
  const imageUrls = req.files.map((f) => `/uploads/${f.filename}`);
  res.status(201).json({ imageUrls });
});

// Products CRUD + Archive
router.get('/products', async (req, res, next) => {
  try {
    const result = await store.getProducts(req.query, { includeArchived: true });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/products', async (req, res, next) => {
  try {
    if (!req.body.name || req.body.price === undefined) {
      return res.status(400).json({ message: 'Product name and price are required.' });
    }
    const product = await store.createProduct(req.body);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

router.put('/products/:id', async (req, res, next) => {
  try {
    const product = await store.updateProduct(req.params.id, req.body);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

router.patch('/products/:id/archive', async (req, res, next) => {
  try {
    const existing = await store.getProductByIdOrSlug(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Product not found.' });
    const product = await store.updateProduct(req.params.id, {
      isArchived: !existing.isArchived,
    });
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    const removed = await store.deleteProduct(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
});

// Categories CRUD
router.post('/categories', async (req, res, next) => {
  try {
    if (!req.body.name) {
      return res.status(400).json({ message: 'Category name is required.' });
    }
    const category = await store.createCategory(req.body);
    res.status(201).json({ category });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/categories/:id', async (req, res, next) => {
  try {
    const removed = await store.deleteCategory(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Category not found.' });
    res.json({ message: 'Category removed.' });
  } catch (err) {
    next(err);
  }
});

// Orders
router.get('/orders', async (req, res, next) => {
  try {
    const orders = await store.getAllOrders(req.query);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    const { status, reason } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }
    const order = await store.updateOrderStatus(req.params.id, status, reason);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// Customers
router.get('/customers', async (_req, res, next) => {
  try {
    const customers = await store.getAllCustomers();
    res.json({ customers });
  } catch (err) {
    next(err);
  }
});

// Coupons CRUD
router.get('/coupons', async (_req, res, next) => {
  try {
    const coupons = await store.getAllCoupons();
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
});

router.post('/coupons', async (req, res, next) => {
  try {
    if (!req.body.code || !req.body.value) {
      return res.status(400).json({ message: 'Coupon code and value are required.' });
    }
    const coupon = await store.createCoupon(req.body);
    res.status(201).json({ coupon });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.patch('/coupons/:id/toggle', async (req, res, next) => {
  try {
    const coupon = await store.toggleCoupon(req.params.id);
    if (!coupon) return res.status(404).json({ message: 'Coupon not found.' });
    res.json({ coupon });
  } catch (err) {
    next(err);
  }
});

router.delete('/coupons/:id', async (req, res, next) => {
  try {
    const removed = await store.deleteCoupon(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Coupon not found.' });
    res.json({ message: 'Coupon deleted.' });
  } catch (err) {
    next(err);
  }
});

// Enquiries
router.get('/enquiries', async (_req, res, next) => {
  try {
    const enquiries = await store.getAllEnquiries();
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

router.patch('/enquiries/:id', async (req, res, next) => {
  try {
    const updated = await store.updateEnquiryStatus(
      req.params.id,
      req.body.status || 'Resolved',
      req.body.adminNote || ''
    );
    if (!updated) return res.status(404).json({ message: 'Enquiry not found.' });
    res.json({ enquiry: updated });
  } catch (err) {
    next(err);
  }
});

// Newsletter
router.get('/newsletter', async (_req, res, next) => {
  try {
    const subscribers = await store.getAllNewsletterSubscribers();
    res.json({ subscribers });
  } catch (err) {
    next(err);
  }
});

// Reviews Moderation
router.get('/reviews', async (_req, res, next) => {
  try {
    const reviews = await store.getAllReviews();
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

router.delete('/reviews/:id', async (req, res, next) => {
  try {
    const removed = await store.deleteReview(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Review not found.' });
    res.json({ message: 'Review removed.' });
  } catch (err) {
    next(err);
  }
});

export default router;
