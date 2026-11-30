import express from 'express';
import { store } from '../store/dataStore.js';

const router = express.Router();

router.post('/subscribe', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    const result = await store.subscribeNewsletter(email);
    res.status(201).json({
      message: result.alreadySubscribed
        ? 'You are already part of the Maa Boutique inner circle.'
        : 'Welcome to Maa Boutique. Enjoy 10% off your first atelier order with code MAA10.',
      ...result,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
