import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import QRCode from 'qrcode';
import db from '../database/db.js';
import { authMiddleware, adminMiddleware, verifierMiddleware } from '../middleware/auth.js';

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

// Register for event
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, eventId, eventName, designation, organization, gstNumber, tssiaMembershipNumber, customData } = req.body;

    if (!name || !email || !eventId) {
      return res.status(400).json({ error: 'Name, email, and eventId are required' });
    }

    // Check if already registered
    const existing = await getAsync(
      'SELECT * FROM participants WHERE email = ? AND eventId = ?',
      [email, eventId]
    );

    if (existing) {
      return res.status(400).json({ error: 'Already registered for this event' });
    }

    const participantId = uuidv4();
    const qrCode = `QR-${participantId.substring(0, 12).toUpperCase()}`;

    // Generate QR code image
    const qrCodeImage = await QRCode.toDataURL(qrCode);

    await runAsync(
      `INSERT INTO participants (id, name, email, phone, eventId, eventName, status, approvalStatus, qrCode, designation, organization, gstNumber, tssiaMembershipNumber, customData)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        participantId,
        name,
        email,
        phone || null,
        eventId,
        eventName,
        'registered',
        'pending',
        qrCode,
        designation || null,
        organization || null,
        gstNumber || null,
        tssiaMembershipNumber || null,
        customData ? JSON.stringify(customData) : null
      ]
    );

    const participant = await getAsync('SELECT * FROM participants WHERE id = ?', [participantId]);

    res.status(201).json({
      ...participant,
      qrCodeImage,
      customData: participant.customData ? JSON.parse(participant.customData) : null
    });
  } catch (error) {
    console.error('Error registering participant:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Get all participants
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const participants = await allAsync('SELECT * FROM participants ORDER BY registeredAt DESC');

    const processedParticipants = participants.map(p => ({
      ...p,
      customData: p.customData ? JSON.parse(p.customData) : null
    }));

    res.json(processedParticipants);
  } catch (error) {
    console.error('Error fetching participants:', error);
    res.status(500).json({ error: 'Failed to fetch participants' });
  }
});

// Get participant by email
router.get('/by-email/:email', authMiddleware, async (req, res) => {
  try {
    const participant = await getAsync(
      'SELECT * FROM participants WHERE email = ?',
      [req.params.email]
    );

    if (!participant) {
      return res.status(404).json({ error: 'Participant not found' });
    }

    res.json({
      ...participant,
      customData: participant.customData ? JSON.parse(participant.customData) : null
    });
  } catch (error) {
    console.error('Error fetching participant:', error);
    res.status(500).json({ error: 'Failed to fetch participant' });
  }
});

// Get participant by QR code
router.get('/by-qr/:qrCode', async (req, res) => {
  try {
    const participant = await getAsync(
      'SELECT * FROM participants WHERE qrCode = ?',
      [req.params.qrCode]
    );

    if (!participant) {
      return res.status(404).json({ error: 'Invalid QR code' });
    }

    res.json({
      ...participant,
      customData: participant.customData ? JSON.parse(participant.customData) : null
    });
  } catch (error) {
    console.error('Error fetching participant by QR:', error);
    res.status(500).json({ error: 'Failed to fetch participant' });
  }
});

// Update participant status
router.patch('/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status, approvalStatus } = req.body;

    if (status) {
      await runAsync(
        'UPDATE participants SET status = ? WHERE id = ?',
        [status, req.params.id]
      );
    }

    if (approvalStatus) {
      await runAsync(
        'UPDATE participants SET approvalStatus = ? WHERE id = ?',
        [approvalStatus, req.params.id]
      );
    }

    const participant = await getAsync('SELECT * FROM participants WHERE id = ?', [req.params.id]);

    res.json({
      ...participant,
      customData: participant.customData ? JSON.parse(participant.customData) : null
    });
  } catch (error) {
    console.error('Error updating participant:', error);
    res.status(500).json({ error: 'Failed to update participant' });
  }
});

// Verify participant (mark as verified)
router.post('/:id/verify', authMiddleware, verifierMiddleware, async (req, res) => {
  try {
    const participant = await getAsync('SELECT * FROM participants WHERE id = ?', [req.params.id]);

    if (!participant) {
      return res.status(404).json({ error: 'Participant not found' });
    }

    if (participant.status === 'verified') {
      return res.status(400).json({ error: 'Already verified' });
    }

    if (participant.approvalStatus !== 'approved') {
      return res.status(400).json({ error: 'Participant not approved for verification' });
    }

    await runAsync(
      'UPDATE participants SET status = ?, verifiedAt = CURRENT_TIMESTAMP WHERE id = ?',
      ['verified', req.params.id]
    );

    const updated = await getAsync('SELECT * FROM participants WHERE id = ?', [req.params.id]);

    res.json({
      ...updated,
      customData: updated.customData ? JSON.parse(updated.customData) : null
    });
  } catch (error) {
    console.error('Error verifying participant:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

// Get participant QR code image
router.get('/:id/qr-image', async (req, res) => {
  try {
    const participant = await getAsync('SELECT * FROM participants WHERE id = ?', [req.params.id]);

    if (!participant) {
      return res.status(404).json({ error: 'Participant not found' });
    }

    const qrCodeImage = await QRCode.toDataURL(participant.qrCode);
    res.json({ qrCode: participant.qrCode, qrCodeImage });
  } catch (error) {
    console.error('Error generating QR image:', error);
    res.status(500).json({ error: 'Failed to generate QR image' });
  }
});

// Bulk approve participants
router.post('/bulk/approve', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { participantIds } = req.body;

    if (!Array.isArray(participantIds)) {
      return res.status(400).json({ error: 'Participant IDs must be an array' });
    }

    for (let id of participantIds) {
      await runAsync(
        'UPDATE participants SET approvalStatus = ? WHERE id = ?',
        ['approved', id]
      );
    }

    res.json({ message: `${participantIds.length} participants approved` });
  } catch (error) {
    console.error('Error approving participants:', error);
    res.status(500).json({ error: 'Failed to approve participants' });
  }
});

// Bulk deny participants
router.post('/bulk/deny', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { participantIds } = req.body;

    if (!Array.isArray(participantIds)) {
      return res.status(400).json({ error: 'Participant IDs must be an array' });
    }

    for (let id of participantIds) {
      await runAsync(
        'UPDATE participants SET approvalStatus = ? WHERE id = ?',
        ['denied', id]
      );
    }

    res.json({ message: `${participantIds.length} participants denied` });
  } catch (error) {
    console.error('Error denying participants:', error);
    res.status(500).json({ error: 'Failed to deny participants' });
  }
});

export default router;
