import Queue from 'bull';
import { config } from 'dotenv';

config();

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
};

export function createQueue(name: string): Queue.Queue {
  return new Queue(name, {
    redis: redisConfig,
  });
}

