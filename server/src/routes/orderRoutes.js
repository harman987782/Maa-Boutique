import express from 'express';
import { store } from '../store/dataStore.js';
import { optionalAuth, protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      paymentMethod,
      couponCode,
      idempotencyKey,
      clearUserCart,
    } = req.body;

    if (
      !customerName?.trim() ||
      !customerEmail?.includes('@') ||
      !customerPhone?.trim() ||
      !shippingAddress?.street?.trim() ||
      !shippingAddress?.city?.trim() ||
      !shippingAddress?.state?.trim() ||
      !shippingAddress?.postalCode?.trim() ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({ message: 'Please complete all shipping and order details.' });
    }

    const order = await store.createOrder({
      userId: req.user?.id || null,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      couponCode: couponCode || null,
      idempotencyKey: idempotencyKey || null,
      clearUserCart,
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

router.get('/my-orders', protect, async (req, res, next) => {
  try {
    const orders = await store.getOrdersByUser(req.user.id, req.user.email);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', protect, async (req, res, next) => {
  try {
    const order = await store.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    const isOwner =
      order.userId === req.user.id ||
      order.customerEmail?.toLowerCase() === req.user.email?.toLowerCase();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to view this order.' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/cancel', protect, async (req, res, next) => {
  try {
    const order = await store.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    const isOwner =
      order.userId === req.user.id ||
      order.customerEmail?.toLowerCase() === req.user.email?.toLowerCase();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to cancel this order.' });
    }
    if (!['Pending', 'Confirmed'].includes(order.status)) {
      return res.status(400).json({
        message: `Orders in "${order.status}" status cannot be cancelled online.`,
      });
    }
    const updated = await store.updateOrderStatus(
      order._id.toString(),
      'Cancelled',
      req.body.reason || 'Cancelled by customer'
    );
    res.json({ order: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
