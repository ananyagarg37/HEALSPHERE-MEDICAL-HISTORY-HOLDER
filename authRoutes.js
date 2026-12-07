import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getJwtSecret, requireAuth } from '../middleware/AuthMiddleware.js';
import {
  createUser,
  findUserByEmail,
  findUserById,
  updateUserProfile,
} from '../repositories/VaultRepo.js';
import { DEMO_EMAIL, ensureDemoData } from '../utils/seedDemoData.js';

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ userId: String(userId) }, getJwtSecret(), { expiresIn: '7d' });
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, bloodGroup, dateOfBirth, gender } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const profile = await createUser({
      name,
      email,
      passwordHash,
      bloodGroup: bloodGroup || 'O+',
      dateOfBirth: dateOfBirth || '',
      gender: gender || '',
      isDemoAccount: false,
    });
    return res.status(201).json({ token: signToken(profile.id), user: profile });
  } catch (err) {
    console.error('[Auth Register Error]', err);
    return res.status(500).json({ error: 'Failed to create account.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const found = await findUserByEmail(email);
    if (!found || !(await bcrypt.compare(password, found.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    return res.json({ token: signToken(found.id), user: found.profile });
  } catch (err) {
    console.error('[Auth Login Error]', err);
    return res.status(500).json({ error: 'Login failed.' });
  }
});

router.post('/demo', async (_req, res) => {
  try {
    const existing = await findUserByEmail(DEMO_EMAIL);
    const demoProfile = existing ? existing.profile : await ensureDemoData();
    return res.json({ token: signToken(demoProfile.id), user: demoProfile });
  } catch (err) {
    console.error('[Demo Auth Error]', err);
    return res.status(500).json({ error: 'Could not start demo session.' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const profile = await findUserById(req.userId);
    if (!profile) return res.status(404).json({ error: 'Patient account not found.' });
    return res.json({ user: profile });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load profile.' });
  }
});

router.put('/profile', requireAuth, async (req, res) => {
  try {
    const updated = await updateUserProfile(req.userId, req.body || {});
    if (!updated) return res.status(404).json({ error: 'Patient account not found.' });
    return res.json({ user: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update patient profile.' });
  }
});

export default router;