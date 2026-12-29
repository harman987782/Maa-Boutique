import express from 'express';
import { store } from '../store/dataStore.js';

const router = express.Router();

router.post('/subscribe', async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    const result = await store.subscribeNewsletter(email);
    res.status(201).json({
      message: result.alreadySubscribed
        ? 'You are already subscribed to the Maa Boutique Atelier Dispatch.'
        : 'Welcome to Maa Boutique. Use code MAA10 for 10% off orders above ₹1,999.',
      ...result,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/unsubscribe', async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    const removed = await store.unsubscribeNewsletter(email);
    if (!removed) {
      return res.status(404).json({ message: 'This email is not on our subscriber list.' });
    }
    res.json({ message: 'You have been unsubscribed from Maa Boutique emails.' });
  } catch (err) {
    next(err);
  }
});

export default router;
