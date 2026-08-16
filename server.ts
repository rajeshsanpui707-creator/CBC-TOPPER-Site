import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

import { testConnection } from './src/server/db';
import { authRouter } from './src/server/routes/authRoutes';
import { courseRouter } from './src/server/routes/courseRoutes';
import { studentRouter } from './src/server/routes/studentRoutes';
import { contentRouter } from './src/server/routes/contentRoutes';
import { logRouter } from './src/server/routes/logRoutes';
import { settingRouter } from './src/server/routes/settingRoutes';
import { gasProxyRouter } from './src/server/routes/gasProxy';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || '3000', 10);

  // Create public uploads directory if it doesn't exist
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Security and Utility Middlewares
  app.use(cors({ origin: true, credentials: true }));
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(morgan('dev'));
  app.use(cookieParser());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(express.text({ type: 'text/plain' }));

  // Static directory for uploaded content
  app.use('/uploads', express.static(uploadsDir));

  // Verify MySQL Database Connection
  await testConnection();

  // Mount Application Routes
  app.use('/', authRouter); // /login/request, /login/verify, /session/validate, /logout
  app.use('/api/courses', courseRouter);
  app.use('/api/students', studentRouter);
  app.use('/api/contents', contentRouter);
  app.use('/api/logs', logRouter);
  app.use('/api/settings', settingRouter);
  app.use('/api/gas', gasProxyRouter);

  // System Health Check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      db: {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        database: process.env.DB_NAME || 'cbc_topper_lms',
        user: process.env.DB_USER || 'root'
      },
      timestamp: new Date().toISOString()
    });
  });

  // Centralized Express Error Handling Middleware
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error(`[Global Express Error]: ${err.stack || err.message}`);
    const statusCode = err.status || err.statusCode || 500;
    res.status(statusCode).json({
      status: 'error',
      code: statusCode,
      message: err.message || 'An unexpected internal server error occurred.',
      data: null,
      timestamp: new Date().toISOString()
    });
  });

  // Vite development mode vs production static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 [Node.js + Express Backend]: Server running on http://0.0.0.0:${PORT}`);
    console.log(`📊 [MySQL DB Target]: ${process.env.DB_USER}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal error starting server:', err);
});
