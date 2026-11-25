import { describe, expect, it } from 'vitest';
import { createMockApi, trustLabel } from './mockApi.js';

const newApi = () => createMockApi({ latency: 0, storage: null });

describe('mock API (follows docs/api.md)', () => {
  it('starts a conversation with Leonardo speaking first', async () => {
    const view = await newApi().startConversation();
    expect(view.sessionId).toBeTruthy();
    expect(view.history[0]).toMatchObject({ speaker: 'leonardo' });
    expect(view.trust).toEqual({ value: 2, max: 5, label: 'Neutral' });
    expect(view.ending).toBeNull();
    expect(view.acceptsQuestions).toBe(true);
  });

  it('shows locked choices but marks them locked', async () => {
    const view = await newApi().startConversation();
    const flying = view.choices.find((c) => c.id === 'ask-flying');
    expect(flying.locked).toBe(true);
    expect(flying.lockedReason).toBeTruthy();
  });

  it('a choice adds the user message, changes trust and moves on', async () => {
    const api = newApi();
    const { sessionId } = await api.startConversation();
    const view = await api.sendChoice(sessionId, 'ask-duke');
    expect(view.trust.value).toBe(1);
    expect(view.mood).toBe('wary');
    expect(view.history.some((m) => m.speaker === 'user')).toBe(true);
  });

  it('unlocks notebook entries and marks them new once', async () => {
    const api = newApi();
    const { sessionId } = await api.startConversation();
    const view = await api.sendChoice(sessionId, 'ask-mirror');
    const mirror = view.notebook.entries.find((e) => e.id === 'mirror');
    expect(mirror.isNew).toBe(true);
    expect(view.history.some((m) => m.speaker === 'system')).toBe(true);
  });

  it('rejects an unknown choice with 409 (FR 1.5)', async () => {
    const api = newApi();
    const { sessionId } = await api.startConversation();
    await expect(api.sendChoice(sessionId, 'nope')).rejects.toMatchObject({ status: 409 });
  });

  it('rejects a locked choice with 409 (FR 2.2)', async () => {
    const api = newApi();
    const { sessionId } = await api.startConversation();
    await expect(api.sendChoice(sessionId, 'ask-flying')).rejects.toMatchObject({ status: 409 });
  });

  it('returns 404 for an unknown session', async () => {
    await expect(newApi().getConversation('missing')).rejects.toMatchObject({ status: 404 });
  });

  it('reaches an ending and records it', async () => {
    const api = newApi();
    const { sessionId } = await api.startConversation();
    await api.sendChoice(sessionId, 'ask-duke');
    const view = await api.sendChoice(sessionId, 'side-duke');
    expect(view.ending).toMatchObject({ id: 'door', title: 'Shown the Door' });
    expect(view.choices).toEqual([]);
    expect(view.acceptsQuestions).toBe(false);
    expect(view.endings.find((e) => e.id === 'door').found).toBe(true);
  });

  it('restart resets trust but keeps endings found', async () => {
    const api = newApi();
    const { sessionId } = await api.startConversation();
    await api.sendChoice(sessionId, 'ask-duke');
    await api.sendChoice(sessionId, 'side-duke');
    const view = await api.restartConversation(sessionId);
    expect(view.ending).toBeNull();
    expect(view.trust.value).toBe(2);
    expect(view.endings.find((e) => e.id === 'door').found).toBe(true);
  });

  it('free-text questions that match a keyword follow that choice', async () => {
    const api = newApi();
    const { sessionId } = await api.startConversation();
    const view = await api.askQuestion(sessionId, 'Why do you write BACKWARDS?');
    expect(view.notebook.entries.some((e) => e.id === 'mirror')).toBe(true);
  });

  it('unmatched questions get an in-character fallback and do not move on', async () => {
    const api = newApi();
    const start = await api.startConversation();
    const view = await api.askQuestion(start.sessionId, 'What is your favourite food?');
    expect(view.history.at(-1).speaker).toBe('leonardo');
    expect(view.choices).toEqual(start.choices);
  });

  it('rejects empty or over-long questions with 400 (NFR 5.4)', async () => {
    const api = newApi();
    const { sessionId } = await api.startConversation();
    await expect(api.askQuestion(sessionId, '   ')).rejects.toMatchObject({ status: 400 });
    await expect(api.askQuestion(sessionId, 'a'.repeat(301))).rejects.toMatchObject({
      status: 400,
    });
  });

  it('labels trust levels', () => {
    expect([0, 1, 2, 3, 4, 5].map(trustLabel)).toEqual([
      'Wary',
      'Wary',
      'Neutral',
      'Warm',
      'Trusting',
      'Trusting',
    ]);
  });
});
