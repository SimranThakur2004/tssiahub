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
    
    // Get all associated data for each event
    for (let event of events) {
      // Get participants count
      const countResult = await getAsync('SELECT COUNT(*) as count FROM participants WHERE eventId = ?', [event.id]);
      event.participantCount = countResult?.count || 0;

      // Get custom fields
      const customFields = await allAsync('SELECT * FROM customFields WHERE eventId = ? ORDER BY orderIndex', [event.id]);
      event.customFields = customFields.map(f => ({
        ...f,
        required: !!f.required,
        enabled: !!f.enabled,
        options: f.options ? JSON.parse(f.options) : undefined
      }));

      // Get configurations
      event.landingPageConfig = await getAsync('SELECT * FROM landingPageConfig WHERE eventId = ?', [event.id]);
      if (event.landingPageConfig && event.landingPageConfig.customSections) {
        event.landingPageConfig.customSections = JSON.parse(event.landingPageConfig.customSections);
      }

      event.ticketConfig = await getAsync('SELECT * FROM ticketConfig WHERE eventId = ?', [event.id]);
      
      event.successPageConfig = await getAsync('SELECT * FROM successPageConfig WHERE eventId = ?', [event.id]);
      if (event.successPageConfig && event.successPageConfig.customNotes) {
        event.successPageConfig.customNotes = JSON.parse(event.successPageConfig.customNotes);
      }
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

    // Get participants count
    const countResult = await getAsync('SELECT COUNT(*) as count FROM participants WHERE eventId = ?', [event.id]);
    event.participantCount = countResult?.count || 0;

    // Get custom fields
    const customFields = await allAsync('SELECT * FROM customFields WHERE eventId = ? ORDER BY orderIndex', [event.id]);
    event.customFields = customFields.map(f => ({
      ...f,
      required: !!f.required,
      enabled: !!f.enabled,
      options: f.options ? JSON.parse(f.options) : undefined
    }));

    // Get landing page config
    event.landingPageConfig = await getAsync('SELECT * FROM landingPageConfig WHERE eventId = ?', [event.id]);
    if (event.landingPageConfig && event.landingPageConfig.customSections) {
      event.landingPageConfig.customSections = JSON.parse(event.landingPageConfig.customSections);
    }

    // Get ticket config
    event.ticketConfig = await getAsync('SELECT * FROM ticketConfig WHERE eventId = ?', [event.id]);

    // Get success page config
    event.successPageConfig = await getAsync('SELECT * FROM successPageConfig WHERE eventId = ?', [event.id]);
    if (event.successPageConfig && event.successPageConfig.customNotes) {
      event.successPageConfig.customNotes = JSON.parse(event.successPageConfig.customNotes);
    }

    res.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Create event (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { 
      title, date, startTime, endDate, endTime, address, description, 
      imageUrl, eventFor, participantCount, customFields, 
      landingPageConfig, ticketConfig, successPageConfig 
    } = req.body;

    if (!title || !date || !address) {
      return res.status(400).json({ error: 'Title, date, and address are required' });
    }

    const eventId = uuidv4();

    // Insert main event record
    await runAsync(
      `INSERT INTO events (id, title, date, startTime, endDate, endTime, address, description, imageUrl, eventFor, participantCount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [eventId, title, date, startTime, endDate || date, endTime, address, description, imageUrl, eventFor || 'all', participantCount || 0]
    );

    // Insert custom fields
    if (Array.isArray(customFields)) {
      for (let field of customFields) {
        const fieldId = uuidv4();
        await runAsync(
          `INSERT INTO customFields (id, eventId, label, type, placeholder, required, enabled, orderIndex, options)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            fieldId, eventId, field.label, field.type, field.placeholder || '',
            field.required ? 1 : 0, field.enabled ? 1 : 0, field.order || 0,
            field.options ? JSON.stringify(field.options) : null
          ]
        );
      }
    }

    // Insert landing page config
    if (landingPageConfig) {
      await runAsync(
        `INSERT INTO landingPageConfig (id, eventId, heroTitle, heroSubtitle, showImage, showCountdown, showVenue, showSchedule, customSections)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          uuidv4(), eventId, landingPageConfig.heroTitle || '', landingPageConfig.heroSubtitle || '',
          landingPageConfig.showImage ? 1 : 0, landingPageConfig.showCountdown ? 1 : 0,
          landingPageConfig.showVenue ? 1 : 0, landingPageConfig.showSchedule ? 1 : 0,
          JSON.stringify(landingPageConfig.customSections || [])
        ]
      );
    }

    // Insert ticket config
    if (ticketConfig) {
      await runAsync(
        `INSERT INTO ticketConfig (id, eventId, enabled, prefix, template, showQR, showLogo, customMessage)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          uuidv4(), eventId, ticketConfig.enabled ? 1 : 0, ticketConfig.prefix || 'TSSIA',
          ticketConfig.template || 'standard', ticketConfig.showQR ? 1 : 0,
          ticketConfig.showLogo ? 1 : 0, ticketConfig.customMessage || ''
        ]
      );
    }

    // Insert success page config
    if (successPageConfig) {
      await runAsync(
        `INSERT INTO successPageConfig (id, eventId, eventBrief, adminQuote, customNotes)
         VALUES (?, ?, ?, ?, ?)`,
        [
          uuidv4(), eventId, successPageConfig.eventBrief || '', successPageConfig.adminQuote || '',
          JSON.stringify(successPageConfig.customNotes || [])
        ]
      );
    }

    const event = await getAsync('SELECT * FROM events WHERE id = ?', [eventId]);
    
    // Fetch associated data for the response
    const fields = await allAsync('SELECT * FROM customFields WHERE eventId = ? ORDER BY orderIndex', [eventId]);
    event.customFields = fields.map(f => ({ ...f, required: !!f.required, enabled: !!f.enabled, options: f.options ? JSON.parse(f.options) : undefined }));
    
    event.landingPageConfig = landingPageConfig;
    event.ticketConfig = ticketConfig;
    event.successPageConfig = successPageConfig;

    res.status(201).json(event);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update event (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { 
      title, date, startTime, endDate, endTime, address, description, 
      imageUrl, eventFor, customFields, landingPageConfig, 
      ticketConfig, successPageConfig 
    } = req.body;

    await runAsync(
      `UPDATE events SET title = ?, date = ?, startTime = ?, endDate = ?, endTime = ?, address = ?, description = ?, imageUrl = ?, eventFor = ?, updatedAt = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [title, date, startTime, endDate, endTime, address, description, imageUrl, eventFor, req.params.id]
    );

    // Update custom fields (delete and re-insert for simplicity)
    if (customFields) {
      await runAsync('DELETE FROM customFields WHERE eventId = ?', [req.params.id]);
      for (let field of customFields) {
        await runAsync(
          `INSERT INTO customFields (id, eventId, label, type, placeholder, required, enabled, orderIndex, options)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            uuidv4(), req.params.id, field.label, field.type, field.placeholder || '',
            field.required ? 1 : 0, field.enabled ? 1 : 0, field.order || 0,
            field.options ? JSON.stringify(field.options) : null
          ]
        );
      }
    }

    // Update configs (upsert-like behavior)
    if (landingPageConfig) {
      await runAsync('DELETE FROM landingPageConfig WHERE eventId = ?', [req.params.id]);
      await runAsync(
        `INSERT INTO landingPageConfig (id, eventId, heroTitle, heroSubtitle, showImage, showCountdown, showVenue, showSchedule, customSections)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          uuidv4(), req.params.id, landingPageConfig.heroTitle || '', landingPageConfig.heroSubtitle || '',
          landingPageConfig.showImage ? 1 : 0, landingPageConfig.showCountdown ? 1 : 0,
          landingPageConfig.showVenue ? 1 : 0, landingPageConfig.showSchedule ? 1 : 0,
          JSON.stringify(landingPageConfig.customSections || [])
        ]
      );
    }

    if (ticketConfig) {
      await runAsync('DELETE FROM ticketConfig WHERE eventId = ?', [req.params.id]);
      await runAsync(
        `INSERT INTO ticketConfig (id, eventId, enabled, prefix, template, showQR, showLogo, customMessage)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          uuidv4(), req.params.id, ticketConfig.enabled ? 1 : 0, ticketConfig.prefix || 'TSSIA',
          ticketConfig.template || 'standard', ticketConfig.showQR ? 1 : 0,
          ticketConfig.showLogo ? 1 : 0, ticketConfig.customMessage || ''
        ]
      );
    }

    if (successPageConfig) {
      await runAsync('DELETE FROM successPageConfig WHERE eventId = ?', [req.params.id]);
      await runAsync(
        `INSERT INTO successPageConfig (id, eventId, eventBrief, adminQuote, customNotes)
         VALUES (?, ?, ?, ?, ?)`,
        [
          uuidv4(), req.params.id, successPageConfig.eventBrief || '', successPageConfig.adminQuote || '',
          JSON.stringify(successPageConfig.customNotes || [])
        ]
      );
    }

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
    const eventId = req.params.id;
    
    // Delete from all associated tables
    await runAsync('DELETE FROM customFields WHERE eventId = ?', [eventId]);
    await runAsync('DELETE FROM landingPageConfig WHERE eventId = ?', [eventId]);
    await runAsync('DELETE FROM ticketConfig WHERE eventId = ?', [eventId]);
    await runAsync('DELETE FROM successPageConfig WHERE eventId = ?', [eventId]);
    await runAsync('DELETE FROM scanLogs WHERE eventId = ?', [eventId]);
    // Note: We might want to keep participants or delete them too. 
    // Usually, it's safer to delete participants if the event is gone.
    await runAsync('DELETE FROM participants WHERE eventId = ?', [eventId]);
    
    await runAsync('DELETE FROM events WHERE id = ?', [eventId]);
    
    res.json({ message: 'Event and all associated data deleted successfully' });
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
