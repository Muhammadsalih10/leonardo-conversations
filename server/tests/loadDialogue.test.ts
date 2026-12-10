import { describe, expect, it } from 'vitest';
import { DialogueError, loadDialogue, validateDialogue } from '../src/engine/loadDialogue.js';

/** Smallest valid dialogue that is copied and broken in each negative test. */
function tinyDialogue() {
  return {
    startTrust: 2,
    nodes: {
      start: {
        text: 'Hello',
        mood: 'neutral',
        choices: [{ id: 'go', text: 'Go', next: 'end' }],
      },
      end: {
        text: 'Bye',
        mood: 'pleased',
        unlocks: ['F1'],
        ending: { id: 'bye', title: 'Bye', description: 'The end.' },
      },
    },
    notebook: {
      F1: { title: 'A fact', summary: 'Summary', source: { label: 'Source', url: '' } },
    },
  };
}

describe('validateDialogue (FR 1.2)', () => {
  it('accepts a valid dialogue', () => {
    expect(() => validateDialogue(tinyDialogue())).not.toThrow();
  });

  it('accepts the real Leonardo dialogue file', () => {
    const url = new URL('../src/data/leonardo.json', import.meta.url);
    expect(() => loadDialogue(url)).not.toThrow();
  });

  it('rejects a choice that points to a missing node', () => {
    const d = tinyDialogue();
    d.nodes.start.choices[0].next = 'nowhere';
    expect(() => validateDialogue(d)).toThrow(/missing node "nowhere"/);
  });

  it('rejects a node with no text', () => {
    const d = tinyDialogue();
    d.nodes.start.text = '';
    expect(() => validateDialogue(d)).toThrow(/has no text/);
  });

  it('rejects a dead end (no choices and not an ending)', () => {
    const d = tinyDialogue();
    d.nodes.start.choices = [];
    expect(() => validateDialogue(d)).toThrow(/dead end/);
  });

  it('rejects an unlock of a notebook entry that does not exist', () => {
    const d = tinyDialogue();
    d.nodes.end.unlocks = ['F99'];
    expect(() => validateDialogue(d)).toThrow(/missing notebook entry "F99"/);
  });

  it('rejects a notebook entry without a source (FR 5.2)', () => {
    const d = tinyDialogue();
    d.notebook.F1.source.label = '';
    expect(() => validateDialogue(d)).toThrow(/no source/);
  });

  it('lists every problem at once, not just the first', () => {
    const d = tinyDialogue();
    d.nodes.start.text = '';
    d.nodes.start.choices[0].next = 'nowhere';
    try {
      validateDialogue(d);
      expect.fail('should have thrown');
    } catch (err) {
      expect(err).toBeInstanceOf(DialogueError);
      expect((err as DialogueError).problems).toHaveLength(2);
    }
  });

  it('gives a clear error for a file that is not JSON', () => {
    const url = new URL('./does-not-exist.json', import.meta.url);
    expect(() => loadDialogue(url)).toThrow(DialogueError);
  });
});
