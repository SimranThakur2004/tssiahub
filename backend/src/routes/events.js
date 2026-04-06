import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db, { runAsync, getAsync, allAsync, pool, transformRow } from '../database/db.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Helper to format event for frontend
const formatEvent = async (event) => {
  if (!event) return null;
  
  const formatted = { ...transformRow(event) };
  formatted.title = event.name;

  // 1. Get participant count
  const countRes = await getAsync('SELECT COUNT(*) as count FROM participants WHERE event_id = $1', [event.id]);
  formatted.participantCount = parseInt(countRes?.count || 0);

  // 2. Get image
  if (event.image_id) {
    const imgRes = await getAsync('SELECT url FROM images WHERE id = $1', [event.image_id]);
    formatted.imageUrl = imgRes?.url;
  }

  // 3. Get target audience (eventFor)
  const targetRes = await getAsync(`
    SELECT et.name 
    FROM event_targets et 
    JOIN event_target_map etm ON et.id = etm.target_id 
    WHERE etm.event_id = $1`, 
    [event.id]
  );
  formatted.eventFor = targetRes?.name || 'All';

  // 4. Get custom fields
  const cf_data = await allAsync(`
    SELECT cf.*, ft.name as type_name 
    FROM custom_fields cf
    JOIN field_types ft ON cf.field_type_id = ft.id
    WHERE cf.event_id = $1
  `, [event.id]);
  formatted.customFields = cf_data.map(f => ({
    id: f.id,
    label: f.label || f.field_name,   // transformRow may have already mapped it
    type: f.type_name || f.type,
    required: !!(f.required !== undefined ? f.required : f.is_required),
    enabled: !!(f.enabled !== undefined ? f.enabled : f.is_enabled)
  }));

  // 5. Get configurations
  formatted.landingPageConfig = await getAsync('SELECT * FROM landing_page_configurations WHERE event_id = $1', [event.id]);
  if (formatted.landingPageConfig) {
    const lpc = formatted.landingPageConfig;
    if (typeof lpc.customSections === 'string') lpc.customSections = JSON.parse(lpc.customSections);
    if (typeof lpc.sponsors === 'string') lpc.sponsors = JSON.parse(lpc.sponsors);
    if (typeof lpc.noticeBlock === 'string') lpc.noticeBlock = JSON.parse(lpc.noticeBlock);
    lpc.showImage = !!lpc.showImage;
    lpc.showCountdown = !!lpc.showCountdown;
    lpc.showVenue = !!lpc.showVenue;
    lpc.showSchedule = !!lpc.showSchedule;
    lpc.showMemberBlock = !!lpc.showMemberBlock;
  }

  formatted.ticketConfig = await getAsync('SELECT * FROM ticket_configurations WHERE event_id = $1', [event.id]);
  if (formatted.ticketConfig) {
     formatted.ticketConfig.enabled = !!formatted.ticketConfig.is_enabled;
     formatted.ticketConfig.showQR = !!formatted.ticketConfig.show_qr;
     formatted.ticketConfig.showLogo = !!formatted.ticketConfig.show_logo;
     formatted.ticketConfig.template = formatted.ticketConfig.template_name;
  }

  const successRes = await getAsync('SELECT * FROM success_pages WHERE event_id = $1', [event.id]);
  if (successRes && successRes.description) {
    try {
      const parsed = typeof successRes.description === 'string' ? JSON.parse(successRes.description) : successRes.description;
      formatted.successPageConfig = { ...successRes, ...parsed };
    } catch (e) {}
  }

  // 6. Handle dates
  if (event.start_datetime) {
    const dt = new Date(event.start_datetime);
    if (!isNaN(dt)) {
      formatted.date = dt.toISOString().split('T')[0];
      formatted.startTime = dt.toTimeString().split(' ')[0].substring(0, 5);
    }
  }
  if (event.end_datetime) {
    const dt = new Date(event.end_datetime);
    if (!isNaN(dt)) {
      formatted.endDate = dt.toISOString().split('T')[0];
      formatted.endTime = dt.toTimeString().split(' ')[0].substring(0, 5);
    }
  }

  return formatted;
};

// Get dashboard statistics (Admin only)
router.get('/dashboard-stats', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const totalEventsResult = await getAsync('SELECT COUNT(*) as count FROM events');
    const totalParticipantsResult = await getAsync('SELECT COUNT(*) as total FROM participants');
    const totalVerifiersResult = await getAsync('SELECT COUNT(*) as count FROM users WHERE role_id = 2');

    res.json({
      totalEvents: parseInt(totalEventsResult?.count || 0),
      totalParticipants: parseInt(totalParticipantsResult?.total || 0),
      totalRegistrations: parseInt(totalParticipantsResult?.total || 0),
      totalVerifiers: parseInt(totalVerifiersResult?.count || 0)
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
});

// Get all events
router.get('/', async (req, res) => {
  try {
    const rows = await allAsync('SELECT * FROM events ORDER BY start_datetime DESC');
    const events = await Promise.all(rows.map(formatEvent));
    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get single event
router.get('/:id', async (req, res) => {
  try {
    const row = await getAsync('SELECT * FROM events WHERE id = $1', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Event not found' });
    const event = await formatEvent(row);
    res.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Create event (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    const { 
      title, date, startTime, endDate, endTime, address, description, 
      imageUrl, eventFor, customFields, landingPageConfig, 
      ticketConfig, successPageConfig 
    } = req.body;

    if (!title || !date || !address) {
      return res.status(400).json({ error: 'Title, date, and address are required' });
    }

    const eventId = uuidv4();
    const start_datetime = `${date}T${startTime || '00:00'}:00`;
    const end_datetime = `${endDate || date}T${endTime || '23:59'}:00`;

    await client.query('BEGIN');

    // 1. Image
    let imageId = null;
    if (imageUrl) {
       imageId = uuidv4();
       await client.query('INSERT INTO images (id, url) VALUES ($1, $2)', [imageId, imageUrl]);
    }

    // 2. Event
    await client.query(
      `INSERT INTO events (id, name, start_datetime, end_datetime, address, description, image_id, created_by, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [eventId, title, start_datetime, end_datetime, address, description, imageId, req.user.id]
    );

    // 3. Target Audience
    const targetMap = { 'all': 4, 'member': 2, 'non-member': 3, 'admin': 1 };
    const targetId = targetMap[(eventFor || 'all').toLowerCase()] || 4;
    await client.query('INSERT INTO event_target_map (event_id, target_id) VALUES ($1, $2)', [eventId, targetId]);

    // 4. Custom Fields
    if (Array.isArray(customFields)) {
      const typeMap = { 'text': 1, 'email': 2, 'tel': 3, 'select': 4, 'textarea': 5, 'checkbox': 6, 'number': 7 };
      for (let field of customFields) {
        await client.query(
          `INSERT INTO custom_fields (id, event_id, field_name, field_type_id, is_enabled, is_required)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [uuidv4(), eventId, field.label, typeMap[field.type] || 1, !!field.enabled, !!field.required]
        );
      }
    }

    // 5. Configs
    if (landingPageConfig) {
      await client.query(
        `INSERT INTO landing_page_configurations (id, event_id, hero_title, hero_subtitle, show_image, show_countdown, show_venue, show_schedule, theme_color, about_event, show_member_block, sponsors, notice_block, custom_sections)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          uuidv4(), eventId, landingPageConfig.heroTitle || '', landingPageConfig.heroSubtitle || '',
          !!landingPageConfig.showImage, !!landingPageConfig.showCountdown, !!landingPageConfig.showVenue, !!landingPageConfig.showSchedule,
          landingPageConfig.themeColor || 'blue', landingPageConfig.aboutEvent || '', !!landingPageConfig.showMemberBlock,
          JSON.stringify(landingPageConfig.sponsors || []), JSON.stringify(landingPageConfig.noticeBlock || {}), JSON.stringify(landingPageConfig.customSections || [])
        ]
      );
    }

    if (ticketConfig) {
      await client.query(
        `INSERT INTO ticket_configurations (id, event_id, is_enabled, prefix, template_name, show_qr, show_logo, custom_message)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          uuidv4(), eventId, !!ticketConfig.enabled, ticketConfig.prefix || 'TSSIA', ticketConfig.template || 'standard',
          !!ticketConfig.showQR, !!ticketConfig.showLogo, ticketConfig.customMessage || ''
        ]
      );
    }

    if (successPageConfig) {
      await client.query(
        `INSERT INTO success_pages (id, event_id, description)
         VALUES ($1, $2, $3)`,
        [
          uuidv4(), eventId, JSON.stringify({
            eventBrief: successPageConfig.eventBrief || '',
            adminQuote: successPageConfig.adminQuote || '',
            customNotes: successPageConfig.customNotes || []
          })
        ]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ id: eventId, title, success: true });
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  } finally {
    client.release();
  }
});

// Update event
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    const { 
      title, date, startTime, endDate, endTime, address, description, 
      imageUrl, eventFor, customFields, landingPageConfig, 
      ticketConfig, successPageConfig 
    } = req.body;
    const eventId = req.params.id;

    const start_datetime = `${date}T${startTime || '00:00'}:00`;
    const end_datetime = `${endDate || date}T${endTime || '23:59'}:00`;

    await client.query('BEGIN');

    // 1. Image
    let imageId = null;
    const currentEvent = await getAsync('SELECT image_id FROM events WHERE id = $1', [eventId]);
    if (imageUrl) {
      if (currentEvent.imageId) {
        imageId = currentEvent.imageId;
        await client.query('UPDATE images SET url = $1 WHERE id = $2', [imageUrl, imageId]);
      } else {
        imageId = uuidv4();
        await client.query('INSERT INTO images (id, url) VALUES ($1, $2)', [imageId, imageUrl]);
      }
    }

    // 2. Event
    await client.query(
      `UPDATE events SET name = $1, start_datetime = $2, end_datetime = $3, address = $4, description = $5, image_id = $6, updated_at = CURRENT_TIMESTAMP
       WHERE id = $7`,
      [title, start_datetime, end_datetime, address, description, imageId, eventId]
    );

    // 3. Target Audience
    await client.query('DELETE FROM event_target_map WHERE event_id = $1', [eventId]);
    const targetMap = { 'all': 4, 'member': 2, 'non-member': 3, 'admin': 1 };
    const targetId = targetMap[(eventFor || 'all').toLowerCase()] || 4;
    await client.query('INSERT INTO event_target_map (event_id, target_id) VALUES ($1, $2)', [eventId, targetId]);

    // 4. Custom Fields
    if (customFields) {
      await client.query('DELETE FROM custom_fields WHERE event_id = $1', [eventId]);
      const typeMap = { 'text': 1, 'email': 2, 'tel': 3, 'select': 4, 'textarea': 5, 'checkbox': 6, 'number': 7 };
      for (let field of customFields) {
        await client.query(
          `INSERT INTO custom_fields (id, event_id, field_name, field_type_id, is_enabled, is_required)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [uuidv4(), eventId, field.label, typeMap[field.type] || 1, !!field.enabled, !!field.required]
        );
      }
    }

    // 5. Configs
    if (landingPageConfig) {
      await client.query('DELETE FROM landing_page_configurations WHERE event_id = $1', [eventId]);
      await client.query(
        `INSERT INTO landing_page_configurations (id, event_id, hero_title, hero_subtitle, show_image, show_countdown, show_venue, show_schedule, theme_color, about_event, show_member_block, sponsors, notice_block, custom_sections)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          uuidv4(), eventId, landingPageConfig.heroTitle || '', landingPageConfig.heroSubtitle || '',
          !!landingPageConfig.showImage, !!landingPageConfig.showCountdown, !!landingPageConfig.showVenue, !!landingPageConfig.showSchedule,
          landingPageConfig.themeColor || 'blue', landingPageConfig.aboutEvent || '', !!landingPageConfig.showMemberBlock,
          JSON.stringify(landingPageConfig.sponsors || []), JSON.stringify(landingPageConfig.noticeBlock || {}), JSON.stringify(landingPageConfig.customSections || [])
        ]
      );
    }

    if (ticketConfig) {
      await client.query('DELETE FROM ticket_configurations WHERE event_id = $1', [eventId]);
      await client.query(
        `INSERT INTO ticket_configurations (id, event_id, is_enabled, prefix, template_name, show_qr, show_logo, custom_message)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          uuidv4(), eventId, !!ticketConfig.enabled, ticketConfig.prefix || 'TSSIA', ticketConfig.template || 'standard',
          !!ticketConfig.showQR, !!ticketConfig.showLogo, ticketConfig.customMessage || ''
        ]
      );
    }

    if (successPageConfig) {
      await client.query('DELETE FROM success_pages WHERE event_id = $1', [eventId]);
      await client.query(
        `INSERT INTO success_pages (id, event_id, description)
         VALUES ($1, $2, $3)`,
        [
          uuidv4(), eventId, JSON.stringify({
            eventBrief: successPageConfig.eventBrief || '',
            adminQuote: successPageConfig.adminQuote || '',
            customNotes: successPageConfig.customNotes || []
          })
        ]
      );
    }

    await client.query('COMMIT');
    res.json({ success: true });
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  } finally {
    client.release();
  }
});

// Delete event
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM events WHERE id = $1', [req.params.id]);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Get event participants
router.get('/:id/participants', authMiddleware, async (req, res) => {
  try {
    const participants = await allAsync(
      `SELECT p.*, rs.name as approvalStatus, as_ref.name as status
       FROM participants p
       JOIN registration_status rs ON p.registration_status_id = rs.id
       JOIN attendance_status as_ref ON p.attendance_status_id = as_ref.id
       WHERE p.event_id = $1 ORDER BY p.registered_at DESC`,
      [req.params.id]
    );
    res.json(participants);
  } catch (error) {
    console.error('Error fetching participants:', error);
    res.status(500).json({ error: 'Failed to fetch participants' });
  }
});

export default router;
