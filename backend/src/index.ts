import express, { Request, Response } from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { pool, redisClient } from './db';
import authRoutes from './routes/auth.routes';
import repositoryRoutes from './routes/repository.routes';
import reviewRoutes from './routes/review.routes';
import chatRoutes from './routes/chat.routes';
import adminRoutes from './routes/admin.routes';
import { initSocket } from './services/socket.service';
import { startReviewWorker } from './queues/review.queue';
import { startRepoSyncWorker } from './queues/repo.sync.queue';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const port = process.env.PORT || 5000;

// Trust proxy for rate limiting (Render/Vercel/Cloudflare)
app.set('trust proxy', 1);

// Security Middleware
app.use(helmet({
  contentSecurityPolicy: false, // For easier socket.io connection
}));

const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'https://ai-code-reviewer-frontend.vercel.app', // Example future URL
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.includes('vercel.app')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));

// Initialize WebSocket
initSocket(httpServer);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/repositories', repositoryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ status: 'ok', message: 'Backend running & DB connected!' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'DB connection failed', error });
  }
});

const startServer = async () => {
  try {
    await redisClient.connect();
    console.log('✅ Redis connected.');

    // Start background workers
    startReviewWorker();
    startRepoSyncWorker();
    console.log('👷 AI Review & Repo Sync Workers started.');

    httpServer.listen(port, () => console.log(`🚀 Server running on port ${port}`));
  } catch (error) {
    console.error('Failed to start server:', error);
  }
};

startServer();
