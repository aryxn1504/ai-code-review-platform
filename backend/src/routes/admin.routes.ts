import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import { getAdminStats } from '../controllers/admin.controller';

const router = Router();
router.use(authenticateToken);
router.get('/stats', getAdminStats);
export default router;
