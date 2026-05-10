import { Pool } from 'pg';
import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction ? { rejectUnauthorized: false } : false,
});

export const redisClient = createClient({
  url: process.env.REDIS_URL,
  socket: {
    tls: isProduction || process.env.REDIS_URL?.startsWith('rediss://'),
    rejectUnauthorized: false,
  }
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));
