import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  safeEqual,
} from '../middleware/requireAdmin.js';

// Precomputed dummy bcrypt hash so timing remains uniform when email does not match
const DUMMY_BCRYPT_HASH = '$2b$12$C6UzMDM.H6dfI/f/IKxGhu67.2yQ8d2P0L5m4dT2B6eX1m0bQ2J9W';

/**
 * POST /api/auth/login
 * Verifies admin email & password against environment configuration and sets HTTP-only cookie.
 */
export async function login(req, res) {
  const { email, password } = req.body || {};
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
  const jwtSecret = process.env.JWT_SECRET;

  if (!adminEmail || !adminPasswordHash || !jwtSecret) {
    return res.status(500).json({
      error: 'Admin authentication is not configured on the server.',
    });
  }

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedInputEmail = email.trim().toLowerCase();
  const normalizedAdminEmail = adminEmail.trim().toLowerCase();
  const emailMatches = normalizedInputEmail === normalizedAdminEmail;

  const passwordMatches = await bcrypt.compare(
    password,
    emailMatches ? adminPasswordHash : DUMMY_BCRYPT_HASH
  );

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  const csrfToken = crypto.randomBytes(32).toString('hex');
  const token = jwt.sign(
    {
      role: 'admin',
      email: adminEmail.trim(),
      csrf: csrfToken,
    },
    jwtSecret,
    { expiresIn: '7d' }
  );

  res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions());

  return res.json({
    authenticated: true,
    admin: { email: adminEmail.trim() },
    csrfToken,
  });
}

/**
 * POST /api/auth/logout
 * Clears the admin session cookie. Validates CSRF token if a valid session exists.
 */
export function logout(req, res) {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  const jwtSecret = process.env.JWT_SECRET;

  if (token && jwtSecret) {
    try {
      const decoded = jwt.verify(token, jwtSecret);
      const csrfHeader = req.get('x-csrf-token');
      if (!csrfHeader || !safeEqual(csrfHeader, decoded.csrf)) {
        return res.status(403).json({ error: 'Invalid or missing CSRF token.' });
      }
    } catch {
      // Expired or invalid token can be cleared safely
    }
  }

  const clearOptions = getSessionCookieOptions();
  delete clearOptions.maxAge;
  res.clearCookie(SESSION_COOKIE_NAME, clearOptions);

  return res.json({ authenticated: false, message: 'Signed out successfully.' });
}

/**
 * GET /api/auth/me
 * Returns whether the current request has a valid admin session.
 */
export function getMe(req, res) {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  const jwtSecret = process.env.JWT_SECRET;

  if (!token || !jwtSecret) {
    return res.json({ authenticated: false, admin: null });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    if (!decoded || decoded.role !== 'admin') {
      return res.json({ authenticated: false, admin: null });
    }
    return res.json({
      authenticated: true,
      admin: { email: decoded.email },
      csrfToken: decoded.csrf,
    });
  } catch {
    return res.json({ authenticated: false, admin: null });
  }
}
