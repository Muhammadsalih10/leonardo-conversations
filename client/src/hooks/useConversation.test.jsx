import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../services/ApiError.js';
import { createMockApi } from '../services/mockApi.js';
import { friendlyMessage, useConversation } from './useConversation.js';

/** In-memory Storage stand-in. */
function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => {
      data[k] = String(v);
    },
    data,
  };
}

const setup = (api, storage = memoryStorage()) =>
  renderHook(() => useConversation({ api, storage, minReplyDelay: 0 }));

describe('useConversation', () => {
  it('starts a conversation and remembers the session id (FR 4.1)', async () => {
    const storage = memoryStorage();
    const { result } = setup(createMockApi({ latency: 0, storage: null }), storage);
    await act(() => result.current.start());
    expect(result.current.status).toBe('ready');
    expect(result.current.view.history.length).toBeGreaterThan(0);
    expect(storage.data['leonardo-session-id']).toBe(result.current.view.sessionId);
  });

  it('resumes a saved session instead of starting a new one', async () => {
    const api = createMockApi({ latency: 0, storage: null });
    const first = await api.startConversation();
    await api.sendChoice(first.sessionId, 'ask-mirror');
    const spyStart = vi.spyOn(api, 'startConversation');
    const { result } = setup(api, memoryStorage({ 'leonardo-session-id': first.sessionId }));
    await act(() => result.current.start());
    expect(spyStart).not.toHaveBeenCalled();
    expect(result.current.view.sessionId).toBe(first.sessionId);
  });

  it('starts a new session when the saved one has expired (404)', async () => {
    const api = createMockApi({ latency: 0, storage: null });
    const { result } = setup(api, memoryStorage({ 'leonardo-session-id': 'old-id' }));
    await act(() => result.current.start());
    expect(result.current.status).toBe('ready');
    expect(result.current.view.sessionId).not.toBe('old-id');
  });

  it('sends a choice and updates the view', async () => {
    const { result } = setup(createMockApi({ latency: 0, storage: null }));
    await act(() => result.current.start());
    await act(() => result.current.choose('ask-duke', 'text'));
    expect(result.current.view.trust.value).toBe(1);
  });

  it('keeps the conversation and shows an error when a request fails, then retries (NFR 6.2)', async () => {
    const api = createMockApi({ latency: 0, storage: null });
    const { result } = setup(api);
    await act(() => result.current.start());
    const before = result.current.view;

    const realSend = api.sendChoice;
    api.sendChoice = vi
      .fn()
      .mockRejectedValueOnce(new ApiError('down', 0))
      .mockImplementation(realSend);

    await act(() => result.current.choose('ask-mirror', 'Mirror?'));
    expect(result.current.error).toMatch(/stepped away/i);
    expect(result.current.view).toBe(before);

    await act(() => result.current.retry());
    expect(result.current.error).toBeNull();
    expect(result.current.view.notebook.entries.some((e) => e.id === 'mirror')).toBe(true);
  });

  it('shows the user message and waiting state while a reply is pending', async () => {
    const api = createMockApi({ latency: 0, storage: null });
    const { result } = setup(api);
    await act(() => result.current.start());
    let resolve;
    api.sendChoice = vi.fn(() => new Promise((r) => (resolve = r)));
    act(() => {
      result.current.choose('ask-mirror', 'Is it true?');
    });
    expect(result.current.isWaiting).toBe(true);
    expect(result.current.pendingText).toBe('Is it true?');
    await act(async () => resolve(result.current.view));
    await waitFor(() => expect(result.current.isWaiting).toBe(false));
    expect(result.current.pendingText).toBeNull();
  });

  it('ignores a second click while a request is in flight', async () => {
    const api = createMockApi({ latency: 0, storage: null });
    const { result } = setup(api);
    await act(() => result.current.start());
    const spy = vi.spyOn(api, 'sendChoice');
    await act(async () => {
      result.current.choose('ask-mirror', 'a');
      result.current.choose('ask-mirror', 'a');
    });
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('turns errors into friendly messages without technical detail', () => {
    expect(friendlyMessage(new ApiError('x', 0))).toMatch(/stepped away/i);
    expect(friendlyMessage(new ApiError('x', 429))).toMatch(/moment/i);
    expect(friendlyMessage(new ApiError('That choice is locked', 409))).toBe(
      'That choice is locked',
    );
    expect(friendlyMessage(new Error('TypeError: x is undefined'))).toMatch(
      /something went wrong/i,
    );
  });
});
