import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import {
  getRepositories,
  createRepository,
  getRepositoryById,
  deleteRepository,
  syncRepository,
} from '../controllers/repository.controller';
import multer from 'multer';
import path from 'path';

const upload = multer({
  dest: path.join(__dirname, '../../uploads'),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

const router = Router();

router.use(authenticateToken);

router.get('/', getRepositories);
router.post('/', createRepository);
router.get('/:id', getRepositoryById);
router.post('/:id/sync', syncRepository);
router.delete('/:id', deleteRepository);

export default router;
