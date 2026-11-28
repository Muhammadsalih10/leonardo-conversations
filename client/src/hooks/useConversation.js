import { useCallback, useRef, useState } from 'react';
import { api as defaultApi } from '../services/api.js';

const SESSION_KEY = 'leonardo-session-id';

/**
 * @typedef {object} ConversationState
 * @property {'idle' | 'loading' | 'ready' | 'error'} status - 'loading' only while the first view loads.
 * @property {object | null} view - The latest ConversationView from the API (docs/api.md).
 * @property {string | null} error - A friendly error message to show, if any.
 * @property {boolean} isWaiting - True while waiting for Leonardo's reply (shows the typing indicator).
 * @property {string | null} pendingText - The user's message shown straight away while waiting.
 * @property {() => Promise<void>} start - Starts or resumes a conversation.
 * @property {(choiceId: string, text: string) => Promise<void>} choose - Sends a choice.
 * @property {(text: string) => Promise<void>} ask - Sends a free-text question.
 * @property {() => Promise<void>} restart - Restarts from the beginning.
 * @property {() => Promise<void>} retry - Repeats the action that failed.
 */

/**
 * Owns all conversation state for the UI and talks to the API.
 * Components stay simple: they render `view` and call these actions.
 *
 * - Resumes the previous session after a page refresh (FR 4.1).
 * - Shows the user's message and a typing indicator immediately (FR 3.3).
 * - Keeps the conversation on screen if a request fails, and offers retry (FR 3.5, NFR 6.2).
 * @param {object} [options] - Options.
 * @param {import('../services/api.js').ConversationApi} [options.api] - API client (injected in tests).
 * @param {number} [options.minReplyDelay] - Minimum ms the typing indicator shows, so replies feel natural. 0 disables.
 * @param {Storage | null} [options.storage] - Where to remember the session id.
 * @returns {ConversationState} State and actions.
 */
export function useConversation({
  api = defaultApi,
  minReplyDelay = 700,
  storage = safeLocalStorage(),
} = {}) {
  const [status, setStatus] = useState('idle');
  const [view, setView] = useState(null);
  const [error, setError] = useState(null);
  const [isWaiting, setIsWaiting] = useState(false);
  const [pendingText, setPendingText] = useState(null);
  const lastAction = useRef(null);
  const busy = useRef(false);

  /** Stores the session id so a refresh can resume. */
  const remember = useCallback(
    (nextView) => {
      try {
        storage?.setItem(SESSION_KEY, nextView.sessionId);
      } catch {
        // Ignore: resume is a nice-to-have.
      }
    },
    [storage],
  );

  /**
   * Runs one API call with shared loading, delay and error handling.
   * @param {() => Promise<object>} call - The API call.
   * @param {string | null} userText - Text to show as the user's message while waiting.
   */
  const run = useCallback(
    async (call, userText) => {
      if (busy.current) return; // Ignore double clicks while a request is in flight.
      busy.current = true;
      lastAction.current = { call, userText };
      setError(null);
      setPendingText(userText);
      setIsWaiting(true);
      try {
        const [nextView] = await Promise.all([call(), delay(minReplyDelay)]);
        setView(nextView);
        remember(nextView);
        setStatus('ready');
        lastAction.current = null;
      } catch (err) {
        setError(friendlyMessage(err));
        setStatus((s) => (s === 'loading' ? 'error' : s));
      } finally {
        setPendingText(null);
        setIsWaiting(false);
        busy.current = false;
      }
    },
    [minReplyDelay, remember],
  );

  const start = useCallback(async () => {
    setStatus('loading');
    let savedId = null;
    try {
      savedId = storage?.getItem(SESSION_KEY) ?? null;
    } catch {
      savedId = null;
    }
    await run(async () => {
      if (savedId) {
        try {
          return await api.getConversation(savedId);
        } catch (err) {
          if (err?.status !== 404) throw err;
          // The old session expired: fall through and start a new one.
        }
      }
      return api.startConversation();
    }, null);
  }, [api, run, storage]);

  const choose = useCallback(
    (choiceId, text) => run(() => api.sendChoice(view.sessionId, choiceId), text),
    [api, run, view],
  );

  const ask = useCallback(
    (text) => run(() => api.askQuestion(view.sessionId, text), text),
    [api, run, view],
  );

  const restart = useCallback(
    () => run(() => api.restartConversation(view.sessionId), null),
    [api, run, view],
  );

  const retry = useCallback(async () => {
    if (!lastAction.current) return;
    if (status === 'error') setStatus('loading');
    const { call, userText } = lastAction.current;
    await run(call, userText);
  }, [run, status]);

  return { status, view, error, isWaiting, pendingText, start, choose, ask, restart, retry };
}

/**
 * Converts an error into a message suitable for users (never a stack trace).
 * @param {any} err - The error thrown by the API client.
 * @returns {string} A friendly message.
 */
export function friendlyMessage(err) {
  if (err?.status === 0) return 'Leonardo stepped away. Check your connection and try again.';
  if (err?.status === 429)
    return 'Leonardo needs a moment. Please wait a few seconds and try again.';
  if (err?.status >= 400 && err?.status < 500) return err.message;
  return 'Something went wrong in the workshop. Please try again.';
}

/** @param {number} ms - Milliseconds. @returns {Promise<void>} Resolves after ms. */
function delay(ms) {
  return ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();
}

/** @returns {Storage | null} localStorage if available. */
function safeLocalStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
