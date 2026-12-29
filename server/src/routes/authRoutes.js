import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getMe, login, logout } from '../controllers/authController.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test' && process.env.ENABLE_RATE_LIMIT_TEST !== 'true',
  message: {
    error: 'Too many login attempts. Please wait 15 minutes before trying again.',
  },
});

router.post('/login', loginLimiter, login);
router.post('/logout', logout);
router.get('/me', getMe);

export default router;
