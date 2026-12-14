import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createSession, applyChoice } from '../src/engine/engine.js';
import { loadDialogue } from '../src/engine/loadDialogue.js';
import {
  askQuestion,
  FALLBACK_REPLY,
  INTENTS,
  LOCKED_REPLY,
  matchQuestion,
  words,
} from '../src/engine/questions.js';
import { createApp } from '../src/app.js';

const dialogue = loadDialogue(new URL('../src/data/leonardo.json', import.meta.url));

describe('words', () => {
  it('lower-cases and ignores punctuation', () => {
    expect(words('Why do you write BACKWARDS?!')).toEqual([
      'why',
      'do',
      'you',
      'write',
      'backwards',
    ]);
  });
});

describe('INTENTS', () => {
  it('only refers to choices that exist in the dialogue', () => {
    const allChoiceIds = Object.values(dialogue.nodes).flatMap((n) =>
      (n.choices ?? []).map((c) => c.id),
    );
    for (const intent of INTENTS) {
      for (const id of intent.choiceIds) expect(allChoiceIds).toContain(id);
    }
  });
});

describe('matchQuestion (FR 6.1)', () => {
  const hub = dialogue.nodes.hub;

  it.each([
    ['Tell me about that horse statue', 'hub-horse'],
    ['Who is the Duke?', 'hub-duke'],
    ['What are you painting?', 'hub-wall'],
    ['who is that boy', 'hub-salai'],
  ])('maps "%s" to %s', (text, choiceId) => {
    const result = matchQuestion(text, hub, 2);
    expect(result).toMatchObject({ kind: 'choice', choice: { id: choiceId } });
  });

  it('reports a locked match when trust is too low', () => {
    expect(matchQuestion('Can I read your notebooks?', hub, 2).kind).toBe('locked');
  });

  it('matches the same question once trust is high enough', () => {
    const result = matchQuestion('Can I read your notebooks?', hub, 3);
    expect(result).toMatchObject({ kind: 'choice', choice: { id: 'hub-notebooks' } });
  });

  it('only matches choices at the current node', () => {
    // "Birds" is a choice later in the notebooks scene, not at the start.
    expect(matchQuestion('Tell me about birds', dialogue.nodes.start, 5).kind).toBe('none');
  });

  it('returns none for unrelated input', () => {
    expect(matchQuestion('What is the weather like?', hub, 5).kind).toBe('none');
  });
});

describe('askQuestion', () => {
  const atHub = applyChoice(dialogue, createSession(dialogue, 'x'), 'start-curious');

  it('applies the matched choice but shows what the user typed', () => {
    const s = askQuestion(dialogue, atHub, 'Tell me about the horse');
    expect(s.nodeId).toBe('horse-1');
    expect(
      s.history.some((m) => m.speaker === 'user' && m.text === 'Tell me about the horse'),
    ).toBe(true);
  });

  it('answers in character and stays put when nothing matches', () => {
    const s = askQuestion(dialogue, atHub, 'What is the weather like?');
    expect(s.nodeId).toBe('hub');
    expect(s.trust).toBe(atHub.trust);
    expect(s.history.at(-1)).toMatchObject({ speaker: 'leonardo', text: FALLBACK_REPLY });
  });

  it('gives a hint instead of skipping a trust lock', () => {
    const s = askQuestion(dialogue, atHub, 'Show me your notebooks');
    expect(s.nodeId).toBe('hub');
    expect(s.history.at(-1)?.text).toBe(LOCKED_REPLY);
  });

  it('refuses questions after an ending', () => {
    const ended = applyChoice(dialogue, atHub, 'hub-leave');
    expect(() => askQuestion(dialogue, ended, 'Hello?')).toThrow(/ended/);
  });
});

describe('POST /api/conversations/:id/questions', () => {
  it('returns the updated view', async () => {
    const app = createApp();
    const { body } = await request(app).post('/api/conversations');
    const res = await request(app)
      .post(`/api/conversations/${body.sessionId}/questions`)
      .send({ text: 'What a beautiful workshop!' });
    expect(res.status).toBe(200);
    expect(res.body.trust.value).toBe(3); // matched "start-admire", which adds trust
  });

  it('stores HTML as plain text, never as markup (NFR 5.4)', async () => {
    const app = createApp();
    const { body } = await request(app).post('/api/conversations');
    const text = '<script>alert(1)</script>';
    const res = await request(app)
      .post(`/api/conversations/${body.sessionId}/questions`)
      .send({ text });
    expect(res.status).toBe(200);
    expect(res.body.history.some((m: { text: string }) => m.text === text)).toBe(true);
  });

  it.each([
    ['missing text', {}],
    ['only spaces', { text: '   ' }],
    ['over 300 characters', { text: 'a'.repeat(301) }],
  ])('rejects %s with 400', async (_name, payload) => {
    const app = createApp();
    const { body } = await request(app).post('/api/conversations');
    const res = await request(app)
      .post(`/api/conversations/${body.sessionId}/questions`)
      .send(payload);
    expect(res.status).toBe(400);
  });

  it('returns 404 for an unknown session', async () => {
    const res = await request(createApp())
      .post('/api/conversations/nope/questions')
      .send({ text: 'Hi' });
    expect(res.status).toBe(404);
  });
});
