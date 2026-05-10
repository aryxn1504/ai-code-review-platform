import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { runCodeReview } from '../services/ai.service';
import { pool } from '../db';
import { notifyUser } from '../services/socket.service';
import dotenv from 'dotenv';

dotenv.config();

const connection = new IORedis(process.env.REDIS_URL || 'redis://redis:6379', {
  maxRetriesPerRequest: null,
  tls: process.env.REDIS_URL?.startsWith('rediss://') ? { rejectUnauthorized: false } : undefined,
});

export const reviewQueue = new Queue('review-queue', { connection });

export const startReviewWorker = () => {
  const worker = new Worker(
    'review-queue',
    async (job: Job) => {
      const { reviewId, code, filename } = job.data;
      console.log(`Processing review ${reviewId} for ${filename}...`);

      try {
        const report = await runCodeReview(code, filename);

        await pool.query(
          `UPDATE "CodeReview"
           SET status = 'completed', issues_found = $1, report_data = $2, updated_at = NOW()
           WHERE id = $3`,
          [report.issues.length, JSON.stringify(report), reviewId]
        );
        
        console.log(`Review ${reviewId} completed successfully.`);
        
        // Notify user via WebSocket
        notifyUser(job.data.userId, 'review:completed', {
          reviewId,
          status: 'completed',
          issuesCount: report.issues.length,
        });

        return report;
      } catch (error: any) {
        console.error(`Review ${reviewId} failed:`, error);
        await pool.query(
          `UPDATE "CodeReview" SET status = 'failed', updated_at = NOW() WHERE id = $1`,
          [reviewId]
        );

        notifyUser(job.data.userId, 'review:failed', {
          reviewId,
          status: 'failed',
          error: error.message,
        });

        throw error;
      }
    },
    { connection }
  );

  worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed!`);
  });

  worker.on('failed', (job, err) => {
    console.log(`Job ${job?.id} failed with ${err.message}`);
  });
  
  return worker;
};
