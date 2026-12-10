import { describe, expect, it } from 'vitest';
import {
  applyChoice,
  clampTrust,
  createSession,
  EngineError,
  toView,
  trustLabel,
} from '../src/engine/engine.js';
import { loadDialogue } from '../src/engine/loadDialogue.js';
import type { Session } from '../src/engine/types.js';

const dialogue = loadDialogue(new URL('../src/data/leonardo.json', import.meta.url));

/**
 * Plays a list of choice ids from a new session.
 * @param {string[]} choiceIds - Choices in order.
 * @param {Session} [from] - Session to start from.
 * @returns {Session} The session at the end.
 */
function play(choiceIds: string[], from?: Session): Session {
  return choiceIds.reduce(
    (s, id) => applyChoice(dialogue, s, id),
    from ?? createSession(dialogue, 'test'),
  );
}

describe('trust helpers', () => {
  it('clamps trust to 0–5 (boundary values, SE Week 11)', () => {
    expect(clampTrust(-1)).toBe(0);
    expect(clampTrust(0)).toBe(0);
    expect(clampTrust(5)).toBe(5);
    expect(clampTrust(6)).toBe(5);
  });

  it('labels trust levels', () => {
    expect(trustLabel(1)).toBe('Wary');
    expect(trustLabel(2)).toBe('Neutral');
    expect(trustLabel(3)).toBe('Warm');
    expect(trustLabel(5)).toBe('Trusting');
  });
});

describe('createSession (FR 1.4)', () => {
  it('starts at the start node with Leonardo greeting the user', () => {
    const s = createSession(dialogue, 'abc');
    expect(s.nodeId).toBe('start');
    expect(s.trust).toBe(dialogue.startTrust);
    expect(s.history[0]).toMatchObject({ speaker: 'leonardo', text: dialogue.nodes.start.text });
  });
});

describe('applyChoice (FR 1.3, 2.1)', () => {
  it('moves to the next node and records the user line', () => {
    const s = play(['start-admire']);
    expect(s.nodeId).toBe('hub');
    expect(s.history.some((m) => m.speaker === 'user')).toBe(true);
  });

  it('changes trust by the amount in the JSON', () => {
    expect(play(['start-admire']).trust).toBe(dialogue.startTrust + 1);
    expect(play(['start-duke']).trust).toBe(dialogue.startTrust - 1);
  });

  it('does not change the original session (pure function)', () => {
    const before = createSession(dialogue, 'x');
    const copy = structuredClone(before);
    applyChoice(dialogue, before, 'start-admire');
    expect(before).toEqual(copy);
  });
});

describe('invalid and locked choices (FR 1.5, 2.2)', () => {
  it('rejects a choice id that is not at this node with 409', () => {
    const s = createSession(dialogue, 'x');
    expect(() => applyChoice(dialogue, s, 'made-up')).toThrow(EngineError);
    try {
      applyChoice(dialogue, s, 'made-up');
    } catch (err) {
      expect((err as EngineError).status).toBe(409);
    }
  });

  it('shows a high-trust choice as locked when trust is too low', () => {
    const s = play(['start-curious']); // trust stays at 2
    const view = toView(dialogue, s);
    const notebooks = view.choices.find((c) => c.id === 'hub-notebooks');
    expect(notebooks?.locked).toBe(true);
    expect(() => applyChoice(dialogue, s, 'hub-notebooks')).toThrow(/locked/);
  });

  it('unlocks the same choice once trust is high enough', () => {
    const s = play(['start-admire']); // trust 3
    const view = toView(dialogue, s);
    expect(view.choices.find((c) => c.id === 'hub-notebooks')?.locked).toBe(false);
  });
});

describe('notebook (FR 5.1)', () => {
  it('adds an entry once, and marks it new only on that move', () => {
    const s1 = play(['start-admire', 'hub-horse']); // horse-1 unlocks F6
    const v1 = toView(dialogue, s1);
    expect(v1.notebook.entries.find((e) => e.id === 'F6')?.isNew).toBe(true);
    expect(s1.history.some((m) => m.speaker === 'system')).toBe(true);

    // Go back to the hub: F6 is still there but no longer new.
    const back = dialogue.nodes['horse-1'].choices![0].id;
    const s2 = play([back], s1);
    expect(s2.notebook.filter((id) => id === 'F6')).toHaveLength(1);
    expect(toView(dialogue, s2).notebook.entries.find((e) => e.id === 'F6')?.isNew).toBe(false);
  });
});

describe('endings (FR 2.3)', () => {
  it('very low trust leads to "Shown the Door"', () => {
    let s = createSession(dialogue, 'x');
    s = { ...s, trust: 0 };
    s = applyChoice(dialogue, play(['start-curious'], s), 'hub-leave');
    expect(s.nodeId).toBe('end-door');
    expect(toView(dialogue, s).ending?.id).toBe('door');
  });

  it('leaving with ordinary trust leads to "The Duke\'s Messenger"', () => {
    const s = play(['start-curious', 'hub-leave']);
    expect(s.nodeId).toBe('end-messenger');
  });

  it('the ending view lists every ending with found flags', () => {
    const s = play(['start-curious', 'hub-leave']);
    const view = toView(dialogue, s);
    expect(view.endings.length).toBeGreaterThanOrEqual(3);
    expect(view.endings.find((e) => e.id === 'messenger')?.found).toBe(true);
    expect(view.acceptsQuestions).toBe(false);
    expect(view.choices).toEqual([]);
  });

  it('keeps found endings when a new session is created for a restart (FR 3.6)', () => {
    const s = createSession(dialogue, 'x', ['door']);
    expect(toView(dialogue, s).endings.find((e) => e.id === 'door')?.found).toBe(true);
    expect(s.nodeId).toBe('start');
  });
});