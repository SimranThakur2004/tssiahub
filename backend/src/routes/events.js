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

// Get all events
router.get('/', async (req, res) => {
  try {
    const events = await allAsync('SELECT * FROM events ORDER BY date DESC');
    
    // Get participants count and custom fields for each event
    for (let event of events) {
      const countResult = await getAsync('SELECT COUNT(*) as count FROM participants WHERE eventId = ?', [event.id]);
      event.participantCount = countResult?.count || 0;

      const fields = await allAsync('SELECT * FROM customFields WHERE eventId = ? ORDER BY orderIndex', [event.id]);
      event.customFields = fields;
    }

    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await getAsync('SELECT * FROM events WHERE id = ?', [req.params.id]);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Get custom fields
    const customFields = await allAsync('SELECT * FROM customFields WHERE eventId = ? ORDER BY orderIndex', [event.id]);
    event.customFields = customFields;

    // Get landing page config
    const landingConfig = await getAsync('SELECT * FROM landingPageConfig WHERE eventId = ?', [event.id]);
    event.landingPageConfig = landingConfig;

    // Get ticket config
    const ticketConfig = await getAsync('SELECT * FROM ticketConfig WHERE eventId = ?', [event.id]);
    event.ticketConfig = ticketConfig;

    // Get success page config
    const successConfig = await getAsync('SELECT * FROM successPageConfig WHERE eventId = ?', [event.id]);
    event.successPageConfig = successConfig;

    // Get participants count
    const countResult = await getAsync('SELECT COUNT(*) as count FROM participants WHERE eventId = ?', [event.id]);
    event.participantCount = countResult?.count || 0;

    res.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Create event (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { title, date, startTime, endDate, endTime, address, description, imageUrl, eventFor, participantCount } = req.body;

    if (!title || !date || !address) {
      return res.status(400).json({ error: 'Title, date, and address are required' });
    }

    const eventId = uuidv4();

    await runAsync(
      `INSERT INTO events (id, title, date, startTime, endDate, endTime, address, description, imageUrl, eventFor, participantCount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [eventId, title, date, startTime, endDate || date, endTime, address, description, imageUrl, eventFor || 'all', participantCount || 0]
    );

    const event = await getAsync('SELECT * FROM events WHERE id = ?', [eventId]);
    event.customFields = [];

    res.status(201).json(event);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update event (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { title, date, startTime, endDate, endTime, address, description, imageUrl, eventFor } = req.body;

    await runAsync(
      `UPDATE events SET title = ?, date = ?, startTime = ?, endDate = ?, endTime = ?, address = ?, description = ?, imageUrl = ?, eventFor = ?, updatedAt = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [title, date, startTime, endDate, endTime, address, description, imageUrl, eventFor, req.params.id]
    );

    const event = await getAsync('SELECT * FROM events WHERE id = ?', [req.params.id]);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete event (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await runAsync('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Get event participants
router.get('/:id/participants', async (req, res) => {
  try {
    const participants = await allAsync(
      'SELECT * FROM participants WHERE eventId = ? ORDER BY registeredAt DESC',
      [req.params.id]
    );

    res.json(participants);
  } catch (error) {
    console.error('Error fetching participants:', error);
    res.status(500).json({ error: 'Failed to fetch participants' });
  }
});

// Update custom fields for an event
router.post('/:id/custom-fields', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { customFields } = req.body;

    if (!Array.isArray(customFields)) {
      return res.status(400).json({ error: 'Custom fields must be an array' });
    }

    // Delete existing fields
    await runAsync('DELETE FROM customFields WHERE eventId = ?', [req.params.id]);

    // Insert new fields
    for (let field of customFields) {
      const fieldId = uuidv4();
      await runAsync(
        `INSERT INTO customFields (id, eventId, label, type, placeholder, required, enabled, orderIndex, options)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          fieldId,
          req.params.id,
          field.label,
          field.type,
          field.placeholder,
          field.required ? 1 : 0,
          field.enabled ? 1 : 0,
          field.order,
          field.options ? JSON.stringify(field.options) : null
        ]
      );
    }

    const fields = await allAsync('SELECT * FROM customFields WHERE eventId = ?', [req.params.id]);
    res.json(fields);
  } catch (error) {
    console.error('Error updating custom fields:', error);
    res.status(500).json({ error: 'Failed to update custom fields' });
  }
});

// Get custom fields for an event
router.get('/:id/custom-fields', async (req, res) => {
  try {
    const fields = await allAsync(
      'SELECT * FROM customFields WHERE eventId = ? ORDER BY orderIndex',
      [req.params.id]
    );

    const processedFields = fields.map(f => ({
      ...f,
      options: f.options ? JSON.parse(f.options) : undefined,
      required: !!f.required,
      enabled: !!f.enabled
    }));

    res.json(processedFields);
  } catch (error) {
    console.error('Error fetching custom fields:', error);
    res.status(500).json({ error: 'Failed to fetch custom fields' });
  }
});

export default router;
