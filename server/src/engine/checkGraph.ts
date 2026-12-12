/**
 * Dialogue graph checker (FR 6.2).
 *
 * Finds bugs that the loader's validation can't see on its own:
 * scenes that can never be reached, scenes you can potentially get stuck in, and endings
 * that can't be reached when playing by the real trust rules.
 */
import { applyChoice, createSession, isLocked } from './engine.js';
import type { Dialogue, Session } from './types.js';

/** What the checker found. Every list is empty for a healthy dialogue. */
export interface GraphReport {
  /** Nodes no path from "start" leads to. */
  unreachableNodes: string[];
  /** Reachable nodes from which no ending can ever be reached. */
  trappedNodes: string[];
  /** Endings that can't be reached when trust locks are accounted for. */
  unreachableEndings: string[];
  /** Number of game states explored for the trust-aware check. */
  statesExplored: number;
}

/** Stops the trust-aware search running forever on a huge dialogue. */
const MAX_STATES = 50_000;

/**
 * Lists the nodes each node can lead to, through choices or routes.
 * @param {Dialogue} dialogue - The dialogue data.
 * @returns {Map<string, string[]>} Node id to the ids it links to.
 */
function edges(dialogue: Dialogue): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const [id, node] of Object.entries(dialogue.nodes)) {
    map.set(id, [
      ...(node.choices ?? []).map((c) => c.next),
      ...(node.routes ?? []).map((r) => r.next),
    ]);
  }
  return map;
}

/**
 * Finds every node reachable from the given starting nodes.
 * @param {string[]} from - Starting point
 * @param {Map<string, string[]>} links - Which nodes each node leads to.
 * @returns {Set<string>} All nodes reached, including the starting ones.
 */
function reach(from: string[], links: Map<string, string[]>): Set<string> {
  const seen = new Set<string>();
  const stack = [...from];
  while (stack.length > 0) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...(links.get(id) ?? []));
  }
  return seen;
}

/**
 * Plays every possible path through the dialogue with the real engine, so trust
 * locks and route conditions count, and records which endings can be reached.
 * @param {Dialogue} dialogue - The dialogue data.
 * @returns {{ endings: Set<string>, states: number }} Endings found and states explored.
 */
function playableEndings(dialogue: Dialogue): { endings: Set<string>; states: number } {
  // Only the visited nodes that route conditions check affect the outcome.
  const watched = new Set(
    Object.values(dialogue.nodes).flatMap((n) => (n.routes ?? []).flatMap((r) => r.visited ?? [])),
  );
  const key = (s: Session): string =>
    `${s.nodeId}|${s.trust}|${s.visited
      .filter((v) => watched.has(v))
      .sort()
      .join(',')}`;

  const endings = new Set<string>();
  const seen = new Set<string>();
  const queue: Session[] = [createSession(dialogue, 'check')];

  while (queue.length > 0 && seen.size < MAX_STATES) {
    const s = queue.shift()!;
    if (seen.has(key(s))) continue;
    seen.add(key(s));

    const node = dialogue.nodes[s.nodeId];
    if (node.ending) {
      endings.add(node.ending.id);
      continue;
    }
    for (const choice of node.choices ?? []) {
      if (!isLocked(choice, s.trust)) queue.push(applyChoice(dialogue, s, choice.id));
    }
  }
  return { endings, states: seen.size };
}

/**
 * Checks the dialogue graph (FR 6.2).
 * @param {Dialogue} dialogue - A dialogue that has already passed validateDialogue.
 * @returns {GraphReport} This is what was found.
 */
export function checkGraph(dialogue: Dialogue): GraphReport {
  const links = edges(dialogue);
  const ids = Object.keys(dialogue.nodes);
  const endingNodes = ids.filter((id) => dialogue.nodes[id].ending);

  const reachable = reach(['start'], links);

  // Walk the links backwards from every ending to find nodes that can lead to one.
  const backwards = new Map<string, string[]>(ids.map((id) => [id, []]));
  for (const [from, tos] of links) for (const to of tos) backwards.get(to)?.push(from);
  const canFinish = reach(endingNodes, backwards);

  const allEndings = new Set(endingNodes.map((id) => dialogue.nodes[id].ending!.id));
  const playable = playableEndings(dialogue);

  return {
    unreachableNodes: ids.filter((id) => !reachable.has(id)),
    trappedNodes: ids.filter((id) => reachable.has(id) && !canFinish.has(id)),
    unreachableEndings: [...allEndings].filter((id) => !playable.endings.has(id)),
    statesExplored: playable.states,
  };
}

/**
 * Turns report into easily readable lines of problems.
 * @param {GraphReport} report - The checker's report.
 * @returns {string[]} One line per problem; empty if the dialogue is healthy.
 */
export function listProblems(report: GraphReport): string[] {
  return [
    ...report.unreachableNodes.map((id) => `Node "${id}" can never be reached from "start"`),
    ...report.trappedNodes.map((id) => `Node "${id}" is a trap: no ending can be reached from it`),
    ...report.unreachableEndings.map(
      (id) => `Ending "${id}" can't be reached with the trust rules`,
    ),
  ];
}
