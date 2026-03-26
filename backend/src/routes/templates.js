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

const allAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
};

// Get all ticket templates
router.get('/tickets', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const templates = await allAsync('SELECT * FROM ticketTemplates ORDER BY createdAt DESC');
    const processed = templates.map(t => ({
      ...t,
      design: JSON.parse(t.design)
    }));
    res.json(processed);
  } catch (error) {
    console.error('Error fetching ticket templates:', error);
    res.status(500).json({ error: 'Failed to fetch ticket templates' });
  }
});

// Save ticket template
router.post('/tickets', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, design } = req.body;
    if (!name || !design) {
      return res.status(400).json({ error: 'Name and design are required' });
    }

    const id = uuidv4();
    await runAsync(
      'INSERT INTO ticketTemplates (id, name, design) VALUES (?, ?, ?)',
      [id, name, JSON.stringify(design)]
    );

    const template = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM ticketTemplates WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    res.status(201).json({
      ...template,
      design: JSON.parse(template.design)
    });
  } catch (error) {
    console.error('Error saving ticket template:', error);
    res.status(500).json({ error: 'Failed to save ticket template' });
  }
});

// Delete ticket template
router.delete('/tickets/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await runAsync('DELETE FROM ticketTemplates WHERE id = ?', [req.params.id]);
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Error deleting ticket template:', error);
    res.status(500).json({ error: 'Failed to delete template' });
  }
});

export default router;
