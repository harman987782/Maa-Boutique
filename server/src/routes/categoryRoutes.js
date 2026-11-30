import express from 'express';
import { store } from '../store/dataStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const categories = await store.getCategories();
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
