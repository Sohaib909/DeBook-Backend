import { Repository } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Like } from '../entities/Like';

export class LikeRepository {
  private repository: Repository<Like>;

  constructor() {
    this.repository = AppDataSource.getRepository(Like);
  }

  async findByPostAndUser(postId: string, userId: string): Promise<Like | null> {
    return this.repository.findOne({
      where: { postId, userId },
    });
  }

  async create(data: Partial<Like>): Promise<Like> {
    const like = this.repository.create(data);
    return this.repository.save(like);
  }

  async delete(like: Like): Promise<void> {
    await this.repository.remove(like);
  }

  /**
   * Check if user has already liked the post
   * Used for idempotency check before creating
   */
  async exists(postId: string, userId: string): Promise<boolean> {
    const count = await this.repository.count({
      where: { postId, userId },
    });
    return count > 0;
  }
}

