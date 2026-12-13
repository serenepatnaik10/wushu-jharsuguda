import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import cmsRoutes from './modules/admin/cms.routes.js';
import mediaRoutes from './modules/admin/media.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import platformRoutes from './modules/platform/platform.routes.js';
import publicRoutes from './modules/public/public.routes.js';
import healthRouter from './routes/health.js';
import { errorMiddleware } from './shared/errors.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
  );
  app.use(compression());
  app.use(
    cors({
      origin: env.clientUrl.split(',').map((s) => s.trim()),
      credentials: true
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Serve locally uploaded media files when using the local storage adapter.
  app.use('/uploads', express.static(env.uploadDir, { maxAge: '7d' }));

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/admin', cmsRoutes);
  app.use('/api/admin', mediaRoutes);
  app.use('/api/platform', platformRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  app.use(errorMiddleware);
  return app;
}
