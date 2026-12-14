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
import Association from './models/Association.js';
import { NewsArticle } from './models/ContentCollections.js';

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
  // PDFs are forced to download as attachments rather than render inline.
  app.use(
    '/uploads',
    express.static(env.uploadDir, {
      maxAge: '7d',
      setHeaders(res, filePath) {
        if (filePath.toLowerCase().endsWith('.pdf')) {
          res.setHeader('Content-Disposition', 'attachment');
        }
      }
    })
  );

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/admin', cmsRoutes);
  app.use('/api/admin', mediaRoutes);
  app.use('/api/platform', platformRoutes);

  // Dynamic sitemap: static pages + published news articles (SEO, PRD Section 6.11).
  app.get('/sitemap.xml', async (req, res) => {
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const urls = [
      '/',
      '/about',
      '/dojos',
      '/achievements',
      '/news',
      '/gallery',
      '/faqs',
      '/community',
      '/contact'
    ];
    try {
      const assoc = await Association.findOne({ slug: env.defaultAssociationSlug, isActive: true }).select('_id').lean();
      if (assoc) {
        const articles = await NewsArticle.find({
          associationId: assoc._id,
          isVisible: true,
          publicationStatus: 'Published'
        })
          .select('_id updatedAt')
          .lean();
        urls.push(...articles.map((a) => `/news/${a._id}`));
      }
    } catch {
      // Database unavailable: still serve the static pages so crawlers never get a 500.
    }
    const baseUrl = env.siteUrl || `${req.protocol}://${req.get('host')}`;
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${esc(baseUrl + u)}</loc></url>`)
      .join('\n')}\n</urlset>\n`;
    res.type('application/xml').send(body);
  });

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  app.use(errorMiddleware);
  return app;
}
