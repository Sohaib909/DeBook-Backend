import { PostRepository } from '../repositories/post.repository';
import { LikeRepository } from '../repositories/like.repository';
import { NotificationService } from './notification.service';
import { Post } from '../entities/Post';

export class PostService {
  private postRepository: PostRepository;
  private likeRepository: LikeRepository;
  private notificationService: NotificationService;

  constructor() {
    this.postRepository = new PostRepository();
    this.likeRepository = new LikeRepository();
    this.notificationService = new NotificationService();
  }

  async getPostById(id: string): Promise<{
    post: Post | null;
    likesCount: number;
    commentsCount: number;
  }> {
    return this.postRepository.findByIdWithCounters(id);
  }

  async likePost(postId: string, userId: string): Promise<{
    success: boolean;
    message: string;
    liked: boolean;
  }> {
    // Check if post exists
    const post = await this.postRepository.findById(postId);
    if (!post) {
      return {
        success: false,
        message: 'Post not found',
        liked: false,
      };
    }

    // Prevent self-liking (optional business rule)
    if (post.authorId === userId) {
      return {
        success: false,
        message: 'Cannot like your own post',
        liked: false,
      };
    }

    // Check for duplicate like (idempotency)
    const existingLike = await this.likeRepository.findByPostAndUser(
      postId,
      userId
    );

    if (existingLike) {
      // Already liked - return success but indicate it's a duplicate
      return {
        success: true,
        message: 'Post already liked',
        liked: true,
      };
    }

    // Create the like
    await this.likeRepository.create({
      postId,
      userId,
    });

    // Trigger async notification (non-blocking)
    this.notificationService.createLikeNotification(
      postId,
      userId,
      post.authorId
    );

    return {
      success: true,
      message: 'Post liked successfully',
      liked: true,
    };
  }
}

