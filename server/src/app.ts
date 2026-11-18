import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { healthRouter } from './routes/health.js';

/**
 * Builds the Express application without starting it, so tests can use it directly.
 * Security middleware (helmet, restricted CORS, JSON size limit) is applied here (NFR 5.2).
 * @param {string} clientOrigin - The only origin allowed to call the API.
 * @returns {Express} The configured Express app.
 */
export function createApp(clientOrigin = 'http://localhost:5173'): Express {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: '10kb' }));

  app.use('/api/health', healthRouter);

  // Unknown routes return JSON, not an HTML error page (NFR 6.1).
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Central error handler: never leak stack traces to the client (NFR 5.1, 6.1).
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  });

  return app;
}
