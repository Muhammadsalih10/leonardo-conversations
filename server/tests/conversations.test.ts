import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../src/app.js';

let app: Express;

// A fresh app for every test, so tests don't affect each other.
beforeEach(() => {
  app = createApp();
});

/**
 * Starts a conversation and returns its session id.
 * @returns {Promise<string>} The new session id.
 */
async function start(): Promise<string> {
  const res = await request(app).post('/api/conversations');
  return res.body.sessionId;
}

describe('POST /api/conversations (FR 1.4)', () => {
  it('starts a conversation with 201 and the full ConversationView', async () => {
    const res = await request(app).post('/api/conversations');
    expect(res.status).toBe(201);
    expect(typeof res.body.sessionId).toBe('string');
    expect(res.body.history[0].speaker).toBe('leonardo');
    expect(res.body.choices.length).toBeGreaterThan(0);
    expect(res.body.trust).toMatchObject({ value: 2, max: 5 });
    expect(res.body.ending).toBeNull();
    // Says internal fields are never sent to the client.
    expect(res.body.visited).toBeUndefined();
  });
});

describe('GET /api/conversations/:id (FR 4.1)', () => {
  it('returns the same conversation again, e.g. after a refresh', async () => {
    const id = await start();
    const res = await request(app).get(`/api/conversations/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.sessionId).toBe(id);
  });

  it('returns 404 JSON for an unknown session', async () => {
    const res = await request(app).get('/api/conversations/not-a-real-id');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Conversation not found' });
  });
});

describe('POST /api/conversations/:id/choices (FR 1.5, 2.1)', () => {
  it('applies a valid choice and changes trust', async () => {
    const id = await start();
    const res = await request(app)
      .post(`/api/conversations/${id}/choices`)
      .send({ choiceId: 'start-admire' });
    expect(res.status).toBe(200);
    expect(res.body.trust.value).toBe(3);
    expect(res.body.history.some((m: { speaker: string }) => m.speaker === 'user')).toBe(true);
  });

  it('rejects a choice that is not available with 409 and leaves the state unchanged', async () => {
    const id = await start();
    const before = await request(app).get(`/api/conversations/${id}`);
    const res = await request(app)
      .post(`/api/conversations/${id}/choices`)
      .send({ choiceId: 'made-up-choice' });
    expect(res.status).toBe(409);
    expect(res.body.error).toBeDefined();
    const after = await request(app).get(`/api/conversations/${id}`);
    expect(after.body).toEqual(before.body);
  });

  it('rejects a locked choice with 409', async () => {
    const id = await start();
    await request(app).post(`/api/conversations/${id}/choices`).send({ choiceId: 'start-curious' });
    const res = await request(app)
      .post(`/api/conversations/${id}/choices`)
      .send({ choiceId: 'hub-notebooks' }); // needs trust 3, user has 2
    expect(res.status).toBe(409);
  });

  it.each([
    ['missing choiceId', {}],
    ['a number instead of a string', { choiceId: 123 }],
    ['an empty string', { choiceId: '' }],
    ['a string over 100 characters', { choiceId: 'x'.repeat(101) }],
  ])('rejects %s with 400 (NFR 5.1)', async (_name, body) => {
    const id = await start();
    const res = await request(app).post(`/api/conversations/${id}/choices`).send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('rejects broken JSON with 400 and no stack trace (NFR 6.1)', async () => {
    const id = await start();
    const res = await request(app)
      .post(`/api/conversations/${id}/choices`)
      .set('Content-Type', 'application/json')
      .send('{"choiceId": ');
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).not.toMatch(/at .*\.(js|ts)/);
  });

  it('returns 404 for a choice on an unknown session', async () => {
    const res = await request(app)
      .post('/api/conversations/nope/choices')
      .send({ choiceId: 'start-admire' });
    expect(res.status).toBe(404);
  });
});

describe('POST /api/conversations/:id/restart (FR 3.6)', () => {
  it('goes back to the start but keeps the endings found', async () => {
    const id = await start();
    await request(app).post(`/api/conversations/${id}/choices`).send({ choiceId: 'start-curious' });
    const ended = await request(app)
      .post(`/api/conversations/${id}/choices`)
      .send({ choiceId: 'hub-leave' });
    expect(ended.body.ending).not.toBeNull();

    const res = await request(app).post(`/api/conversations/${id}/restart`);
    expect(res.status).toBe(200);
    expect(res.body.sessionId).toBe(id);
    expect(res.body.ending).toBeNull();
    expect(res.body.history).toHaveLength(1);
    expect(res.body.endings.some((e: { found: boolean }) => e.found)).toBe(true);
  });

  it('returns 404 for an unknown session', async () => {
    const res = await request(app).post('/api/conversations/nope/restart');
    expect(res.status).toBe(404);
  });
});
