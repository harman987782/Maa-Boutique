import express from 'express';
import { store } from '../store/dataStore.js';

const router = express.Router();

router.post('/validate', async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    const result = await store.validateCoupon(code, Number(subtotal || 0));
    if (!result.valid) {
      return res.status(400).json({ message: result.message });
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
