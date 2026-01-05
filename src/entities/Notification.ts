import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum NotificationType {
  LIKE = 'like',
  COMMENT = 'comment', // For future use
}

@Entity('notifications')
@Index(['userId']) // Index for faster queries when fetching user notifications
@Index(['read']) // Index for filtering unread notifications
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string; // User who receives the notification

  @Column({ type: 'uuid' })
  actorId: string; // User who performed the action

  @Column({ type: 'uuid' })
  postId: string;

  @Column({
    type: 'enum',
    enum: NotificationType,
    default: NotificationType.LIKE,
  })
  type: NotificationType;

  @Column({ type: 'boolean', default: false })
  read: boolean;

  @CreateDateColumn()
  createdAt: Date;
}

