import { Queue } from 'bullmq';
import { connection, queueName } from './connection';

export const testQueue = new Queue(queueName, { connection });