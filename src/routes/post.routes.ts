import { Router } from 'express';
import { PostController } from '../controllers/post.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();
const postController = new PostController();

// All routes require authentication
router.use(authMiddleware);

router.get('/:id', (req, res) => postController.getPost(req, res));
router.post('/:id/like', (req, res) => postController.likePost(req, res));

export default router;

