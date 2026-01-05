import { Repository } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Post } from '../entities/Post';
import { Like } from '../entities/Like';

export class PostRepository {
  private repository: Repository<Post>;
  private likeRepository: Repository<Like>;

  constructor() {
    this.repository = AppDataSource.getRepository(Post);
    this.likeRepository = AppDataSource.getRepository(Like);
  }

  async findById(id: string): Promise<Post | null> {
    return this.repository.findOne({ where: { id } });
  }

  async create(data: Partial<Post>): Promise<Post> {
    const post = this.repository.create(data);
    return this.repository.save(post);
  }

  /**
   * Efficiently get post with counters without loading all relationships
   * Uses COUNT queries for optimal performance
   */
  async findByIdWithCounters(id: string): Promise<{
    post: Post | null;
    likesCount: number;
    commentsCount: number;
  }> {
    const post = await this.repository.findOne({ where: { id } });

    if (!post) {
      return { post: null, likesCount: 0, commentsCount: 0 };
    }

    // Use COUNT queries instead of loading all relationships
    const likesCount = await this.likeRepository
      .createQueryBuilder('like')
      .where('like.postId = :postId', { postId: id })
      .getCount();

    // Comments count (for future use, currently returns 0)
    const commentsCount = 0; // Can be implemented when comments feature is added

    return { post, likesCount, commentsCount };
  }
}

