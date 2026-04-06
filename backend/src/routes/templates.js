import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { allAsync, runAsync, getAsync } from '../database/db.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all ticket templates
router.get('/tickets', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const templates = await allAsync('SELECT * FROM ticket_templates ORDER BY name ASC');
    const processed = templates.map(t => ({
      ...t,
      design: typeof t.design === 'string' ? JSON.parse(t.design) : t.design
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
      'INSERT INTO ticket_templates (id, name, design) VALUES (?, ?, ?)',
      [id, name, JSON.stringify(design)]
    );

    const template = await getAsync('SELECT * FROM ticket_templates WHERE id = ?', [id]);

    res.status(201).json({
      ...template,
      design: typeof template.design === 'string' ? JSON.parse(template.design) : template.design
    });
  } catch (error) {
    console.error('Error saving ticket template:', error);
    res.status(500).json({ error: 'Failed to save ticket template' });
  }
});

// Update ticket template
router.put('/tickets/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, design } = req.body;
    await runAsync(
      'UPDATE ticket_templates SET name = ?, design = ? WHERE id = ?',
      [name, JSON.stringify(design), req.params.id]
    );
    res.json({ message: 'Template updated successfully' });
  } catch (error) {
    console.error('Error updating ticket template:', error);
    res.status(500).json({ error: 'Failed to update template' });
  }
});

// Delete ticket template
router.get('/tickets/test', (req, res) => res.json({ status: 'ok' }));

router.delete('/tickets/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await runAsync('DELETE FROM ticket_templates WHERE id = ?', [req.params.id]);
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Error deleting ticket template:', error);
    res.status(500).json({ error: 'Failed to delete template' });
  }
});

export default router;
