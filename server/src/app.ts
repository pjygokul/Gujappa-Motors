import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { corsOrigins, env } from './config/env';
import publicRoutes from './routes/public.routes';
import authRoutes from './routes/auth.routes';
import adminRoutes from './routes/admin.routes';
import customerRoutes from './routes/customer.routes';
import { errorHandler } from './middleware/errorHandler';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (corsOrigins.includes(origin)) return callback(null, true);
        return callback(new Error(`CORS origin not allowed: ${origin}`));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

  // Friendly root API information endpoint
  app.get('/', (_req, res) => {
    res.json({
      success: true,
      service: 'GUJAPPA Automotive Management Platform API',
      status: 'running',
      health: '/api/health',
      endpoints: {
        auth: [
          'POST /api/auth/admin/login',
          'POST /api/auth/customer/otp/send',
          'POST /api/auth/customer/otp/verify',
          'POST /api/auth/refresh',
          'POST /api/auth/logout',
          'GET /api/auth/me',
          'GET /api/auth/admin/me',
          'GET /api/auth/customer/me',
        ],
      },
    });
  });

  // API Mounts
  app.use('/api', publicRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/customer', customerRoutes);

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ success: false, code: 'ROUTE_NOT_FOUND', message: 'API endpoint not found' });
  });

  app.use(errorHandler);
  return app;
}
