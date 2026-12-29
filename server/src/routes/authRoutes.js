import express from 'express';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { store } from '../store/dataStore.js';
import { protect, signToken } from '../middleware/auth.js';

const router = express.Router();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !name.trim() || !isValidEmail(email) || !password) {
      return res.status(400).json({ message: 'Valid name, email, and password are required.' });
    }
    if (String(password).length < 6) {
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
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: 'Valid email and password are required.' });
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
    delete safeUser.resetPasswordToken;
    delete safeUser.resetPasswordExpires;
    const token = signToken(safeUser);
    res.json({ user: safeUser, token });
  } catch (err) {
    next(err);
  }
});

router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await store.findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.put('/me', protect, async (req, res, next) => {
  try {
    const updated = await store.updateUserProfile(req.user.id, req.body);
    if (!updated) return res.status(404).json({ message: 'User not found.' });
    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
});

router.put('/change-password', protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res
        .status(400)
        .json({ message: 'Current password and a new password (min 6 characters) are required.' });
    }
    const result = await store.changeUserPassword(req.user.id, currentPassword, newPassword);
    if (!result.ok) {
      return res.status(result.status || 400).json({ message: result.message });
    }
    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (!smtpHost || !smtpUser || !smtpPass) {
      return res.status(503).json({
        message:
          'Password reset email delivery is not configured on this server (missing SMTP credentials). Please contact concierge@maaboutique.com for assistance.',
      });
    }

    const user = await store.findUserByEmail(email);
    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 3600 * 1000);
      await store.setResetToken(email, tokenHash, expiresAt);

      const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
      const resetUrl = `${clientUrl}/reset-password?token=${rawToken}`;

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || `"Maa Boutique" <${smtpUser}>`,
        to: email,
        subject: 'Maa Boutique — Reset Your Password',
        html: `<p>We received a request to reset your Maa Boutique password.</p><p><a href="${resetUrl}">Click here to reset your password</a> (valid for 1 hour).</p>`,
      });
    }

    res.json({
      message:
        'If an account exists with that email, a password reset link has been sent.',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ message: 'Valid reset token and password (min 6 chars) are required.' });
    }
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await store.resetPasswordWithToken(tokenHash, newPassword);
    if (!user) {
      return res.status(400).json({ message: 'Reset token is invalid or has expired.' });
    }
    res.json({ message: 'Password reset successful. Please sign in.' });
  } catch (err) {
    next(err);
  }
});

// Saved Addresses
router.post('/addresses', protect, async (req, res, next) => {
  try {
    const { fullName, phone, street, city, state, postalCode } = req.body;
    if (!fullName || !phone || !street || !city || !state || !postalCode) {
      return res.status(400).json({ message: 'All address fields are required.' });
    }
    const user = await store.addAddress(req.user.id, req.body);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
});

router.delete('/addresses/:addrId', protect, async (req, res, next) => {
  try {
    const user = await store.deleteAddress(req.user.id, req.params.addrId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

export default router;
