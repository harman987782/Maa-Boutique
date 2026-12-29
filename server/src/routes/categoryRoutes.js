import express from 'express';
import { store } from '../store/dataStore.js';

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const categories = await store.getCategories();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

export default router;
