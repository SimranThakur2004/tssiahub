import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load environment variables
dotenv.config({ path: `${__dirname}/../.env` });

// Import routes
import authRoutes from './routes/auth.js';
import eventsRoutes from './routes/events.js';
import participantsRoutes from './routes/participants.js';
import verifierRoutes from './routes/verifiers.js';
import verificationRoutes from './routes/verification.js';
import templatesRoutes from './routes/templates.js';

// Initialize express app
const app = express();
const PORT = process.env.PORT || 5000;

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running!', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/participants', participantsRoutes);
app.use('/api/verifiers', verifierRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api/templates', templatesRoutes);



// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    timestamp: new Date().toISOString()
  });
});

const server = app.listen(PORT, () => {
  console.log(`
    ╔════════════════════════════════════════════════════════════╗
    ║         Event Management Backend Server Started            ║
    ╠════════════════════════════════════════════════════════════╣
    ║ 🚀 Server running on:    http://localhost:${PORT}              ║
    ║ 📡 Environment:          ${process.env.NODE_ENV || 'development'}           ║
    ║ 🔌 CORS enabled for:     ${process.env.CORS_ORIGIN}     ║
    ╚════════════════════════════════════════════════════════════╝
    
    Available endpoints:
    - GET  /api/health              - Server health check
    - POST /api/auth/admin-login    - Admin login
    - POST /api/auth/verifier-login - Verifier login
    - GET  /api/events              - List all events
    - GET  /api/events/:id          - Get event details
    - POST /api/participants        - Register participant
    - GET  /api/verification/scan   - Verify QR code
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;
