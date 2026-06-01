import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { connectRedis } from './config/redis.js';
import { errorHandler } from './middleware/errorHandler.js';
import { rateLimit } from './middleware/rateLimit.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import gameRoutes from './routes/game.js';
import leaderboardRoutes from './routes/leaderboard.js';
import reportRoutes from './routes/report.js';
import tournamentRoutes from './routes/tournament.js';
import adminRoutes from './routes/admin.js';
import { initSocket } from './socket/index.js';
import { corsOriginCheck, getAllowedOrigins } from './utils/corsOrigins.js';

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.set('trust proxy', true);
app.use(cors({ origin: corsOriginCheck, credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), features: 'full' });
});

// Dev: generous limit. Prod: normal. Vite proxy forwards real client IP via X-Forwarded-For.
app.use('/api', rateLimit({ max: isProd ? 300 : 5000, windowMs: 60000 }));

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/tournament', tournamentRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

async function start() {
  try {
    await connectDB();
    await connectRedis();
    initSocket(server);

    server.listen(PORT, HOST, () => {
      console.log(`Server running on http://${HOST}:${PORT}`);
      console.log(`Allowed frontend origins: ${getAllowedOrigins().join(', ')}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
