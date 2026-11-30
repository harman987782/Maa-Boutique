import express from 'express';
import { store } from '../store/dataStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const products = await store.getProducts(req.query);
    res.json({ products });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:idOrSlug', async (req, res) => {
  try {
    const product = await store.getProductByIdOrSlug(req.params.idOrSlug);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    const allInCategory = await store.getProducts({ category: product.category });
    const related = allInCategory.filter((p) => p._id.toString() !== product._id.toString()).slice(0, 4);
    res.json({ product, related });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
