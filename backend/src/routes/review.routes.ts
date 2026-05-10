import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import { getReviews, createReview, getReviewById } from '../controllers/review.controller';

const router = Router();

router.use(authenticateToken);

router.get('/', getReviews);
router.post('/', createReview);
router.get('/:id', getReviewById);

export default router;
