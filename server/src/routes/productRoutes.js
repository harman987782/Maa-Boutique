import express from 'express';
import { store } from '../store/dataStore.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const result = await store.getProducts(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/suggestions', async (req, res, next) => {
  try {
    const suggestions = await store.getSearchSuggestions(req.query.q);
    res.json({ suggestions });
  } catch (err) {
    next(err);
  }
});

router.get('/:idOrSlug', async (req, res, next) => {
  try {
    const product = await store.getProductByIdOrSlug(req.params.idOrSlug);
    if (!product || product.isArchived) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    const [{ products: allInCategory }, reviews] = await Promise.all([
      store.getProducts({ category: product.category, limit: 8 }),
      store.getProductReviews(product._id),
    ]);
    const related = allInCategory
      .filter((p) => p._id.toString() !== product._id.toString())
      .slice(0, 4);
    res.json({ product, related, reviews });
  } catch (err) {
    next(err);
  }
});

export default router;
