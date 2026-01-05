import { AppDataSource } from '../config/data-source';
import { Post } from '../entities/Post';
import { Like } from '../entities/Like';

/**
 * Seed script to populate database with sample data for testing
 * Run with: npx ts-node src/scripts/seed.ts
 * Or in Docker: docker-compose exec app node dist/scripts/seed.js
 */
async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('Database connected');

    // Use direct SQL for simplicity and compatibility
    const queryRunner = AppDataSource.createQueryRunner();
    
    // Create sample post
    const postId = '660e8400-e29b-41d4-a716-446655440000';
    const authorId = '770e8400-e29b-41d4-a716-446655440000';
    
    await queryRunner.query(
      `INSERT INTO posts (id, content, "authorId") 
       VALUES ($1, $2, $3) 
       ON CONFLICT (id) DO NOTHING`,
      [postId, 'This is my first post on Debook!', authorId]
    );

    console.log('Created post:', postId);

    // Create sample likes
    const userId1 = '550e8400-e29b-41d4-a716-446655440000';
    const userId2 = '880e8400-e29b-41d4-a716-446655440000';
    
    await queryRunner.query(
      `INSERT INTO likes ("postId", "userId") 
       VALUES ($1, $2) 
       ON CONFLICT ("postId", "userId") DO NOTHING`,
      [postId, userId1]
    );
    
    await queryRunner.query(
      `INSERT INTO likes ("postId", "userId") 
       VALUES ($1, $2) 
       ON CONFLICT ("postId", "userId") DO NOTHING`,
      [postId, userId2]
    );

    console.log('Created sample likes');
    console.log('Seed completed successfully!');
    console.log('\nTest Post ID:', postId);
    console.log('Test User IDs:', userId1, userId2);
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

seed();

