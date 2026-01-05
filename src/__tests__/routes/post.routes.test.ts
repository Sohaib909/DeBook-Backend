import request from 'supertest';
import express from 'express';
import postRoutes from '../../routes/post.routes';
import { AppDataSource } from '../../config/data-source';
import { Post } from '../../entities/Post';
import { Like } from '../../entities/Like';

// Mock the database
jest.mock('../../config/data-source', () => ({
  AppDataSource: {
    getRepository: jest.fn(),
    isInitialized: true,
  },
}));

// Mock the notification service
jest.mock('../../services/notification.service');

const app = express();
app.use(express.json());
app.use('/v1/posts', postRoutes);

describe('POST /v1/posts/:id/like', () => {
  const userId = '550e8400-e29b-41d4-a716-446655440000';
  const postId = '660e8400-e29b-41d4-a716-446655440000';
  const authorId = '770e8400-e29b-41d4-a716-446655440000';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return 401 if x-user-id header is missing', async () => {
    const response = await request(app).post(`/v1/posts/${postId}/like`);

    expect(response.status).toBe(401);
    expect(response.body.error).toContain('x-user-id header required');
  });

  it('should return 400 if user ID format is invalid', async () => {
    const response = await request(app)
      .post(`/v1/posts/${postId}/like`)
      .set('x-user-id', 'invalid-id');

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('Invalid user ID format');
  });

  it('should successfully like a post', async () => {
    const mockPost = {
      id: postId,
      content: 'Test post',
      authorId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockPostRepository = {
      findOne: jest.fn().mockResolvedValue(mockPost),
      createQueryBuilder: jest.fn(() => ({
        where: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(0),
      })),
    };

    const mockLikeRepository = {
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockReturnValue({}),
      save: jest.fn().mockResolvedValue({}),
    };

    (AppDataSource.getRepository as jest.Mock)
      .mockReturnValueOnce(mockPostRepository) // For Post
      .mockReturnValueOnce(mockLikeRepository) // For Like
      .mockReturnValueOnce(mockPostRepository); // For count query

    const response = await request(app)
      .post(`/v1/posts/${postId}/like`)
      .set('x-user-id', userId);

    expect(response.status).toBe(200);
    expect(response.body.liked).toBe(true);
  });

  it('should return 404 if post does not exist', async () => {
    const mockPostRepository = {
      findOne: jest.fn().mockResolvedValue(null),
    };

    (AppDataSource.getRepository as jest.Mock).mockReturnValue(mockPostRepository);

    const response = await request(app)
      .post(`/v1/posts/${postId}/like`)
      .set('x-user-id', userId);

    expect(response.status).toBe(404);
    expect(response.body.error).toContain('Post not found');
  });
});

describe('GET /v1/posts/:id', () => {
  const userId = '550e8400-e29b-41d4-a716-446655440000';
  const postId = '660e8400-e29b-41d4-a716-446655440000';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return 401 if x-user-id header is missing', async () => {
    const response = await request(app).get(`/v1/posts/${postId}`);

    expect(response.status).toBe(401);
  });

  it('should return post with counters', async () => {
    const mockPost = {
      id: postId,
      content: 'Test post',
      authorId: 'author-123',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockPostRepository = {
      findOne: jest.fn().mockResolvedValue(mockPost),
      createQueryBuilder: jest.fn(() => ({
        where: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(5), // likesCount
      })),
    };

    (AppDataSource.getRepository as jest.Mock)
      .mockReturnValueOnce(mockPostRepository) // For Post
      .mockReturnValueOnce(mockPostRepository); // For count query

    const response = await request(app)
      .get(`/v1/posts/${postId}`)
      .set('x-user-id', userId);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(postId);
    expect(response.body.likesCount).toBe(5);
    expect(response.body.commentsCount).toBe(0);
  });

  it('should return 404 if post does not exist', async () => {
    const mockPostRepository = {
      findOne: jest.fn().mockResolvedValue(null),
      createQueryBuilder: jest.fn(() => ({
        where: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(0),
      })),
    };

    (AppDataSource.getRepository as jest.Mock).mockReturnValue(mockPostRepository);

    const response = await request(app)
      .get(`/v1/posts/${postId}`)
      .set('x-user-id', userId);

    expect(response.status).toBe(404);
    expect(response.body.error).toContain('Post not found');
  });
});

