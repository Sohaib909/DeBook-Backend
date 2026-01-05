import Queue from 'bull';
import { createQueue } from '../config/queue';
import { AppDataSource } from '../config/data-source';
import { Notification } from '../entities/Notification';
import { NotificationType } from '../entities/Notification';

interface NotificationJobData {
  postId: string;
  actorId: string;
  recipientId: string;
  type: NotificationType;
}

/**
 * Worker that processes notification jobs from the queue
 * This runs asynchronously and doesn't block the main API
 */
export function startNotificationWorker(): void {
  const notificationQueue = createQueue('notifications');

  notificationQueue.process(
    'create-like-notification',
    async (job: Queue.Job<NotificationJobData>) => {
      const { postId, actorId, recipientId, type } = job.data;

      try {
        // Ensure database connection
        if (!AppDataSource.isInitialized) {
          await AppDataSource.initialize();
        }

        const notificationRepository =
          AppDataSource.getRepository(Notification);

        // Check if notification already exists (idempotency)
        const existingNotification = await notificationRepository.findOne({
          where: {
            postId,
            actorId,
            userId: recipientId,
            type,
          },
        });

        if (existingNotification) {
          console.log('Notification already exists, skipping...');
          return;
        }

        // Create notification
        const notification = notificationRepository.create({
          postId,
          actorId,
          userId: recipientId,
          type,
          read: false,
        });

        await notificationRepository.save(notification);
        console.log(`Notification created for user ${recipientId}`);
      } catch (error) {
        console.error('Error processing notification:', error);
        throw error; // Will trigger retry if configured
      }
    }
  );

  notificationQueue.on('completed', (job: Queue.Job<NotificationJobData>) => {
    console.log(`Notification job ${job.id} completed`);
  });

  notificationQueue.on('failed', (job: Queue.Job<NotificationJobData> | undefined, err: Error) => {
    console.error(`Notification job ${job?.id} failed:`, err);
  });

  console.log('Notification worker started');
}

