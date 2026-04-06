import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db, { runAsync, getAsync, allAsync, pool } from '../database/db.js';
import { authMiddleware, verifierMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/logs', authMiddleware, async (req, res) => {
  try {
    const { eventId } = req.query;
    let sql = `
      SELECT s.*, p.name as "participantName", p.email as "participantEmail", u.name as "verifierName", p.verified_by as "verifierId"
      FROM scan_logs s
      LEFT JOIN participants p ON s.participant_id = p.id
      LEFT JOIN users u ON p.verified_by = u.id
    `;
    const params = [];
    if (eventId) {
       sql += ' WHERE s.event_id = $1';
       params.push(eventId);
    }
    sql += ' ORDER BY s.scanned_at DESC';
    const logs = await allAsync(sql, params);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch scan logs' });
  }
});

// Scan QR code and verify participant
router.post('/scan', authMiddleware, verifierMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    const { qrCode, eventId } = req.body;

    if (!qrCode || !eventId) {
      return res.status(400).json({ error: 'QR code and event ID are required' });
    }

    await client.query('BEGIN');

    // Find participant by QR code
    const participantRes = await client.query(
      'SELECT * FROM participants WHERE qr_pass_code = $1',
      [qrCode]
    );
    const participant = participantRes.rows[0];

    if (!participant) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        status: 'invalid',
        message: 'Invalid QR code'
      });
    }

    // Check if participant is for this event
    if (participant.event_id !== eventId) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        status: 'wrong_event',
        message: 'Participant registered for a different event'
      });
    }

    // Check if already verified
    if (participant.attendance_status_id === 2) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        status: 'already_verified',
        message: 'Participant already verified'
      });
    }

    // Check if approved
    if (participant.registration_status_id !== 2) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        status: 'not_approved',
        message: 'Participant not approved for verification'
      });
    }

    // Mark as verified (attendance_status_id = 2)
    await client.query(
      'UPDATE participants SET attendance_status_id = $1, verified_at = CURRENT_TIMESTAMP, verified_by = $2 WHERE id = $3',
      [2, req.user.id, participant.id]
    );

    // Log the scan
    const scanId = uuidv4();
    await client.query(
      `INSERT INTO scan_logs (id, event_id, participant_id, scanned_at)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP)`,
      [scanId, eventId, participant.id]
    );

    await client.query('COMMIT');

    const updatedParticipantRes = await client.query(
      'SELECT * FROM participants WHERE id = $1',
      [participant.id]
    );
    const updatedParticipant = updatedParticipantRes.rows[0];

    // Fetch custom data
    const customResult = await client.query('SELECT field_id, value FROM participant_custom_values WHERE participant_id = $1', [participant.id]);
    const customData = {};
    customResult.rows.forEach(r => customData[r.field_id] = r.value);

    res.json({
      status: 'success',
      message: 'Participant verified successfully',
      participant: {
        ...transformRow(updatedParticipant),
        customData
      }
    });
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Error scanning QR code:', error);
    res.status(500).json({ error: 'Scan failed' });
  } finally {
    client.release();
  }
});

router.get('/logs/verifier', authMiddleware, verifierMiddleware, async (req, res) => {
  try {
    const logs = await allAsync(
      `SELECT s.*, p.name as participantName, p.email as participantEmail
       FROM scan_logs s
       LEFT JOIN participants p ON s.participant_id = p.id
       WHERE p.verified_by = $1 ORDER BY s.scanned_at DESC`,
      [req.user.id]
    );

    res.json(logs);
  } catch (error) {
    console.error('Error fetching scan logs:', error);
    res.status(500).json({ error: 'Failed to fetch scan logs' });
  }
});

router.get('/logs/event/:eventId', authMiddleware, async (req, res) => {
  try {
    const logs = await allAsync(
      `SELECT s.*, p.name as "participantName", p.email as "participantEmail", u.name as "verifierName", p.verified_by as "verifierId"
       FROM scan_logs s
       LEFT JOIN participants p ON s.participant_id = p.id
       LEFT JOIN users u ON p.verified_by = u.id
       WHERE s.event_id = $1 ORDER BY s.scanned_at DESC`,
      [req.params.eventId]
    );
    res.json(logs);
  } catch (error) {
    console.error('Error fetching event scan logs:', error);
    res.status(500).json({ error: 'Failed to fetch scan logs' });
  }
});

// Get scan stats for event
router.get('/stats/event/:eventId', authMiddleware, async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const totalResult = await getAsync('SELECT COUNT(*) as count FROM participants WHERE event_id = $1', [eventId]);
    const approvedResult = await getAsync('SELECT COUNT(*) as count FROM participants WHERE event_id = $1 AND registration_status_id = 2', [eventId]);
    const verifiedResult = await getAsync('SELECT COUNT(*) as count FROM participants WHERE event_id = $1 AND attendance_status_id = 2', [eventId]);
    const totalScansResult = await getAsync('SELECT COUNT(*) as count FROM scan_logs WHERE event_id = $1', [eventId]);

    res.json({
      totalParticipants: parseInt(totalResult?.count || 0),
      approvedParticipants: parseInt(approvedResult?.count || 0),
      verifiedParticipants: parseInt(verifiedResult?.count || 0),
      totalScans: parseInt(totalScansResult?.count || 0),
      pendingApproval: parseInt(totalResult?.count || 0) - parseInt(approvedResult?.count || 0)
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Get verifier stats
router.get('/stats/verifier', authMiddleware, verifierMiddleware, async (req, res) => {
  try {
    const verifierId = req.user.id;
    const eventId = req.user.assignedEventId;

    // Total scans by this verifier
    const myScansResult = await getAsync(
      'SELECT COUNT(*) as count FROM participants WHERE verified_by = $1',
      [verifierId]
    );

    // Event total scans
    const eventScansResult = await getAsync(
      'SELECT COUNT(*) as count FROM scan_logs WHERE event_id = $1',
      [eventId]
    );

    // Get top scanners
    const topScanners = await allAsync(
      `SELECT u.email as verifierEmail, u.name as verifierName, COUNT(*) as scans
       FROM scan_logs s
       JOIN participants p ON s.participant_id = p.id
       JOIN users u ON p.verified_by = u.id
       WHERE s.event_id = $1
       GROUP BY u.id, u.email, u.name
       ORDER BY scans DESC
       LIMIT 10`,
      [eventId]
    );

    res.json({
      myScans: parseInt(myScansResult?.count || 0),
      eventTotalScans: parseInt(eventScansResult?.count || 0),
      topScanners
    });
  } catch (error) {
    console.error('Error fetching verifier stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Get recent scans
router.get('/recent', authMiddleware, verifierMiddleware, async (req, res) => {
  try {
    const limit = req.query.limit || 10;
    const logs = await allAsync(
      `SELECT s.*, p.name as "participantName", u.name as "verifierName", p.verified_by as "verifierId"
       FROM scan_logs s
       LEFT JOIN participants p ON s.participant_id = p.id
       LEFT JOIN users u ON p.verified_by = u.id
       ORDER BY s.scanned_at DESC LIMIT $1`,
      [parseInt(limit)]
    );
    res.json(logs);
  } catch (error) {
    console.error('Error fetching recent scans:', error);
    res.status(500).json({ error: 'Failed to fetch recent scans' });
  }
});

export default router;
