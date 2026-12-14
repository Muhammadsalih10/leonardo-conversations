import type { Session } from './types.js';

/**
 * Keeps conversation sessions in memory, indexed by session id (FR 1.4, FR 4.1).
 *
 * The routes only talk to this small interface, so the storage could later be
 * swapped for a database without touching the engine or the routes.
 * Sessions are lost when the server restarts.
 */
export class SessionStore {
  private readonly sessions = new Map<string, Session>();

  /**
   * Creates a store.
   * @param {number} maxSessions - Oldest sessions are dropped above this number,
   *   so a flood of requests cannot take up the server's memory.
   */
  constructor(private readonly maxSessions = 1000) {}

  /**
   * Finds a session.
   * @param {string} id - Session id from the URL.
   * @returns {Session | undefined} The session, or undefined if it does not exist.
   */
  get(id: string): Session | undefined {
    return this.sessions.get(id);
  }

  /**
   * Saves (or replaces) a session.
   * @param {Session} session - The session to keep.
   */
  save(session: Session): void {
    this.sessions.delete(session.id); // re-insert so it counts as the newest
    this.sessions.set(session.id, session);
    if (this.sessions.size > this.maxSessions) {
      const oldest = this.sessions.keys().next().value;
      if (oldest !== undefined) this.sessions.delete(oldest);
    }
  }

  /**
   * Current number of sessions.
   * @returns {number} The count.
   */
  size(): number {
    return this.sessions.size;
  }
}
