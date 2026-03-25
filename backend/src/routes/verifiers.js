import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../database/db.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Helper functions
const runAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const getAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const allAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
};

// Get all verifier accounts (Admin only)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const verifiers = await allAsync('SELECT * FROM verifierAccounts ORDER BY name ASC');
    
    const processed = verifiers.map(v => ({
      ...v,
      assignedEventIds: v.assignedEventIds ? JSON.parse(v.assignedEventIds) : [],
      schedules: v.schedules ? JSON.parse(v.schedules) : []
    }));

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

    await runAsync(
      `INSERT INTO verifierAccounts (id, name, email, password, assignedEventId, assignedEventIds, schedules)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        verifierId, name, email, password, assignedEventId || null,
        assignedEventIds ? JSON.stringify(assignedEventIds) : '[]',
        schedules ? JSON.stringify(schedules) : '[]'
      ]
    );

    const verifier = await getAsync('SELECT * FROM verifierAccounts WHERE id = ?', [verifierId]);

    res.status(201).json({
      ...verifier,
      assignedEventIds: JSON.parse(verifier.assignedEventIds),
      schedules: JSON.parse(verifier.schedules)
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

    await runAsync(
      `UPDATE verifierAccounts SET name = ?, email = ?, password = ?, assignedEventId = ?, assignedEventIds = ?, schedules = ?
       WHERE id = ?`,
      [
        name, email, password, assignedEventId || null,
        assignedEventIds ? JSON.stringify(assignedEventIds) : '[]',
        schedules ? JSON.stringify(schedules) : '[]',
        req.params.id
      ]
    );

    const verifier = await getAsync('SELECT * FROM verifierAccounts WHERE id = ?', [req.params.id]);

    if (!verifier) {
      return res.status(404).json({ error: 'Verifier not found' });
    }

    res.json({
      ...verifier,
      assignedEventIds: JSON.parse(verifier.assignedEventIds),
      schedules: JSON.parse(verifier.schedules)
    });
  } catch (error) {
    console.error('Error updating verifier:', error);
    res.status(500).json({ error: 'Failed to update verifier account' });
  }
});

// Delete verifier account (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await runAsync('DELETE FROM verifierAccounts WHERE id = ?', [req.params.id]);
    res.json({ message: 'Verifier account deleted successfully' });
  } catch (error) {
    console.error('Error deleting verifier:', error);
    res.status(500).json({ error: 'Failed to delete verifier account' });
  }
});

export default router;
