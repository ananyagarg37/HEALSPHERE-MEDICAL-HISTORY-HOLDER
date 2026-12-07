import express from 'express';
import { MEDICAL_CATEGORIES } from '../models/MedicalEntry.js';
import { requireAuth } from '../middleware/AuthMiddleware.js';
import {
  createEntryForUser,
  deleteEntryForUser,
  listEntriesForUser,
  updateEntryForUser,
} from '../repositories/VaultRepo.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const { category = '', search = '' } = req.query;
    const result = await listEntriesForUser(req.userId, {
      category: String(category),
      search: String(search),
    });
    return res.json(result);
  } catch {
    return res.status(500).json({ error: 'Failed to load medical entries.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { category, title, status, recordDate, details } = req.body;
    if (!MEDICAL_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: `Invalid category. Choose: ${MEDICAL_CATEGORIES.join(', ')}` });
    }
    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Title / medical condition name is required.' });
    }
    const entry = await createEntryForUser(req.userId, { category, title, status, recordDate, details });
    return res.status(201).json({ entry });
  } catch {
    return res.status(500).json({ error: 'Failed to save medical entry.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updated = await updateEntryForUser(req.userId, req.params.id, req.body || {});
    if (!updated) return res.status(404).json({ error: 'Medical entry not found.' });
    return res.json({ entry: updated });
  } catch {
    return res.status(500).json({ error: 'Failed to update medical entry.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await deleteEntryForUser(req.userId, req.params.id);
    if (!ok) return res.status(404).json({ error: 'Medical entry not found.' });
    return res.json({ message: 'Medical entry deleted.', id: req.params.id });
  } catch {
    return res.status(500).json({ error: 'Failed to delete medical entry.' });
  }
});

export default router;