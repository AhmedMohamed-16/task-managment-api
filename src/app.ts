import express from 'express';
import { corsMiddleware } from '@middlewares/cors.middleware';
import securityMiddleware from '@middlewares/security.middleware';
import requestLogger from '@middlewares/log_requests';
import { errorHandler } from '@middlewares/error_middleware';
import { AppError } from '@utils/app-error.util';
// import { userRouter } from './api/routes/users_route';
import { authRouter } from '@routes/auth.routes';
import { requireAuth } from '@middlewares/auth.middleware';
import '@models';
import projectRouter from '@routes/project.routes';
import { setupSwagger } from '@config/swagger';

export function createApp() {
  const app = express();

  // لو خلف Nginx / load balancer، ضروري عشان req.ip والـ rate limiter يشتغلوا صح
  app.set('trust proxy', 1);

  // Body parsing — متفصولة هنا، مش جوّه security middleware
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));

  app.use(corsMiddleware);
  app.use(securityMiddleware);
  app.use(requestLogger);

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // API Documentation — available at /api-docs
  setupSwagger(app);

  app.use('/api/auth', authRouter);
  app.use('/api/projects', projectRouter);

  // 404 — بدون path string، عشان متطابقة مع Express 5 path-to-regexp الجديدة
  app.use((req, _res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server`, 404));
  });

  app.use(errorHandler);

  return app;
}