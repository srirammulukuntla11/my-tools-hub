import { Router } from 'express';
import {
  createTool,
  deleteTool,
  getAdminTools,
  togglePublishTool,
  updateTool,
} from '../controllers/toolController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = Router();

router.use(requireAdmin);

router.get('/tools', getAdminTools);
router.post('/tools', createTool);
router.put('/tools/:id', updateTool);
router.delete('/tools/:id', deleteTool);
router.patch('/tools/:id/publish', togglePublishTool);

export default router;
