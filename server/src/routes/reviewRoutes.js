import express from 'express';
import { store } from '../store/dataStore.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const reviews = await store.getAllReviews();
    res.json({ reviews: reviews.slice(0, 6) });
  } catch (err) {
    next(err);
  }
});

router.get('/:productId', async (req, res, next) => {
  try {
    const reviews = await store.getProductReviews(req.params.productId);
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

router.post('/:productId', protect, async (req, res, next) => {
  try {
    const { rating, title, comment } = req.body;
    const numRating = Number(rating);
    if (!numRating || numRating < 1 || numRating > 5 || !comment?.trim()) {
      return res.status(400).json({ message: 'Rating (1–5) and review comment are required.' });
    }

    const review = await store.createOrUpdateReview({
      productId: req.params.productId,
      userId: req.user.id,
      userName: req.user.name,
      rating: numRating,
      title,
      comment: comment.trim(),
    });
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

export default router;
