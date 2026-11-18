import { Router } from 'express';

/**
 * Health-check route used by the frontend and CI to confirm the API is running.
 */
export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({ status: 'ok' });
});
