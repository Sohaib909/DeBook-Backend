import { Queue } from 'bull';
import { createQueue } from '../config/queue';
import { NotificationType } from '../entities/Notification';

export class NotificationService {
  private notificationQueue: Queue;

  constructor() {
    this.notificationQueue = createQueue('notifications');
  }

  /**
   * Creates a notification asynchronously using a queue
   * This ensures the API response is not blocked by notification processing
   */
  async createLikeNotification(
    postId: string,
    actorId: string,
    recipientId: string
  ): Promise<void> {
    // Don't notify if user likes their own post
    if (actorId === recipientId) {
      return;
    }

    // Add job to queue for async processing
    await this.notificationQueue.add(
      'create-like-notification',
      {
        postId,
        actorId,
        recipientId,
        type: NotificationType.LIKE,
      },
      {
        attempts: 3, // Retry up to 3 times on failure
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      }
    );
  }
}

