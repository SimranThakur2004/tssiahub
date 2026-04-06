import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import db, { runAsync, getAsync, allAsync, pool, transformRow } from '../database/db.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all verifier accounts (Admin only)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const verifiers = await allAsync("SELECT * FROM users WHERE role_id = 2 ORDER BY name ASC");
    
    const processed = verifiers.map(v => {
      const transformed = transformRow(v);
      return {
        ...transformed,
        assignedEventIds: transformed.assignedEventIds ? (typeof transformed.assignedEventIds === 'string' ? JSON.parse(transformed.assignedEventIds) : transformed.assignedEventIds) : [],
        schedules: transformed.schedules ? (typeof transformed.schedules === 'string' ? JSON.parse(transformed.schedules) : transformed.schedules) : []
      };
    });

    res.json(processed);
  } catch (error) {
    console.error('Error fetching verifiers:', error);
    res.status(500).json({ error: 'Failed to fetch verifiers' });
  }
});

// Create verifier account (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, email, password, assignedEventId, assignedEventIds, schedules } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const verifierId = uuidv4();

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await pool.query(
      `INSERT INTO users (id, name, email, password, role_id, assignedeventid, assignedeventids, schedules, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [
        verifierId, name, email, hashedPassword, 2, assignedEventId || null,
        assignedEventIds ? JSON.stringify(assignedEventIds) : '[]',
        schedules ? JSON.stringify(schedules) : '[]'
      ]
    );

    const verifier = transformRow(await getAsync('SELECT * FROM users WHERE id = $1', [verifierId]));

    res.status(201).json({
      ...verifier,
      assignedEventIds: typeof verifier.assignedEventIds === 'string' ? JSON.parse(verifier.assignedEventIds) : verifier.assignedEventIds,
      schedules: typeof verifier.schedules === 'string' ? JSON.parse(verifier.schedules) : verifier.schedules
    });
  } catch (error) {
    console.error('Error creating verifier:', error);
    res.status(500).json({ error: 'Failed to create verifier account' });
  }
});

// Update verifier account (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, email, password, assignedEventId, assignedEventIds, schedules } = req.body;

    let hashedPassword = password;
    if (password) {
       const salt = await bcrypt.genSalt(10);
       hashedPassword = await bcrypt.hash(password, salt);
    }

    await pool.query(
      `UPDATE users SET name = $1, email = $2, password = $3, assignedeventid = $4, assignedeventids = $5, schedules = $6, updated_at = CURRENT_TIMESTAMP
       WHERE id = $7 AND role_id = 2`,
      [
        name, email, hashedPassword, assignedEventId || null,
        assignedEventIds ? JSON.stringify(assignedEventIds) : '[]',
        schedules ? JSON.stringify(schedules) : '[]',
        req.params.id
      ]
    );

    const rawVerifier = await getAsync('SELECT * FROM users WHERE id = $1', [req.params.id]);

    if (!rawVerifier) {
      return res.status(404).json({ error: 'Verifier not found' });
    }

    const verifier = transformRow(rawVerifier);

    res.json({
      ...verifier,
      assignedEventIds: typeof verifier.assignedEventIds === 'string' ? JSON.parse(verifier.assignedEventIds) : verifier.assignedEventIds,
      schedules: typeof verifier.schedules === 'string' ? JSON.parse(verifier.schedules) : verifier.schedules
    });
  } catch (error) {
    console.error('Error updating verifier:', error);
    res.status(500).json({ error: 'Failed to update verifier account' });
  }
});

// Delete verifier account (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await pool.query("DELETE FROM users WHERE id = $1 AND role_id = 2", [req.params.id]);
    res.json({ message: 'Verifier account deleted successfully' });
  } catch (error) {
    console.error('Error deleting verifier:', error);
    res.status(500).json({ error: 'Failed to delete verifier account' });
  }
});

export default router;
