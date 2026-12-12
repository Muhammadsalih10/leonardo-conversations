import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('rate limiting (NFR 5.2)', () => {
  it('returns 429 JSON once a client goes over the limit', async () => {
    // A tiny limit of 3 per minute so the test is quick.
    const app = createApp('http://localhost:5173', undefined, undefined, 3);

    for (let i = 0; i < 3; i++) {
      const ok = await request(app).get('/api/health');
      expect(ok.status).toBe(200);
    }

    const blocked = await request(app).get('/api/health');
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ error: 'Too many requests, please slow down' });
  });

  it('allows normal use under the default limit of 100 per minute', async () => {
    const app = createApp();
    for (let i = 0; i < 20; i++) {
      const res = await request(app).post('/api/conversations');
      expect(res.status).toBe(201);
    }
  });
});
