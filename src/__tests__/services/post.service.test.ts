import { PostService } from '../../services/post.service';
import { PostRepository } from '../../repositories/post.repository';
import { LikeRepository } from '../../repositories/like.repository';
import { NotificationService } from '../../services/notification.service';
import { Post } from '../../entities/Post';

// Mock dependencies
jest.mock('../../repositories/post.repository');
jest.mock('../../repositories/like.repository');
jest.mock('../../services/notification.service');

describe('PostService', () => {
  let postService: PostService;
  let mockPostRepository: jest.Mocked<PostRepository>;
  let mockLikeRepository: jest.Mocked<LikeRepository>;
  let mockNotificationService: jest.Mocked<NotificationService>;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Create service instance
    postService = new PostService();

    // Get mocked instances
    mockPostRepository = postService['postRepository'] as jest.Mocked<PostRepository>;
    mockLikeRepository = postService['likeRepository'] as jest.Mocked<LikeRepository>;
    mockNotificationService = postService['notificationService'] as jest.Mocked<NotificationService>;
  });

  describe('likePost', () => {
    const postId = 'post-123';
    const userId = 'user-456';
    const authorId = 'author-789';

    it('should successfully like a post', async () => {
      const mockPost: Partial<Post> = {
        id: postId,
        authorId,
        content: 'Test post',
      };

      mockPostRepository.findById.mockResolvedValue(mockPost as Post);
      mockLikeRepository.findByPostAndUser.mockResolvedValue(null);
      mockLikeRepository.create.mockResolvedValue({
        id: 'like-123',
        postId,
        userId,
        createdAt: new Date(),
      } as any);

      const result = await postService.likePost(postId, userId);

      expect(result.success).toBe(true);
      expect(result.liked).toBe(true);
      expect(mockLikeRepository.create).toHaveBeenCalledWith({
        postId,
        userId,
      });
      expect(mockNotificationService.createLikeNotification).toHaveBeenCalledWith(
        postId,
        userId,
        authorId
      );
    });

    it('should return error if post does not exist', async () => {
      mockPostRepository.findById.mockResolvedValue(null);

      const result = await postService.likePost(postId, userId);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Post not found');
      expect(mockLikeRepository.create).not.toHaveBeenCalled();
    });

    it('should prevent duplicate likes (idempotency)', async () => {
      const mockPost: Partial<Post> = {
        id: postId,
        authorId,
        content: 'Test post',
      };

      const existingLike = {
        id: 'like-123',
        postId,
        userId,
        createdAt: new Date(),
      };

      mockPostRepository.findById.mockResolvedValue(mockPost as Post);
      mockLikeRepository.findByPostAndUser.mockResolvedValue(existingLike as any);

      const result = await postService.likePost(postId, userId);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Post already liked');
      expect(mockLikeRepository.create).not.toHaveBeenCalled();
    });

    it('should prevent self-liking', async () => {
      const mockPost: Partial<Post> = {
        id: postId,
        authorId: userId, // Same as userId
        content: 'Test post',
      };

      mockPostRepository.findById.mockResolvedValue(mockPost as Post);

      const result = await postService.likePost(postId, userId);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Cannot like your own post');
      expect(mockLikeRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('getPostById', () => {
    it('should return post with counters', async () => {
      const postId = 'post-123';
      const mockPost: Partial<Post> = {
        id: postId,
        content: 'Test post',
        authorId: 'author-789',
      };

      mockPostRepository.findByIdWithCounters.mockResolvedValue({
        post: mockPost as Post,
        likesCount: 5,
        commentsCount: 2,
      });

      const result = await postService.getPostById(postId);

      expect(result.post).toEqual(mockPost);
      expect(result.likesCount).toBe(5);
      expect(result.commentsCount).toBe(2);
    });
  });
});

