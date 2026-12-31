import { Router } from 'express';
import mongoose from 'mongoose';
import { getPublicTools } from '../controllers/toolController.js';
import { getPublicPrompts } from '../controllers/promptController.js';

const router = Router();

router.get('/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? 'ok' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

router.get('/tools', getPublicTools);
router.get('/prompts', getPublicPrompts);

export default router;
