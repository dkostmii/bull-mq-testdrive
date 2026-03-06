import dotenv from 'dotenv';
dotenv.config();

export const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
};

export const queueName = process.env.QUEUE_NAME || 'test-queue';