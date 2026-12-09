import { readFileSync } from 'node:fs';
import type { Dialogue } from './types.js';

const MOODS = ['neutral', 'pleased', 'wary', 'delighted'];

/**
 * Displayed when the dialogue file is broken. The message lists every problem found,
 * so the content writer can fix them all together.
 */
export class DialogueError extends Error {
  /**
   * Creates the error.
   * @param {string[]} problems - One line per problem found.
   */
  constructor(public readonly problems: string[]) {
    super(`Dialogue file is invalid:\n- ${problems.join('\n- ')}`);
    this.name = 'DialogueError';
  }
}

/**
 * Checks that JSON is a valid dialogue (FR 1.2).
 * Checks the shape of every nodeand that every `next` points to a real node,
 * and that every unlocked notebook entry exists and has a source (FR 5.2).
 * @param {unknown} data - Parsed JSON.
 * @returns {Dialogue} The same data now typed.
 * @throws {DialogueError} For If anything is wrong.
 */
export function validateDialogue(data: unknown): Dialogue {
  const problems: string[] = [];
  const d = data as Partial<Dialogue> | null;

  if (!d || typeof d !== 'object') throw new DialogueError(['File is not a JSON object']);
  if (typeof d.startTrust !== 'number') problems.push('startTrust must be a number');
  if (!d.nodes || typeof d.nodes !== 'object') throw new DialogueError(['nodes is missing']);
  if (!d.notebook || typeof d.notebook !== 'object') problems.push('notebook is missing');

  const nodes = d.nodes;
  const notebook = d.notebook ?? {};
  if (!nodes.start) problems.push('There must be a node called "start"');

  for (const [id, node] of Object.entries(nodes)) {
    const where = `node "${id}"`;
    const isRouter = Array.isArray(node.routes);

    if (!isRouter) {
      if (typeof node.text !== 'string' || node.text.trim() === '') {
        problems.push(`${where} has no text`);
      }
      if (!node.mood || !MOODS.includes(node.mood)) {
        problems.push(`${where} has an invalid mood "${node.mood}"`);
      }
      if (!node.ending && (!node.choices || node.choices.length === 0)) {
        problems.push(`${where} is a dead end: no choices and not an ending`);
      }
    }

    const choiceIds = new Set<string>();
    for (const choice of node.choices ?? []) {
      if (!choice.id || !choice.text) problems.push(`${where} has a choice without id or text`);
      if (choiceIds.has(choice.id)) problems.push(`${where} repeats choice id "${choice.id}"`);
      choiceIds.add(choice.id);
      if (!nodes[choice.next]) {
        problems.push(`${where} choice "${choice.id}" points to missing node "${choice.next}"`);
      }
    }

    for (const route of node.routes ?? []) {
      if (!nodes[route.next]) problems.push(`${where} routes to missing node "${route.next}"`);
      for (const v of route.visited ?? []) {
        if (!nodes[v]) problems.push(`${where} route checks missing node "${v}"`);
      }
    }
    if (isRouter && node.routes!.length === 0) problems.push(`${where} has an empty routes list`);

    for (const entryId of node.unlocks ?? []) {
      if (!notebook[entryId]) problems.push(`${where} unlocks missing notebook entry "${entryId}"`);
    }

    if (node.ending && (!node.ending.id || !node.ending.title || !node.ending.description)) {
      problems.push(`${where} has an ending without id, title or description`);
    }
  }

  for (const [id, entry] of Object.entries(notebook)) {
    if (!entry.title || !entry.summary) problems.push(`notebook "${id}" needs a title and summary`);
    if (!entry.source?.label) problems.push(`notebook "${id}" has no source (FR 5.2)`);
  }

  if (problems.length > 0) throw new DialogueError(problems);
  return d as Dialogue;
}

/**
 * Reads and validates a dialogue file. Called after the server starts,
 * so a broken file stops the server instead of failing when the user ison it (FR 1.2).
 * @param {string | URL} path - Path to the JSON file.
 * @returns {Dialogue} The validated dialogue.
 * @throws {DialogueError} If the file is not valid JSON or fails validation.
 */
export function loadDialogue(path: string | URL): Dialogue {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    throw new DialogueError([`Could not read or parse ${String(path)}: ${(err as Error).message}`]);
  }
  return validateDialogue(parsed);
}
