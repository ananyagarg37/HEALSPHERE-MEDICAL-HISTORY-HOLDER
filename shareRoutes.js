import express from 'express';
import { MEDICAL_CATEGORIES } from '../models/MedicalEntry.js';
import { requireAuth } from '../middleware/AuthMiddleware.js';
import {
  createShareForUser,
  listSharesForUser,
  resolvePublicShareToken,
  revokeAllSharesForUser,
  revokeShareForUser,
} from '../repositories/VaultRepo.js';

const router = express.Router();

// PUBLIC QR VIEWER (no patient login required)
router.get('/public/:token', async (req, res) => {
  try {
    const result = await resolvePublicShareToken(req.params.token);
    if (result.errorStatus) {
      return res.status(result.errorStatus).json({
        code: result.code,
        error: result.error,
        revokedAt: result.revokedAt,
        expiresAt: result.expiresAt,
        recipientName: result.recipientName,
      });
    }
    return res.json(result);
  } catch {
    return res.status(500).json({ error: 'Unable to verify shared medical pass.' });
  }
});

// PROTECTED PATIENT CONTROLS
router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    return res.json(await listSharesForUser(req.userId));
  } catch {
    return res.status(500).json({ error: 'Failed to load QR share history.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { recipientName, purpose, allowedCategories, selectedEntryIds, durationMinutes, includeBasicProfile } =
      req.body;
    if (!recipientName || !String(recipientName).trim()) {
      return res.status(400).json({ error: 'Recipient name (doctor or clinic) is required.' });
    }
    const categories = Array.isArray(allowedCategories)
      ? allowedCategories.filter((c) => MEDICAL_CATEGORIES.includes(c))
      : [];
    if (categories.length === 0) {
      return res.status(400).json({ error: 'Select at least one medical category to share.' });
    }
    const mins = Number(durationMinutes);
    if (!Number.isFinite(mins) || mins < 1 || mins > 43200) {
      return res.status(400).json({ error: 'Duration must be between 1 minute and 30 days.' });
    }
    const share = await createShareForUser(req.userId, {
      recipientName,
      purpose,
      allowedCategories: categories,
      selectedEntryIds,
      durationMinutes: mins,
      includeBasicProfile,
    });
    return res.status(201).json({ share });
  } catch {
    return res.status(500).json({ error: 'Failed to create QR share pass.' });
  }
});

router.patch('/:id/revoke', async (req, res) => {
  try {
    const share = await revokeShareForUser(req.userId, req.params.id);
    if (!share) return res.status(404).json({ error: 'Share pass not found.' });
    return res.json({ message: `Access revoked for ${share.recipientName}.`, share });
  } catch {
    return res.status(500).json({ error: 'Failed to revoke QR pass.' });
  }
});

router.post('/revoke-all', async (req, res) => {
  try {
    const revokedCount = await revokeAllSharesForUser(req.userId);
    return res.json({ message: 'All active QR shares revoked.', revokedCount });
  } catch {
    return res.status(500).json({ error: 'Failed to revoke active shares.' });
  }
});

export default router;