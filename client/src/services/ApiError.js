/**
 * Error thrown when the API responds with a non-2xx status or cannot be reached.
 * Shared by the real HTTP client and the mock so the UI handles both the same way.
 */
export class ApiError extends Error {
  /**
   * @param {string} message - Human-readable message.
   * @param {number} status - HTTP status, or 0 when the network failed.
   */
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}
