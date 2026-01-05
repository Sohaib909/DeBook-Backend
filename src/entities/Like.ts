import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  Index,
  Unique,
} from 'typeorm';
import { Post } from './Post';

@Entity('likes')
@Unique(['postId', 'userId']) // Prevents duplicate likes at database level
@Index(['postId']) // Index for faster queries when fetching likes for a post
@Index(['userId']) // Index for faster queries when fetching user's likes
export class Like {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  postId: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => Post, (post) => post.likes, { onDelete: 'CASCADE' })
  post: Post;

  @CreateDateColumn()
  createdAt: Date;
}

