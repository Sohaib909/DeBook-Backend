import { Response } from 'express';
import { PostService } from '../services/post.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export class PostController {
  private postService: PostService;

  constructor() {
    this.postService = new PostService();
  }

  /**
   * GET /v1/posts/:id
   * Returns post with counters (likesCount and commentsCount)
   */
  async getPost(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const result = await this.postService.getPostById(id);

      if (!result.post) {
        res.status(404).json({ error: 'Post not found' });
        return;
      }

      res.json({
        id: result.post.id,
        content: result.post.content,
        authorId: result.post.authorId,
        likesCount: result.likesCount,
        commentsCount: result.commentsCount,
        createdAt: result.post.createdAt,
        updatedAt: result.post.updatedAt,
      });
    } catch (error) {
      console.error('Error getting post:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * POST /v1/posts/:id/like
   * Creates a like interaction on a post
   * Idempotent: returns success if already liked
   */
  async likePost(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id: postId } = req.params;
      const userId = req.userId!; // Guaranteed by auth middleware

      const result = await this.postService.likePost(postId, userId);

      if (!result.success) {
        res.status(404).json({ error: result.message });
        return;
      }

      res.status(200).json({
        message: result.message,
        liked: result.liked,
      });
    } catch (error) {
      console.error('Error liking post:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

