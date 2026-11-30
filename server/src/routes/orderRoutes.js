import express from 'express';
import { store } from '../store/dataStore.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { customerName, customerEmail, customerPhone, shippingAddress, items, paymentMethod } =
      req.body;

    if (!customerName || !customerEmail || !customerPhone || !shippingAddress?.street || !items?.length) {
      return res.status(400).json({ message: 'Please complete all shipping and order details.' });
    }

    const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    const shippingFee = subtotal >= 200 ? 0 : 15;
    const total = subtotal + shippingFee;

    const order = await store.createOrder({
      userId: req.body.userId || null,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      subtotal,
      shippingFee,
      discount: 0,
      total,
      paymentMethod: paymentMethod || 'Card / UPI',
    });

    res.status(201).json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Could not place order.' });
  }
});

router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await store.getOrdersByUser(req.user.id, req.user.email);
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
