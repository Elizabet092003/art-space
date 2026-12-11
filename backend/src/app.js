import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './env.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { optionalAuth } from './middleware/auth.js';
import { authRouter } from './routes/auth.js';
import { museumsRouter } from './routes/museums.js';
import { exhibitionsRouter, adminRouter } from './routes/exhibitions.js';
import { ordersRouter } from './routes/orders.js';
import { ticketsRouter } from './routes/tickets.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(cors({ origin: env.CORS_ORIGIN.split(','), credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(optionalAuth);

  app.get('/api/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

  app.use('/api/auth', authRouter);
  app.use('/api/museums', museumsRouter);
  app.use('/api/exhibitions', exhibitionsRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/tickets', ticketsRouter);
  app.use('/api/admin', adminRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
