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

router.get('/stats', async (_req, res) => {
  try {
    const [products, orders, customers, categories] = await Promise.all([
      store.getProducts(),
      store.getAllOrders(),
      store.getAllCustomers(),
      store.getCategories(),
    ]);

    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    const lowStockCount = products.filter((p) => p.stock <= 10).length;

    res.json({
      stats: {
        totalRevenue,
        totalOrders: orders.length,
        totalProducts: products.length,
        totalCustomers: customers.filter((c) => c.role === 'customer').length,
        totalCategories: categories.length,
        lowStockCount,
      },
      dbStatus,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file provided.' });
  }
  const imageUrl = `/uploads/${req.file.filename}`;
  res.status(201).json({ imageUrl });
});

// Products CRUD
router.post('/products', async (req, res) => {
  try {
    if (!req.body.name || req.body.price === undefined) {
      return res.status(400).json({ message: 'Product name and price are required.' });
    }
    const product = await store.createProduct(req.body);
    res.status(201).json({ product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const product = await store.updateProduct(req.params.id, req.body);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const removed = await store.deleteProduct(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Categories CRUD
router.post('/categories', async (req, res) => {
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

router.delete('/categories/:id', async (req, res) => {
  try {
    const removed = await store.deleteCategory(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Category not found.' });
    res.json({ message: 'Category removed.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Orders
router.get('/orders', async (_req, res) => {
  try {
    const orders = await store.getAllOrders();
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }
    const order = await store.updateOrderStatus(req.params.id, status);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Customers
router.get('/customers', async (_req, res) => {
  try {
    const customers = await store.getAllCustomers();
    res.json({ customers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
