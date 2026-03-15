import { Queue } from 'bullmq';
import { redisConnection } from '../config/redis.js';

// Queue for heavy AI generation tasks
export const generationQueue = new Queue('outreach-generation', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: true,
  },
});

// Queue for rate-limited sending tasks
export const sendingQueue = new Queue('outreach-sending', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: 'fixed',
      delay: 60000, // Wait 1 minute before retrying sending
    },
    removeOnComplete: true,
  },
});
