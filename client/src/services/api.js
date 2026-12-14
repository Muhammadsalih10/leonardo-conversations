/**
 * All communication with the Express backend lives in this module.
 * Components never call fetch() directly: they use the `useConversation` hook,
 * which uses the client exported here. See docs/api.md for the contract.
 *
 * While the backend is being built, the app uses an in-browser mock that follows
 * the same contract. Set VITE_USE_MOCK=false (e.g. in client/.env.local) to use
 * the real server.
 */
import { createMockApi } from './mockApi.js';
import { ApiError } from './ApiError.js';

export { ApiError };

const BASE_URL = '/api';

/**
 * @typedef {object} ConversationApi
 * @property {() => Promise<object>} startConversation - Creates a new session.
 * @property {(sessionId: string) => Promise<object>} getConversation - Loads an existing session.
 * @property {(sessionId: string, choiceId: string) => Promise<object>} sendChoice - Submits a choice.
 * @property {(sessionId: string, text: string) => Promise<object>} askQuestion - Submits free text.
 * @property {(sessionId: string) => Promise<object>} restartConversation - Restarts a session.
 */

/**
 * Sends a request to the backend and returns the parsed JSON body.
 * @param {string} path - Path after /api, e.g. "/conversations".
 * @param {RequestInit} [options] - Extra fetch options (method, body).
 * @returns {Promise<any>} The parsed JSON response.
 * @throws {ApiError} If the network fails or the status is not 2xx.
 */
export async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError('Could not reach the server', 0);
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      // Body was not JSON; keep the generic message.
    }
    throw new ApiError(message, res.status);
  }
  return res.json();
}

/**
 * Checks that the backend is running.
 * @returns {Promise<{status: string}>} The health status.
 */
export function getHealth() {
  return request('/health');
}

/**
 * The real HTTP client for the Express API.
 * @type {ConversationApi}
 */
export const httpApi = {
  startConversation: () => request('/conversations', { method: 'POST' }),
  getConversation: (sessionId) => request(`/conversations/${encodeURIComponent(sessionId)}`),
  sendChoice: (sessionId, choiceId) =>
    request(`/conversations/${encodeURIComponent(sessionId)}/choices`, {
      method: 'POST',
      body: JSON.stringify({ choiceId }),
    }),
  askQuestion: (sessionId, text) =>
    request(`/conversations/${encodeURIComponent(sessionId)}/questions`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
  restartConversation: (sessionId) =>
    request(`/conversations/${encodeURIComponent(sessionId)}/restart`, { method: 'POST' }),
};

const useMock = import.meta.env.VITE_USE_MOCK === 'true';

/**
 * The client the app uses: the real server, or the mock if VITE_USE_MOCK=true.
 * @type {ConversationApi}
 */
export const api = useMock ? createMockApi() : httpApi;
