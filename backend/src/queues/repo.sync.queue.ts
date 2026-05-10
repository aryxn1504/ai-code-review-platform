import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { pool } from '../db';
import { fetchRepoContents, parseGitHubUrl } from '../services/github.service';
import { notifyUser } from '../services/socket.service';
import dotenv from 'dotenv';

dotenv.config();

const connection = new IORedis(process.env.REDIS_URL || 'redis://redis:6379', {
  maxRetriesPerRequest: null,
  tls: process.env.REDIS_URL?.startsWith('rediss://') ? { rejectUnauthorized: false } : undefined,
});

export const repoSyncQueue = new Queue('repo-sync-queue', { connection });

export const startRepoSyncWorker = () => {
  const worker = new Worker(
    'repo-sync-queue',
    async (job: Job) => {
      const { repositoryId, userId, githubUrl } = job.data;
      console.log(`Syncing repository ${repositoryId} (${githubUrl})...`);

      try {
        const githubInfo = parseGitHubUrl(githubUrl);
        if (!githubInfo) throw new Error('Invalid GitHub URL');

        const contents = await fetchRepoContents(githubInfo.owner, githubInfo.repo);
        const filesCount = contents.filter(c => c.type === 'file').length;

        await pool.query(
          `UPDATE "Repository"
           SET files_count = $1, last_synced_at = NOW(), status = 'active', updated_at = NOW()
           WHERE id = $2`,
          [filesCount, repositoryId]
        );

        notifyUser(userId, 'repo:synced', {
          repositoryId,
          filesCount,
          message: `Repository ${githubInfo.repo} synced successfully.`,
        });

        console.log(`Sync for ${repositoryId} complete: ${filesCount} files found.`);
      } catch (error: any) {
        console.error(`Sync for ${repositoryId} failed:`, error.message);
        await pool.query(
          `UPDATE "Repository" SET status = 'error', updated_at = NOW() WHERE id = $1`,
          [repositoryId]
        );
        notifyUser(userId, 'repo:sync_failed', {
          repositoryId,
          error: error.message,
        });
        throw error;
      }
    },
    { connection }
  );

  return worker;
};
