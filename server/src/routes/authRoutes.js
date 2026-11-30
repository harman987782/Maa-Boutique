import express from 'express';
import { store } from '../store/dataStore.js';
import { protect, signToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await store.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await store.createUser({ name, email, password, phone });
    const token = signToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await store.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const valid = await store.verifyPassword(user, password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const safeUser = user.toObject ? user.toObject() : { ...user };
    delete safeUser.password;
    const token = signToken(safeUser);
    res.json({ user: safeUser, token });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Login failed.' });
  }
});

router.get('/me', protect, async (req, res) => {
  try {
    const user = await store.findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/me', protect, async (req, res) => {
  try {
    const updated = await store.updateUserProfile(req.user.id, req.body);
    if (!updated) return res.status(404).json({ message: 'User not found.' });
    res.json({ user: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
