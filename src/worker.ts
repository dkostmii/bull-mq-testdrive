import { Worker, Job } from 'bullmq';
import { connection, queueName } from './connection';

const worker = new Worker(
  queueName,
  async (job: Job) => {
    const now = new Date().toLocaleString();
    console.log(`[${now}] Processing job ${job.id} (Name: ${job.name}, Attempt: ${job.attemptsMade + 1})`);
    console.log(`Data:`, job.data);
    
    // Simulate failure for retry demo
    if (job.data.shouldFail) {
      console.log(`Job ${job.id} will fail as requested!`);
      throw new Error(`Intentional failure on attempt ${job.attemptsMade + 1}`);
    }

    // Simulate some work
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    console.log(`[${now}] Job ${job.id} completed!`);
    return { status: 'success', jobId: job.id, executedAt: now };
  },
  { connection }
);

worker.on('completed', (job) => {
  console.log(`Worker: Job ${job.id} has completed!`);
});

worker.on('failed', (job, err) => {
  console.log(`Worker: Job ${job?.id} has failed with error: ${err.message}`);
});

console.log('Worker is running...');