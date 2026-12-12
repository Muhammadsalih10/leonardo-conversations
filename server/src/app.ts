import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { healthRouter } from './routes/health.js';
import { createConversationsRouter } from './routes/conversations.js';
import { loadDialogue } from './engine/loadDialogue.js';
import { SessionStore } from './engine/sessionStore.js';
import type { Dialogue } from './engine/types.js';

/**
 * Builds the Express application without starting it, so tests can use it directly.
 * Security middleware (helmet, restricted CORS, JSON size limit) is applied here (NFR 5.2).
 * @param {string} clientOrigin - The only origin allowed to call the API.
 * @param {Dialogue} [dialogue] - Dialogue to use. If not given, leonardo.json is loaded
 *   and validated (FR 1.2).
 * @param {SessionStore} [store] - Session storage; a fresh in-memory storage if not given.
 * @param {number} [requestsPerMinute] - Most API requests one IP address can make per minute.
 * @returns {Express} The configured Express app.
 */
export function createApp(
  clientOrigin = 'http://localhost:5173',
  dialogue: Dialogue = loadDialogue(new URL('./data/leonardo.json', import.meta.url)),
  store: SessionStore = new SessionStore(),
    requestsPerMinute = 100,
): Express {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: clientOrigin }));
  
  // Rate limit: stops one client flooding the API. Over the limit gets 429 JSON (NFR 5.2).
  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      limit: requestsPerMinute,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Too many requests, please slow down' },
    }),
  );
  app.use(express.json({ limit: '10kb' }));

  app.use('/api/health', healthRouter);
  app.use('/api/conversations', createConversationsRouter(dialogue, store));

  // Unknown routes return JSON, not an HTML error page (NFR 6.1).
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Central error handler: never leak stack traces to the client (NFR 5.1, 6.1).
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    // Broken JSON or a body over 10kb: the client's fault, so 400/413, not 500.
    if (err.status === 400 || err.status === 413) {
      res.status(err.status).json({ error: 'Invalid request body' });
      return;
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  });

  return app;
}
