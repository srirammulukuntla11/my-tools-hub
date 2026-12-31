import { Router } from 'express';
import {
  createTool,
  deleteTool,
  getAdminTools,
  togglePublishTool,
  updateTool,
} from '../controllers/toolController.js';
import {
  createPrompt,
  deletePrompt,
  getAdminPrompts,
  togglePublishPrompt,
  updatePrompt,
} from '../controllers/promptController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = Router();

router.use(requireAdmin);

router.get('/tools', getAdminTools);
router.post('/tools', createTool);
router.put('/tools/:id', updateTool);
router.delete('/tools/:id', deleteTool);
router.patch('/tools/:id/publish', togglePublishTool);

router.get('/prompts', getAdminPrompts);
router.post('/prompts', createPrompt);
router.put('/prompts/:id', updatePrompt);
router.delete('/prompts/:id', deletePrompt);
router.patch('/prompts/:id/publish', togglePublishPrompt);

export default router;
