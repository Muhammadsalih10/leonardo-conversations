import { randomUUID } from 'node:crypto';
import { Router, type NextFunction, type Request, type Response } from 'express';
import { applyChoice, createSession, EngineError, toView } from '../engine/engine.js';
import { askQuestion } from '../engine/questions.js';
import type { SessionStore } from '../engine/sessionStore.js';
import type { Dialogue, Session } from '../engine/types.js';

/**
 * Builds the /api/conversations router (FR 1.4).
 *
 * Each handler does three things only: find the session, call the engine, and
 * send back the view. All conversation rules lives in the engine.
 * @param {Dialogue} dialogue - The validated dialogue data.
 * @param {SessionStore} store - Where sessions are kept.
 * @returns {Router} The router.
 */
export function createConversationsRouter(dialogue: Dialogue, store: SessionStore): Router {
  const router = Router();

  /**
   * Looks up the session in the URL, or sends 404 if there is none.
   * @param {Request} req - The request.
   * @param {Response} res - The response.
   * @returns {Session | undefined} The session, or undefined after a 404 was sent.
   */
  function findSession(req: Request, res: Response): Session | undefined {
    const session = store.get(String(req.params.id));
    if (!session) res.status(404).json({ error: 'Conversation not found' });
    return session;
  }

  // Start a new conversation.
  router.post('/', (_req, res) => {
    const session = createSession(dialogue, randomUUID());
    store.save(session);
    res.status(201).json(toView(dialogue, session));
  });

  // Get the current state, i.e. after a page refresh.
  router.get('/:id', (req, res) => {
    const session = findSession(req, res);
    if (session) res.json(toView(dialogue, session));
  });

  // Submit a choice (FR 1.5, FR 2.1).
  router.post('/:id/choices', (req, res) => {
    const choiceId: unknown = req.body?.choiceId;
    if (typeof choiceId !== 'string' || choiceId.length === 0 || choiceId.length > 100) {
      res.status(400).json({ error: 'choiceId must be a string of 1–100 characters' });
      return;
    }
    const session = findSession(req, res);
    if (!session) return;

    // Throws EngineError (409) if the choice isn't allowed right now.
    const next = applyChoice(dialogue, session, choiceId);
    store.save(next);
    res.json(toView(dialogue, next));
  });

  // Ask a free-text question (FR 6.1). Length-limited and stored as plain text (NFR 5.4).
  router.post('/:id/questions', (req, res) => {
    const text: unknown = req.body?.text;
    if (typeof text !== 'string' || text.trim().length === 0 || text.length > 300) {
      res.status(400).json({ error: 'text must be a string of 1–300 characters' });
      return;
    }
    const session = findSession(req, res);
    if (!session) return;

    const next = askQuestion(dialogue, session, text.trim());
    store.save(next);
    res.json(toView(dialogue, next));
  });

  // Start again, keeping the endings already found (FR 3.6).
  router.post('/:id/restart', (req, res) => {
    const session = findSession(req, res);
    if (!session) return;

    const fresh = createSession(dialogue, session.id, session.endingsFound);
    store.save(fresh);
    res.json(toView(dialogue, fresh));
  });

  // Turn engine errors into the right status code. A 409 tells the user the choice
  // isn't available; a 500 never shows internal details (NFR 6.1).
  router.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof EngineError && err.status < 500) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    next(err);
  });

  return router;
}
