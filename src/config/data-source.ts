import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { Post } from '../entities/Post';
import { Like } from '../entities/Like';
import { Notification } from '../entities/Notification';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'debook',
  synchronize: false, // We use migrations
  logging: process.env.NODE_ENV === 'development',
  entities: process.env.NODE_ENV === 'production'
    ? ['dist/entities/*.js']
    : [Post, Like, Notification],
  migrations: process.env.NODE_ENV === 'production' 
    ? ['dist/migrations/*.js'] 
    : ['src/migrations/*.ts'],
  subscribers: process.env.NODE_ENV === 'production'
    ? ['dist/subscribers/**/*.js']
    : ['src/subscribers/**/*.ts'],
});

