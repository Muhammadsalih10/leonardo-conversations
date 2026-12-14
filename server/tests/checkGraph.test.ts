import { describe, expect, it } from 'vitest';
import { checkGraph, listProblems } from '../src/engine/checkGraph.js';
import { loadDialogue, validateDialogue } from '../src/engine/loadDialogue.js';

/**
 * Builds a small dialogue confirming validation: start → end, plus any extra nodes for a test.
 * @param {object} extra - Extra nodes to add.
 * @param {object[]} [startChoices] - Extra choices at the start node.
 * @returns {ReturnType<typeof validateDialogue>} The validated dialogue.
 */
function tiny(extra: object = {}, startChoices: object[] = []) {
  return validateDialogue({
    startTrust: 2,
    nodes: {
      start: {
        text: 'Hello',
        mood: 'neutral',
        choices: [{ id: 'go', text: 'Go', next: 'end' }, ...startChoices],
      },
      end: { text: 'Bye', mood: 'pleased', ending: { id: 'bye', title: 'Bye', description: 'x' } },
      ...extra,
    },
    notebook: {},
  });
}

describe('checkGraph (FR 6.2)', () => {
  it('finds no problems in the real Leonardo dialogue', () => {
    const dialogue = loadDialogue(new URL('../src/data/leonardo.json', import.meta.url));
    const report = checkGraph(dialogue);
    expect(listProblems(report)).toEqual([]);
    expect(report.statesExplored).toBeGreaterThan(0);
  });

  it('finds a node nothing leads to', () => {
    const d = tiny({
      orphan: { text: 'Lost', mood: 'neutral', choices: [{ id: 'o', text: 'Out', next: 'end' }] },
    });
    expect(checkGraph(d).unreachableNodes).toEqual(['orphan']);
  });

  it('finds a loop the user can get stuck in', () => {
    const d = tiny(
      {
        a: { text: 'A', mood: 'neutral', choices: [{ id: 'ab', text: 'To B', next: 'b' }] },
        b: { text: 'B', mood: 'neutral', choices: [{ id: 'ba', text: 'To A', next: 'a' }] },
      },
      [{ id: 'enter', text: 'Enter loop', next: 'a' }],
    );
    expect(checkGraph(d).trappedNodes.sort()).toEqual(['a', 'b']);
  });

  it('finds an ending that needs more trust than is possible', () => {
    const d = tiny(
      {
        secret: {
          text: 'Secret',
          mood: 'delighted',
          ending: { id: 'secret', title: 'Secret', description: 'x' },
        },
      },
      [{ id: 'impossible', text: 'Psst', next: 'secret', minTrust: 6 }],
    );
    const report = checkGraph(d);
    expect(report.unreachableEndings).toEqual(['secret']);
    expect(listProblems(report)).toEqual([`Ending "secret" can't be reached with the trust rules`]);
  });
});
