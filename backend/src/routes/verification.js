import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../database/db.js';
import { authMiddleware, verifierMiddleware } from '../middleware/auth.js';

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

// Get all scan logs (with role-based filtering)
router.get('/logs', authMiddleware, async (req, res) => {
  try {
    const { eventId } = req.query;
    let logs;

    if (req.user.role === 'admin') {
      if (eventId) {
        logs = await allAsync('SELECT * FROM scanLogs WHERE eventId = ? ORDER BY timestamp DESC', [eventId]);
      } else {
        logs = await allAsync('SELECT * FROM scanLogs ORDER BY timestamp DESC');
      }
    } else if (req.user.role === 'verifier') {
      // Verifiers can only see logs either for their specific scans or their assigned event
      if (eventId) {
        // Check if assigned to this event
        const verifier = await getAsync('SELECT * FROM verifierAccounts WHERE id = ?', [req.user.id]);
        if (verifier && (verifier.assignedEventId === eventId || (verifier.assignedEventIds && JSON.parse(verifier.assignedEventIds).includes(eventId)))) {
          logs = await allAsync('SELECT * FROM scanLogs WHERE eventId = ? ORDER BY timestamp DESC', [eventId]);
        } else {
          return res.status(403).json({ error: 'Access denied to this event logs' });
        }
      } else {
        logs = await allAsync('SELECT * FROM scanLogs WHERE verifierId = ? ORDER BY timestamp DESC', [req.user.id]);
      }
    } else {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(logs);
  } catch (error) {
    console.error('Error fetching scan logs:', error);
    res.status(500).json({ error: 'Failed to fetch scan logs' });
  }
});

// Scan QR code and verify participant
router.post('/scan', authMiddleware, verifierMiddleware, async (req, res) => {
  try {
    const { qrCode, eventId } = req.body;

    if (!qrCode || !eventId) {
      return res.status(400).json({ error: 'QR code and event ID are required' });
    }

    // Find participant by QR code
    const participant = await getAsync(
      'SELECT * FROM participants WHERE qrCode = ?',
      [qrCode]
    );

    if (!participant) {
      return res.status(404).json({
        status: 'invalid',
        message: 'Invalid QR code'
      });
    }

    // Check if participant is for this event
    if (participant.eventId !== eventId) {
      return res.status(400).json({
        status: 'wrong_event',
        message: 'Participant registered for a different event'
      });
    }

    // Check if already verified
    if (participant.status === 'verified') {
      return res.status(400).json({
        status: 'already_verified',
        message: 'Participant already verified'
      });
    }

    // Check if approved
    if (participant.approvalStatus !== 'approved') {
      return res.status(400).json({
        status: 'not_approved',
        message: 'Participant not approved for verification'
      });
    }

    // Mark as verified
    await runAsync(
      'UPDATE participants SET status = ?, verifiedAt = CURRENT_TIMESTAMP WHERE id = ?',
      ['verified', participant.id]
    );

    // Log the scan
    const scanId = uuidv4();
    await runAsync(
      `INSERT INTO scanLogs (id, eventId, verifierId, verifierEmail, participantId, participantName, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [scanId, eventId, req.user.id, req.user.email, participant.id, participant.name]
    );

    const updatedParticipant = await getAsync(
      'SELECT * FROM participants WHERE id = ?',
      [participant.id]
    );

    res.json({
      status: 'success',
      message: 'Participant verified successfully',
      participant: {
        ...updatedParticipant,
        customData: updatedParticipant.customData ? JSON.parse(updatedParticipant.customData) : null
      }
    });
  } catch (error) {
    console.error('Error scanning QR code:', error);
    res.status(500).json({ error: 'Scan failed' });
  }
});

// Get scan logs for verifier
router.get('/logs/verifier', authMiddleware, verifierMiddleware, async (req, res) => {
  try {
    const logs = await allAsync(
      'SELECT * FROM scanLogs WHERE verifierId = ? ORDER BY timestamp DESC',
      [req.user.id]
    );

    res.json(logs);
  } catch (error) {
    console.error('Error fetching scan logs:', error);
    res.status(500).json({ error: 'Failed to fetch scan logs' });
  }
});

// Get scan logs for event
router.get('/logs/event/:eventId', authMiddleware, async (req, res) => {
  try {
    const logs = await allAsync(
      'SELECT * FROM scanLogs WHERE eventId = ? ORDER BY timestamp DESC',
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

    // Total participants
    const totalResult = await getAsync(
      'SELECT COUNT(*) as count FROM participants WHERE eventId = ?',
      [eventId]
    );

    // Approved
    const approvedResult = await getAsync(
      'SELECT COUNT(*) as count FROM participants WHERE eventId = ? AND approvalStatus = ?',
      [eventId, 'approved']
    );

    // Verified
    const verifiedResult = await getAsync(
      'SELECT COUNT(*) as count FROM participants WHERE eventId = ? AND status = ?',
      [eventId, 'verified']
    );

    // Total scans
    const totalScansResult = await getAsync(
      'SELECT COUNT(*) as count FROM scanLogs WHERE eventId = ?',
      [eventId]
    );

    res.json({
      totalParticipants: totalResult?.count || 0,
      approvedParticipants: approvedResult?.count || 0,
      verifiedParticipants: verifiedResult?.count || 0,
      totalScans: totalScansResult?.count || 0,
      pendingApproval: (totalResult?.count || 0) - (approvedResult?.count || 0)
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
      'SELECT COUNT(*) as count FROM scanLogs WHERE verifierId = ?',
      [verifierId]
    );

    // Event total scans
    const eventScansResult = await getAsync(
      'SELECT COUNT(*) as count FROM scanLogs WHERE eventId = ?',
      [eventId]
    );

    // Get top scanners
    const topScanners = await allAsync(
      `SELECT verifierEmail, COUNT(*) as scans
       FROM scanLogs
       WHERE eventId = ?
       GROUP BY verifierId
       ORDER BY scans DESC
       LIMIT 10`,
      [eventId]
    );

    res.json({
      myScans: myScansResult?.count || 0,
      eventTotalScans: eventScansResult?.count || 0,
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
      'SELECT * FROM scanLogs ORDER BY timestamp DESC LIMIT ?',
      [parseInt(limit)]
    );

    res.json(logs);
  } catch (error) {
    console.error('Error fetching recent scans:', error);
    res.status(500).json({ error: 'Failed to fetch recent scans' });
  }
});

export default router;
