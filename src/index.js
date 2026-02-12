require('dotenv').config();

const express = require('express');
const cors = require('cors');

const authRouter = require('./routes/auth');
const bookingsRouter = require('./routes/bookings');
const dashboardRouter = require('./routes/dashboard');
const eventsRouter = require('./routes/events');
const organizersRouter = require('./routes/organizers');
const settingsRouter = require('./routes/settings');
const usersRouter = require('./routes/users');
const withdrawalsRouter = require('./routes/withdrawals');
const adminUsersRouter = require('./routes/admin_users');

const { getDb, closeMongo } = require('./db/mongo');
const authMiddleware = require('./middleware/auth');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple request logger to help debug Postman issues
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

const port = Number(process.env.PORT || 3000);

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Admin Dashboard API', health: '/health', api: '/api' });
});

// --- API Routes (Directly on app) ---

// 1. Auth Route (Unprotected)
app.use('/api/auth', authRouter);

// 2. Protected Resource Routes (Explicitly mounting both plural and singular)
app.use('/api/bookings', authMiddleware, bookingsRouter);
app.use('/api/booking', authMiddleware, bookingsRouter);

app.use('/api/dashboard', authMiddleware, dashboardRouter);
app.use('/api/stats', authMiddleware, dashboardRouter);

app.use('/api/events', authMiddleware, eventsRouter);
app.use('/api/event', authMiddleware, eventsRouter);

app.use('/api/organizers', authMiddleware, organizersRouter);
app.use('/api/organizer', authMiddleware, organizersRouter);

app.use('/api/settings', authMiddleware, settingsRouter);
app.use('/api/setting', authMiddleware, settingsRouter);

app.use('/api/users', authMiddleware, usersRouter);
app.use('/api/user', authMiddleware, usersRouter);

app.use('/api/withdrawals', authMiddleware, withdrawalsRouter);
app.use('/api/withdrawal', authMiddleware, withdrawalsRouter);
app.use('/api/widrawals', authMiddleware, withdrawalsRouter); // Common typo

app.use('/api/admin_users', authMiddleware, adminUsersRouter);
app.use('/api/admin_user', authMiddleware, adminUsersRouter);

// Fallback for common mistakes
app.use((req, res) => {
  console.log(`404 Fallback reached for ${req.method} ${req.url}`);
  if (!req.url.startsWith('/api')) {
    const suggestedUrl = `/api${req.url}`;
    return res.status(404).json({
      error: 'Not Found',
      message: `Endpoint ${req.url} not found. All API routes are prefixed with /api.`,
      suggestedUrl: `http://localhost:${port}${suggestedUrl}`,
      hint: 'Did you forget to add /api to your URL?'
    });
  }
  res.status(404).json({ error: 'Not Found', message: 'Endpoint not found' });
});

async function start() {
  // Ensure DB connection is valid at boot so login works.
  await getDb();

  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Admin dashboard backend listening on port ${port}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server', err);
  process.exitCode = 1;
});

process.on('SIGINT', async () => {
  await closeMongo();
  process.exit(0);
});

