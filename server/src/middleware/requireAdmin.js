import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

export const SESSION_COOKIE_NAME = 'mth_admin_session';

/**
 * Constant-time string comparison for CSRF tokens.
 */
export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Build consistent cookie options for both setting and clearing the session cookie.
 * Uses SameSite=None + Secure in production to support Vercel -> Render cross-origin requests.
 */
export function getSessionCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

/**
 * Middleware that enforces a valid admin session cookie and CSRF token on state-changing requests.
 */
export function requireAdmin(req, res, next) {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    return res.status(500).json({ error: 'Server authentication is not configured.' });
  }

  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    if (!decoded || decoded.role !== 'admin') {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const method = req.method.toUpperCase();
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      const csrfHeader = req.get('x-csrf-token');
      if (!csrfHeader || !safeEqual(csrfHeader, decoded.csrf)) {
        return res.status(403).json({ error: 'Invalid or missing CSRF token.' });
      }
    }

    req.admin = {
      email: decoded.email,
      csrf: decoded.csrf,
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
}
