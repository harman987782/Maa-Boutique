import express from 'express';
import { store } from '../store/dataStore.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const cart = await store.getUserCart(req.user.id);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

router.put('/', async (req, res, next) => {
  try {
    const cart = await store.setUserCart(req.user.id, req.body.items || []);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

router.post('/sync', async (req, res, next) => {
  try {
    const cart = await store.mergeUserCart(req.user.id, req.body.items || []);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

router.delete('/', async (req, res, next) => {
  try {
    const cart = await store.setUserCart(req.user.id, []);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

export default router;
