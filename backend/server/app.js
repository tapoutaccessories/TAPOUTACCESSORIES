import dns from 'node:dns';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { getEnv } from './lib/env.js';

// Prefer IPv4 to avoid multi-second IPv6 fallback stalls on dual-stack networks
dns.setDefaultResultOrder('ipv4first');
import productsRouter from './routes/products.js';
import ordersRouter from './routes/orders.js';
import newsletterRouter from './routes/newsletter.js';
import contactRouter from './routes/contact.js';
import adminAuthRouter from './routes/adminAuth.js';
import adminProductsRouter from './routes/adminProducts.js';
import adminUploadRouter from './routes/adminUpload.js';
import adminOrdersRouter from './routes/adminOrders.js';
import adminUsersRouter from './routes/adminUsers.js';

export function createApp() {
  const app = express();
  const env = getEnv();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = new Set(env.frontendUrls);
  if (!env.isProd) {
    allowedOrigins.add('http://localhost:5173');
    allowedOrigins.add('http://127.0.0.1:5173');
    allowedOrigins.add('http://localhost:4173');
  }

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (allowedOrigins.has(normalized)) {
          return callback(null, true);
        }
        const err = new Error('Origin not allowed by CORS');
        err.status = 403;
        return callback(err);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    return res.json({
      status: 'ok',
      service: 'tap-out-accessories-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/products', productsRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/newsletter', newsletterRouter);
  app.use('/api/contact', contactRouter);
  app.use('/api/admin/auth', adminAuthRouter);
  app.use('/api/admin/products', adminProductsRouter);
  app.use('/api/admin/upload', adminUploadRouter);
  app.use('/api/admin/orders', adminOrdersRouter);
  app.use('/api/admin/users', adminUsersRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Centralized error handler — never expose internal stack traces or secrets
  app.use((err, _req, res, _next) => {
    const status = Number(err.status) || 500;
    if (status >= 500) {
      console.error('[api:error]', err.code || 'INTERNAL', err.message);
    }
    const message =
      status >= 500 && env.isProd
        ? 'Internal server error. Please try again shortly.'
        : err.message || 'Internal server error';

    return res.status(status).json({ error: message });
  });

  return app;
}

const app = createApp();
export default app;
