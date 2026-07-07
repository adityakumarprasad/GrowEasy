import dotenv from 'dotenv';
// Load environment variables immediately before class constructors run
dotenv.config();

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import importRoutes from './routes/import.routes.js';

const app = express();
const port = process.env.PORT || 3001;
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

// Enable CORS
app.use(
  cors({
    origin: [frontendUrl, 'http://localhost:3000'],
    credentials: true,
  })
);

// Body parsers
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Register import routes
app.use('/api/import', importRoutes);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled Server Error:', {
    message: err.message,
    stack: err.stack,
    timestamp: new Date().toISOString(),
  });

  const statusCode = err.status || 500;
  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error',
      code: err.code || 'SERVER_ERROR',
    },
  });
});

// Boot server
app.listen(port, () => {
  console.log(`[Server] GrowEasy CSV Importer Backend is running on http://localhost:${port}`);
});
