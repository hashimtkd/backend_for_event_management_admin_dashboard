const express = require('express');
const jwt = require('jsonwebtoken');

const { getDb } = require('../db/mongo');

const router = express.Router();

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

router.post('/login', async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');

    if (!email || !password) {
      console.log('Login attempt failed: Missing email or password');
      return res.status(400).json({ message: 'email and password are required' });
    }

    let adminUser;
    try {
      const db = await getDb();
      adminUser = await db.collection('admin_users').findOne({ email });
    } catch (_dbErr) {
      return res.status(503).json({ message: 'Database unavailable' });
    }

    if (!adminUser) {
      console.log(`Login attempt failed: User not found for email ${email}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // NOTE: bcrypt isn't included in dependencies yet.
    // For local/dev usage we support either:
    // - `password` (plaintext) OR
    // - `passwordHash` storing plaintext (dev-only)
    const stored =
      typeof adminUser.password === 'string'
        ? adminUser.password
        : typeof adminUser.passwordHash === 'string'
          ? adminUser.passwordHash
          : '';

    if (!stored || stored !== password) {
      console.log(`Login attempt failed: Password mismatch for email ${email}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      return res.status(500).json({ message: 'JWT_SECRET is not configured' });
    }

    const expiresIn = process.env.JWT_EXPIRES_IN || '1d';

    const id = String(adminUser.id || adminUser._id);
    const role = String(adminUser.role || 'admin');

    const token = jwt.sign(
      { sub: id, role, email },
      jwtSecret,
      { expiresIn }
    );

    return res.json({
      token,
      user: {
        id,
        email,
        name: adminUser.name || '',
        role,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    // Avoid leaking internals
    return res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

