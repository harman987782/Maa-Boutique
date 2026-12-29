import express from 'express';
import { store } from '../store/dataStore.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '')) || !subject?.trim() || !message?.trim()) {
      return res.status(400).json({ message: 'Please complete all enquiry fields with a valid email.' });
    }
    const enquiry = await store.createContactEnquiry({ name, email, subject, message });
    res.status(201).json({
      message: 'Your enquiry has been received by our atelier concierge.',
      enquiry,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
