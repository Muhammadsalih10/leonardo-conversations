/**
 * The conversation engine (FR 1.3).
 *
 * Every function here is pure: it takes the dialogue and a session and returns a
 * new session or a view. It doesn't touches Express, HTTP or storage, so it can be
 * unit-tested on its own and the routes stay thin.
 */
import { MAX_TRUST } from './types.js';
import type {
  Choice,
  ConversationView,
  Dialogue,
  DialogueNode,
  Session,
  Speaker,
} from './types.js';

/** Stops a badly written set of router nodes looping forever. */
const MAX_ROUTE_HOPS = 10;

/**
 * Thrown when the user asks for something the engine cannot do. The routes turn
 * `status` into the HTTP status code (FR 1.5).
 */
export class EngineError extends Error {
  /**
   * Creates the error.
   * @param {string} message - Safe message to send to the client.
   * @param {number} status - HTTP status the route should use.
   */
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'EngineError';
  }
}

/**
 * Turns a trust number into the word shown beside the trust dots (NFR 2.1).
 * Same wording as the frontend mock, so nothing changes when we switch over.
 * @param {number} value - Trust from 0 to 5.
 * @returns {string} The label.
 */
export function trustLabel(value: number): string {
  if (value <= 1) return 'Wary';
  if (value === 2) return 'Neutral';
  if (value === 3) return 'Warm';
  return 'Trusting';
}

/**
 * Keeps trust between 0 and MAX_TRUST.
 * @param {number} value - Any number.
 * @returns {number} The clamped value.
 */
export function clampTrust(value: number): number {
  return Math.max(0, Math.min(MAX_TRUST, value));
}

/**
 * Says whether a choice is locked for the current trust (FR 2.2).
 * @param {Choice} choice - The choice.
 * @param {number} trust - Current trust.
 * @returns {boolean} Checks true/false if the user cannot pick it yet.
 */
export function isLocked(choice: Choice, trust: number): boolean {
  return choice.minTrust !== undefined && trust < choice.minTrust;
}

/**
 * Returns a copy of the session with one message added to the history.
 * @param {Session} s - The session.
 * @param {Speaker} speaker - Who is speaking.
 * @param {string} text - The line.
 * @returns {Session} The new session.
 */
export function addMessage(s: Session, speaker: Speaker, text: string): Session {
  const messageCount = s.messageCount + 1;
  return {
    ...s,
    messageCount,
    history: [...s.history, { id: `m${messageCount}`, speaker, text }],
  };
}

/**
 * Picks the first route of a router node whose conditions all match.
 * @param {DialogueNode} node - A node with `routes`.
 * @param {Session} s - The session.
 * @returns {string} The id of the node to go to.
 * @throws {EngineError} If no route matches (a content bug).
 */
function pickRoute(node: DialogueNode, s: Session): string {
  const route = node.routes!.find(
    (r) =>
      (r.minTrust === undefined || s.trust >= r.minTrust) &&
      (r.maxTrust === undefined || s.trust <= r.maxTrust) &&
      (r.visited ?? []).every((id) => s.visited.includes(id)),
  );
  if (!route) throw new EngineError('No route matched; check the dialogue file', 500);
  return route.next;
}

/**
 * Moves the session to a node: follows any router nodes, adds Leonardo's line,
 * unlocks notebook entries and records endings.
 * @param {Dialogue} dialogue - The dialogue data.
 * @param {Session} session - The session before the move.
 * @param {string} nodeId - The node to enter.
 * @returns {Session} The session after the move.
 */
export function enterNode(dialogue: Dialogue, session: Session, nodeId: string): Session {
  let s: Session = { ...session, newEntries: [] };
  let id = nodeId;

  for (let hops = 0; dialogue.nodes[id]?.routes; hops++) {
    if (hops >= MAX_ROUTE_HOPS) throw new EngineError('Too many route hops', 500);
    s = { ...s, visited: [...s.visited, id] };
    id = pickRoute(dialogue.nodes[id], s);
  }

  const node = dialogue.nodes[id];
  if (!node) throw new EngineError(`Unknown node "${id}"`, 500);

  s = { ...s, nodeId: id, visited: s.visited.includes(id) ? s.visited : [...s.visited, id] };
  s = addMessage(s, 'leonardo', node.text ?? '');

  for (const entryId of node.unlocks ?? []) {
    if (s.notebook.includes(entryId)) continue;
    s = { ...s, notebook: [...s.notebook, entryId], newEntries: [...s.newEntries, entryId] };
    s = addMessage(s, 'system', `New notebook entry: ${dialogue.notebook[entryId].title}`);
  }

  if (node.ending && !s.endingsFound.includes(node.ending.id)) {
    s = { ...s, endingsFound: [...s.endingsFound, node.ending.id] };
  }
  return s;
}

/**
 * Creates a new session at the start node (FR 1.4).
 * @param {Dialogue} dialogue - The dialogue data.
 * @param {string} id - The new session id.
 * @param {string[]} [endingsFound] - Endings to keep from an earlier run (used by restart).
 * @returns {Session} The new session.
 */
export function createSession(
  dialogue: Dialogue,
  id: string,
  endingsFound: string[] = [],
): Session {
  const blank: Session = {
    id,
    nodeId: 'start',
    trust: clampTrust(dialogue.startTrust),
    visited: [],
    history: [],
    notebook: [],
    newEntries: [],
    choicesMade: [],
    endingsFound: [...endingsFound],
    messageCount: 0,
  };
  return enterNode(dialogue, blank, 'start');
}

/**
 * Applies the user's choice (FR 1.3, 1.5, 2.1).
 * Rejects choices that are not at this node or are still locked, and in that case
 * the session is not changed at all.
 * @param {Dialogue} dialogue - The dialogue data.
 * @param {Session} session - The current session.
 * @param {string} choiceId - The id the client sent.
 * @param {string} [userText] - What to show as the user's line; defaults to the choice text.
 *   Used when a typed question was matched to this choice (FR 6.1).
 * @returns {Session} The new session.
 * @throws {EngineError} 409 if the choice is not available right now.
 */
export function applyChoice(
  dialogue: Dialogue,
  session: Session,
  choiceId: string,
  userText?: string,
): Session {
  const node = dialogue.nodes[session.nodeId];
  const choice = node.choices?.find((c) => c.id === choiceId);
  if (!choice) throw new EngineError('That choice is not available', 409);
  if (isLocked(choice, session.trust)) throw new EngineError('That choice is locked', 409);

  let s = addMessage(session, 'user', userText ?? choice.text);
  s = {
    ...s,
    trust: clampTrust(s.trust + (choice.trust ?? 0)),
    choicesMade: [...s.choicesMade, choice.text],
  };
  return enterNode(dialogue, s, choice.next);
}

/**
 * Lists every ending in the dialogue, once each, in file order.
 * @param {Dialogue} dialogue - The dialogue data.
 * @returns {{id: string, title: string}[]} The endings.
 */
export function listEndings(dialogue: Dialogue): { id: string; title: string }[] {
  const seen = new Map<string, string>();
  for (const node of Object.values(dialogue.nodes)) {
    if (node.ending && !seen.has(node.ending.id)) seen.set(node.ending.id, node.ending.title);
  }
  return [...seen].map(([id, title]) => ({ id, title }));
}

/**
 * Builds the ConversationView the API returns (docs/api.md).
 * This is the only place the session is turned into the public shape, so the
 * client never sees internal fields like `visited`.
 * @param {Dialogue} dialogue - The dialogue data.
 * @param {Session} s - The session.
 * @returns {ConversationView} The view.
 */
export function toView(dialogue: Dialogue, s: Session): ConversationView {
  const node = dialogue.nodes[s.nodeId];
  return {
    sessionId: s.id,
    history: s.history.map((m) => ({ ...m })),
    choices: (node.choices ?? []).map((c) =>
      isLocked(c, s.trust)
        ? { id: c.id, text: c.text, locked: true, lockedReason: 'Earn more trust to ask this' }
        : { id: c.id, text: c.text, locked: false },
    ),
    mood: node.mood ?? 'neutral',
    trust: { value: s.trust, max: MAX_TRUST, label: trustLabel(s.trust) },
    notebook: {
      total: Object.keys(dialogue.notebook).length,
      entries: s.notebook.map((id) => ({
        id,
        ...dialogue.notebook[id],
        isNew: s.newEntries.includes(id),
      })),
    },
    acceptsQuestions: !node.ending,
    ending: node.ending ? { ...node.ending, keyChoices: s.choicesMade.slice(-3) } : null,
    endings: listEndings(dialogue).map((e) => ({ ...e, found: s.endingsFound.includes(e.id) })),
  };
}
