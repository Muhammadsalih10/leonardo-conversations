/**
 * All calls to the Express backend live in this file.
 * Components never call fetch() directly; they use these functions (via hooks),
 * so the API can change in one place.
 */

const BASE_URL = '/api';

/**
 * Sends a request to the backend and returns the parsed JSON body.
 * @param {string} path - Path after /api, e.g. "/health".
 * @param {RequestInit} [options] - Extra fetch options (method, body, headers).
 * @returns {Promise<any>} The parsed JSON response.
 * @throws {Error} If the response status is not 2xx.
 */
export async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`);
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
