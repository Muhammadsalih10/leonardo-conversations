/**
 * In-browser mock of the Express API, following docs/api.md exactly.
 * Lets the frontend be built and demoed before the backend exists.
 * Swap to the real server with VITE_USE_MOCK=false — no component changes needed.
 */
import { ApiError } from './ApiError.js';
import {
  ENDINGS,
  FALLBACK_REPLY,
  NODES,
  NOTEBOOK,
  QUESTION_RULES,
  START_TRUST,
} from './mockConversation.js';

const MAX_TRUST = 5;
const STORAGE_KEY = 'leonardo-mock-sessions';

/**
 * Turns a trust number into the word shown beside the trust dots.
 * @param {number} value - Trust from 0 to 5.
 * @returns {string} The label.
 */
export function trustLabel(value) {
  if (value <= 1) return 'Wary';
  if (value === 2) return 'Neutral';
  if (value === 3) return 'Warm';
  return 'Trusting';
}

/**
 * Creates a mock API client. Each instance has its own sessions.
 * @param {object} [options] - Options.
 * @param {number} [options.latency] - Fake network delay in ms (0 in tests).
 * @param {Storage | null} [options.storage] - Where to keep sessions so a page refresh can resume.
 * @returns {import('./api.js').ConversationApi} A client with the same methods as the real one.
 */
export function createMockApi({ latency = 450, storage = safeLocalStorage() } = {}) {
  const sessions = loadSessions(storage);

  const wait = () => new Promise((resolve) => setTimeout(resolve, latency));

  /** @param {string} id - Session id. @returns {object} The session. */
  function getSession(id) {
    const session = sessions[id];
    if (!session) throw new ApiError('Conversation not found', 404);
    return session;
  }

  /** @param {object} session - Session to save. */
  function save(session) {
    sessions[session.id] = session;
    if (storage) {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(sessions));
      } catch {
        // Storage full or blocked: resume just won't work, which is acceptable for a mock.
      }
    }
  }

  /**
   * Moves the session to a node: adds Leonardo's line and any notebook entry.
   * @param {object} session - The session.
   * @param {string} nodeId - Target node id.
   */
  function enterNode(session, nodeId) {
    const node = NODES[nodeId];
    session.nodeId = nodeId;
    session.newEntries = [];
    addMessage(session, 'leonardo', node.text);
    if (node.unlocks && !session.notebook.includes(node.unlocks)) {
      session.notebook.push(node.unlocks);
      session.newEntries.push(node.unlocks);
      addMessage(session, 'system', `New notebook entry: ${NOTEBOOK[node.unlocks].title}`);
    }
    if (node.ending) session.endingsFound = [...new Set([...session.endingsFound, node.ending.id])];
  }

  /** Adds one message to the history. */
  function addMessage(session, speaker, text) {
    session.counter += 1;
    session.history.push({ id: `m${session.counter}`, speaker, text });
  }

  /**
   * Builds the ConversationView the API returns (see docs/api.md).
   * @param {object} session - The session.
   * @returns {object} The view.
   */
  function view(session) {
    const node = NODES[session.nodeId];
    const endingMeta = node.ending && ENDINGS.find((e) => e.id === node.ending.id);
    return structuredClone({
      sessionId: session.id,
      history: session.history,
      choices: (node.choices ?? []).map((c) => {
        const locked = c.minTrust !== undefined && session.trust < c.minTrust;
        return locked
          ? { id: c.id, text: c.text, locked: true, lockedReason: 'Earn more trust to ask this' }
          : { id: c.id, text: c.text, locked: false };
      }),
      mood: node.mood,
      trust: { value: session.trust, max: MAX_TRUST, label: trustLabel(session.trust) },
      notebook: {
        total: Object.keys(NOTEBOOK).length,
        entries: session.notebook.map((id) => ({
          ...NOTEBOOK[id],
          isNew: session.newEntries.includes(id),
        })),
      },
      acceptsQuestions: !node.ending,
      ending: node.ending
        ? {
            id: node.ending.id,
            title: endingMeta.title,
            description: node.ending.description,
            keyChoices: session.choicesMade.slice(-3),
          }
        : null,
      endings: ENDINGS.map((e) => ({ ...e, found: session.endingsFound.includes(e.id) })),
    });
  }

  /**
   * Applies a choice to the session, as the real engine would.
   * @param {object} session - The session.
   * @param {object} choice - The choice from the current node.
   */
  function applyChoice(session, choice) {
    session.trust = Math.max(0, Math.min(MAX_TRUST, session.trust + (choice.trust ?? 0)));
    session.choicesMade.push(choice.text);
    enterNode(session, choice.next);
  }

  /** Creates a fresh session state, keeping endings already found. */
  function freshSession(id, endingsFound = []) {
    const session = {
      id,
      nodeId: 'start',
      trust: START_TRUST,
      history: [],
      notebook: [],
      newEntries: [],
      choicesMade: [],
      endingsFound,
      counter: 0,
    };
    enterNode(session, 'start');
    return session;
  }

  return {
    async startConversation() {
      await wait();
      const session = freshSession(crypto.randomUUID());
      save(session);
      return view(session);
    },

    async getConversation(sessionId) {
      await wait();
      return view(getSession(sessionId));
    },

    async sendChoice(sessionId, choiceId) {
      await wait();
      const session = getSession(sessionId);
      const choice = NODES[session.nodeId].choices?.find((c) => c.id === choiceId);
      if (!choice) throw new ApiError('That choice is not available', 409);
      if (choice.minTrust !== undefined && session.trust < choice.minTrust) {
        throw new ApiError('That choice is locked', 409);
      }
      addMessage(session, 'user', choice.text);
      applyChoice(session, choice);
      save(session);
      return view(session);
    },

    async askQuestion(sessionId, text) {
      await wait();
      const trimmed = typeof text === 'string' ? text.trim() : '';
      if (trimmed.length === 0 || trimmed.length > 300) {
        throw new ApiError('Questions must be 1–300 characters', 400);
      }
      const session = getSession(sessionId);
      addMessage(session, 'user', trimmed);
      const lower = trimmed.toLowerCase();
      const available = NODES[session.nodeId].choices ?? [];
      const match = QUESTION_RULES.find((rule) => rule.keywords.some((k) => lower.includes(k)));
      const choice = match && available.find((c) => c.id === match.choiceId);
      if (choice && !(choice.minTrust !== undefined && session.trust < choice.minTrust)) {
        applyChoice(session, choice);
      } else {
        session.newEntries = [];
        addMessage(session, 'leonardo', FALLBACK_REPLY);
      }
      save(session);
      return view(session);
    },

    async restartConversation(sessionId) {
      await wait();
      const old = getSession(sessionId);
      const session = freshSession(sessionId, old.endingsFound);
      save(session);
      return view(session);
    },
  };
}

/** @returns {Storage | null} localStorage if available, else null. */
function safeLocalStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** @param {Storage | null} storage - Storage. @returns {Record<string, object>} Saved sessions. */
function loadSessions(storage) {
  if (!storage) return {};
  try {
    return JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}
