import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import QRCode from 'qrcode';
import db, { runAsync, getAsync, allAsync, pool, transformRow } from '../database/db.js';
import { authMiddleware, adminMiddleware, verifierMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Register for event
router.post('/register', async (req, res) => {
  const client = await pool.connect();
  try {
    const { eventId, formData } = req.body;

    if (!eventId || !formData) {
      return res.status(400).json({ error: 'eventId and formData are required' });
    }

    await client.query('BEGIN');

    // 1. Fetch event and its custom fields for validation
    const eventResult = await client.query('SELECT * FROM events WHERE id = $1', [eventId]);
    const event = eventResult.rows[0];
    if (!event) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Event not found' });
    }

    const cfResults = await client.query(`
      SELECT cf.*, ft.name as type_name 
      FROM custom_fields cf
      JOIN field_types ft ON cf.field_type_id = ft.id
      WHERE cf.event_id = $1
    `, [eventId]);
    const customFields = cfResults.rows;
    
    // 2. Validate and Process Data
    const validationErrors = {};
    const processedCoreData = {};
    const customValues = [];

    // Map field_name patterns → core participant columns
    const nameToCoreColumn = (fieldName) => {
      const n = fieldName.toLowerCase().trim();
      if (n === 'name' || n.includes('full name') || n === 'participant name') return 'name';
      if (n === 'email' || n.includes('email')) return 'email';
      if (n === 'phone' || n.includes('mobile') || (n.includes('phone') && !n.includes('office'))) return 'phone';
      if (n === 'designation') return 'designation';
      
      // PRIORITY: match organization if it's NOT a GST or specific ID field
      if ((n.includes('organization') || n.includes('company') || n.includes('organisation')) && !n.includes('gst') && !n.includes('id') && !n.includes('number')) {
        return 'organisation';
      }
      
      if (n.includes('tssia') && (n.includes('membership') || n.includes('id'))) {
        return 'tssia_membership_id';
      }
      
      return null; // everything else goes to participant_custom_values (like GST)
    };

    for (const field of customFields) {
      const value = formData[field.id];
      const isPresent = value !== undefined && value !== null && value.toString().trim() !== '';

      if (field.is_required && !isPresent) {
        validationErrors[field.id] = `${field.field_name} is required`;
        continue;
      }

      if (isPresent) {
        if (field.type_name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          validationErrors[field.id] = 'Invalid email format';
        }

        const coreCol = nameToCoreColumn(field.field_name);
        if (coreCol) {
          processedCoreData[coreCol] = value;
        } else {
          customValues.push({ field_id: field.id, value: value.toString() });
        }
      }
    }

    // Fallback: also check top-level formData keys for name/email
    const name = processedCoreData.name || formData.name;
    const email = processedCoreData.email || formData.email;

    if (!name || !email) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Name and email are required' });
    }

    if (Object.keys(validationErrors).length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Validation failed', details: validationErrors });
    }

    // 3. Check if already registered
    const existing = await client.query(
      'SELECT * FROM participants WHERE email = $1 AND event_id = $2',
      [email, eventId]
    );

    if (existing.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Already registered for this event' });
    }

    const participantId = uuidv4();
    const qrCode = `QR-${participantId.substring(0, 12).toUpperCase()}`;
    const qrCodeImage = await QRCode.toDataURL(qrCode);

    // 4. Handle status mapping (1: pending/registered)
    let regStatusId = 1; // pending
    if (req.user && req.user.role === 'admin' && formData.approvalStatus === 'approved') {
      regStatusId = 2; // approved
    }
    const attStatusId = 1; // registered

    // 5. Insert Participant
    await client.query(
      `INSERT INTO participants (id, event_id, name, email, phone, designation, organisation, tssia_membership_id, registration_status_id, attendance_status_id, qr_pass_code, registered_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, CURRENT_TIMESTAMP)`,
      [
        participantId, eventId, name, email,
        processedCoreData.phone || null,
        processedCoreData.designation || null,
        processedCoreData.organisation || null,
        processedCoreData.tssia_membership_id || null,
        regStatusId, attStatusId, qrCode
      ]
    );

    // 6. Insert Custom values
    for (const cv of customValues) {
      await client.query(
        'INSERT INTO participant_custom_values (id, participant_id, field_id, value) VALUES ($1, $2, $3, $4)',
        [uuidv4(), participantId, cv.field_id, cv.value]
      );
    }

    await client.query('COMMIT');

    const participantData = await getAsync(`
      SELECT p.*, e.name as eventName, rs.name as approvalStatus, as_ref.name as status
      FROM participants p
      JOIN events e ON p.event_id = e.id
      JOIN registration_status rs ON p.registration_status_id = rs.id
      JOIN attendance_status as_ref ON p.attendance_status_id = as_ref.id
      WHERE p.id = $1`,
      [participantId]
    );

    // Fetch custom data to include in response
    const customResult = await client.query('SELECT field_id, value FROM participant_custom_values WHERE participant_id = $1', [participantId]);
    const customData = {};
    customResult.rows.forEach(r => customData[r.field_id] = r.value);

    res.status(201).json({
      ...participantData,
      qrCode,
      qrCodeImage,
      customData
    });
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Error registering participant:', error);
    res.status(500).json({ error: 'Registration failed' });
  } finally {
    client.release();
  }
});

// Get all participants
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { event_id, search, status, approvalStatus } = req.query;
    let sql = `
      SELECT p.*, e.name as eventName, rs.name as approvalStatus, as_ref.name as status
      FROM participants p 
      JOIN events e ON p.event_id = e.id 
      JOIN registration_status rs ON p.registration_status_id = rs.id
      JOIN attendance_status as_ref ON p.attendance_status_id = as_ref.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    // Filter by verifier's assigned events
    if (req.user.role === 'verifier') {
      const verifier = await getAsync('SELECT * FROM users WHERE id = $1', [req.user.id]);
      const rawIds = verifier.assignedEventIds || verifier.assignedeventids;
      const assignedIds = Array.isArray(rawIds) ? rawIds : (typeof rawIds === 'string' ? JSON.parse(rawIds || '[]') : []);
      const rawId = verifier.assignedEventId || verifier.assignedeventid;
      const allAssigned = rawId ? [rawId, ...assignedIds] : assignedIds;
      
      if (allAssigned.length > 0) {
        sql += ` AND p.event_id = ANY($${paramIndex++})`;
        params.push(allAssigned);
      } else {
        return res.json([]);
      }
    }

    if (event_id && event_id !== 'all') {
      sql += ` AND p.event_id = $${paramIndex++}`;
      params.push(event_id);
    }

    if (status && status !== 'all') {
      sql += ` AND as_ref.name = $${paramIndex++}`;
      params.push(status);
    }

    if (approvalStatus && approvalStatus !== 'all') {
      sql += ` AND rs.name = $${paramIndex++}`;
      params.push(approvalStatus);
    }

    if (search) {
      sql += ` AND (
        p.name ILIKE $${paramIndex} OR 
        p.email ILIKE $${paramIndex} OR 
        p.phone ILIKE $${paramIndex} OR 
        p.organisation ILIKE $${paramIndex} OR 
        p.designation ILIKE $${paramIndex} OR 
        p.tssia_membership_id ILIKE $${paramIndex}
      )`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    sql += ` ORDER BY p.registered_at DESC`;

    const result = await pool.query(sql, params);
    const rows = result.rows;

    const processed = [];
    for (let r of rows) {
       const customResult = await pool.query('SELECT field_id, value FROM participant_custom_values WHERE participant_id = $1', [r.id]);
       const customData = {};
       customResult.rows.forEach(cr => customData[cr.field_id] = cr.value);
       processed.push({ ...transformRow(r), customData });
    }

    res.json(processed);
  } catch (error) {
    console.error('Error fetching participants:', error);
    res.status(500).json({ error: 'Failed to fetch participants' });
  }
});

// register, get all, etc. already updated mostly, but polishing some leftover SQLite syntax
router.get('/by-email/:email', authMiddleware, async (req, res) => {
  try {
    const participant = await getAsync(
      'SELECT p.*, e.name as eventName FROM participants p JOIN events e ON p.event_id = e.id WHERE p.email = $1',
      [req.params.email]
    );
    if (!participant) return res.status(404).json({ error: 'Participant not found' });
    res.json(participant);
  } catch (error) {
    console.error('Error fetching participant:', error);
    res.status(500).json({ error: 'Failed to fetch participant' });
  }
});

router.get('/by-qr/:qrCode', async (req, res) => {
  try {
    const participant = await getAsync(
      'SELECT p.*, e.name as eventName FROM participants p JOIN events e ON p.event_id = e.id WHERE p.qr_pass_code = $1',
      [req.params.qrCode]
    );
    if (!participant) return res.status(404).json({ status: 'invalid', message: 'Invalid QR code' });
    res.json(participant);
  } catch (error) {
    console.error('Error fetching participant by QR:', error);
    res.status(400).json({ status: 'error', message: 'Invalid QR format' });
  }
});

router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status, approvalStatus } = req.body;
    
    // 1. Handle Attendance status (Verifiers or Admins)
    if (status) {
       const sRef = await getAsync('SELECT id FROM attendance_status WHERE name = $1', [status]);
       if (!sRef) return res.status(400).json({ error: `Invalid attendance status: ${status}` });
       
       await pool.query(`
         UPDATE participants 
         SET attendance_status_id = $1, 
             verified_at = CASE WHEN $1 = 2 THEN CURRENT_TIMESTAMP ELSE verified_at END,
             verified_by = CASE WHEN $1 = 2 THEN $3 ELSE verified_by END
         WHERE id = $2
       `, [sRef.id, req.params.id, req.user.id]);
    }
    
    // 2. Handle Approval status (Admins only)
    if (approvalStatus) {
       if (req.user.role !== 'admin') {
         return res.status(403).json({ error: 'Only admins can change approval status' });
       }
       const aRef = await getAsync('SELECT id FROM registration_status WHERE name = $1', [approvalStatus]);
       if (!aRef) return res.status(400).json({ error: `Invalid registration status: ${approvalStatus}` });
       
       await pool.query('UPDATE participants SET registration_status_id = $1 WHERE id = $2', [aRef.id, req.params.id]);
    }
    
    const updated = await getAsync(`
      SELECT p.*, e.name as eventName, rs.name as approvalStatus, as_ref.name as status
      FROM participants p 
      JOIN events e ON p.event_id = e.id 
      JOIN registration_status rs ON p.registration_status_id = rs.id
      JOIN attendance_status as_ref ON p.attendance_status_id = as_ref.id
      WHERE p.id = $1`, [req.params.id]);
    res.json(transformRow(updated));
  } catch (error) {
    console.error('Error updating participant:', error);
    res.status(500).json({ error: 'Failed to update participant' });
  }
});

router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM participant_custom_values WHERE participant_id = $1', [req.params.id]);
    const result = await pool.query('DELETE FROM participants WHERE id = $1', [req.params.id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Participant not found' });
    res.json({ message: 'Participant deleted successfully' });
  } catch (error) {
    console.error('Error deleting participant:', error);
    res.status(500).json({ error: 'Failed to delete participant' });
  }
});

router.get('/:id/qr-image', async (req, res) => {
  try {
    const participant = await getAsync('SELECT qr_pass_code FROM participants WHERE id = $1', [req.params.id]);
    if (!participant) return res.status(404).json({ error: 'Participant not found' });
    const qrCodeImage = await QRCode.toDataURL(participant.qrCode);
    res.json({ qrCode: participant.qrCode, qrCodeImage });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate QR image' });
  }
});

// Bulk approve participants
router.post('/bulk/approve', authMiddleware, adminMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    const { participantIds } = req.body;

    if (!Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({ error: 'Participant IDs must be a non-empty array' });
    }

    await client.query('BEGIN');
    const statusResult = await client.query('SELECT id FROM registration_status WHERE name = $1', ['approved']);
    const statusId = statusResult.rows[0]?.id || 2;
    await client.query(
      'UPDATE participants SET registration_status_id = $1 WHERE id = ANY($2)',
      [statusId, participantIds]
    );
    await client.query('COMMIT');

    res.json({ message: `${participantIds.length} participants approved` });
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Error approving participants:', error);
    res.status(500).json({ error: 'Failed to approve participants' });
  } finally {
    client.release();
  }
});

// Bulk deny participants
router.post('/bulk/deny', authMiddleware, adminMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    const { participantIds } = req.body;

    if (!Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({ error: 'Participant IDs must be a non-empty array' });
    }

    await client.query('BEGIN');
    const statusResult = await client.query('SELECT id FROM registration_status WHERE name = $1', ['denied']);
    const statusId = statusResult.rows[0]?.id || 3;
    await client.query(
      'UPDATE participants SET registration_status_id = $1 WHERE id = ANY($2)',
      [statusId, participantIds]
    );
    await client.query('COMMIT');

    res.json({ message: `${participantIds.length} participants denied` });
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Error denying participants:', error);
    res.status(500).json({ error: 'Failed to deny participants' });
  } finally {
    client.release();
  }
});

export default router;
