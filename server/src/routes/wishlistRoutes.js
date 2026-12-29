import express from 'express';
import { store } from '../store/dataStore.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const wishlist = await store.getUserWishlist(req.user.id);
    res.json({ wishlist });
  } catch (err) {
    next(err);
  }
});

router.post('/toggle', async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required.' });
    const wishlist = await store.toggleWishlistItem(req.user.id, productId);
    res.json({ wishlist });
  } catch (err) {
    next(err);
  }
});

router.post('/sync', async (req, res, next) => {
  try {
    const wishlist = await store.syncWishlist(req.user.id, req.body.productIds || []);
    res.json({ wishlist });
  } catch (err) {
    next(err);
  }
});

export default router;
