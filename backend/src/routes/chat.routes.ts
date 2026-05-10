import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import { chatWithRepo } from '../controllers/chat.controller';

const router = Router();
router.use(authenticateToken);
router.post('/', chatWithRepo);

export default router;
