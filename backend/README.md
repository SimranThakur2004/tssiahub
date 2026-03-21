# Event Management Backend

A comprehensive Express.js backend for an event management system with admin dashboards, event registration, QR code verification, and participant tracking.

## Features

✅ **Authentication**
- Admin login with JWT tokens
- Verifier account login
- Token-based API security
- Role-based access control

✅ **Event Management**
- Create and manage events
- Custom registration fields per event
- Event details and configurations
- Landing page, ticket, and success page customization

✅ **Registration & Participants**
- Event registration with custom fields
- QR code generation for participants
- Approval workflow (pending/approved/denied)
- Participant data management

✅ **Verification System**
- QR code scanning and verification
- Attendance tracking with scan logs
- Real-time verification status
- Scan statistics and analytics

✅ **Database**
- SQLite database with schema
- Sample data for testing
- Comprehensive data relationships

## Prerequisites

- Node.js 14+ and npm
- SQLite3 (comes with sqlite3 npm package)

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Setup the database (creates tables and inserts sample data):
```bash
npm run setup
```

## Configuration

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update the `.env` file with your configuration:
```env
PORT=5000
JWT_SECRET=change_this_to_a_strong_secret_key
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

## Running the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/admin-login` - Admin login
- `POST /api/auth/verifier-login` - Verifier login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/verify` - Verify token

### Events
- `GET /api/events` - List all events
- `GET /api/events/:id` - Get event details
- `POST /api/events` - Create event (Admin only)
- `PUT /api/events/:id` - Update event (Admin only)
- `DELETE /api/events/:id` - Delete event (Admin only)
- `GET /api/events/:id/participants` - Get event participants
- `GET /api/events/:id/custom-fields` - Get custom fields
- `POST /api/events/:id/custom-fields` - Update custom fields (Admin only)

### Participants
- `POST /api/participants/register` - Register for event
- `GET /api/participants` - List all participants (Admin only)
- `GET /api/participants/by-email/:email` - Get participant by email
- `GET /api/participants/by-qr/:qrCode` - Get participant by QR code
- `PATCH /api/participants/:id/status` - Update participant status (Admin only)
- `POST /api/participants/:id/verify` - Mark participant as verified (Verifier only)
- `GET /api/participants/:id/qr-image` - Get participant QR code image
- `POST /api/participants/bulk/approve` - Bulk approve participants (Admin only)
- `POST /api/participants/bulk/deny` - Bulk deny participants (Admin only)

### Verification
- `POST /api/verification/scan` - Scan QR code (Verifier only)
- `GET /api/verification/logs/verifier` - Get verifier's scan logs
- `GET /api/verification/logs/event/:eventId` - Get event scan logs
- `GET /api/verification/stats/event/:eventId` - Get event statistics
- `GET /api/verification/stats/verifier` - Get verifier statistics
- `GET /api/verification/recent` - Get recent scans

## Sample Credentials

After running `npm run setup`, you can use these test credentials:

**Admin Account:**
- Email: `admin@example.com`
- Password: `password123`

**Verifier Account:**
- Email: `verifier@example.com`
- Password: `password123`

## Database Schema

The backend uses SQLite with the following tables:

- `users` - Admin and participant users
- `events` - Event information
- `participants` - Event participants
- `customFields` - Per-event registration form fields
- `verifierAccounts` - Verifier login accounts
- `scanLogs` - QR code scan records
- `landingPageConfig` - Event landing page configuration
- `ticketConfig` - Event ticket configuration
- `successPageConfig` - Registration success page configuration

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 5000 | Server port |
| `JWT_SECRET` | N/A | Secret key for JWT tokens (required) |
| `NODE_ENV` | development | Environment (development/production) |
| `DATABASE_PATH` | ./data/events.db | SQLite database file path |
| `CORS_ORIGIN` | http://localhost:5173 | Allowed CORS origin |

## Frontend Integration

The backend is designed to work with the React + Vite frontend in the parent project.

To run both frontend and backend:

1. In one terminal, run the backend:
```bash
cd backend
npm run dev
```

2. In another terminal, run the frontend:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`
The backend will be available at `http://localhost:5000`

## Error Handling

All endpoints return appropriate HTTP status codes and JSON error messages:

- `200` - Success
- `201` - Created
- `400` - Bad request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not found
- `500` - Server error

## Security Notes

⚠️ **Important for Production:**

1. Change the `JWT_SECRET` in `.env` to a strong, random value
2. Use environment variables for all sensitive data
3. Enable HTTPS in production
4. Implement rate limiting
5. Add input validation and sanitization
6. Use a more robust database (PostgreSQL, MySQL) for production
7. Implement proper logging and monitoring
8. Add authentication headers validation
9. Implement CORS more strictly
10. Use password hashing for all passwords (bcryptjs is already implemented)

## Troubleshooting

### Database not found
Run: `npm run setup`

### Port already in use
Change the `PORT` in `.env` file

### CORS errors
Update `CORS_ORIGIN` in `.env` to match your frontend URL

### Token expiration
Tokens expire in 7 days. Users need to login again after expiration.

## License

MIT

## Support

For issues or questions, please check the project documentation or create an issue in the repository.
