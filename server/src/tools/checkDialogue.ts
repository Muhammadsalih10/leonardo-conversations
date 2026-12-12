/**
 * Command-line dialogue checker: `npm run check:dialogue` (FR 6.2).
 * Exits with code 1 if the dialogue has a problem, so CI fails before it is broken
 * content can be merged.
 */
import { checkGraph, listProblems } from '../engine/checkGraph.js';
import { DialogueError, loadDialogue } from '../engine/loadDialogue.js';

const file = new URL('../data/leonardo.json', import.meta.url);

try {
  const dialogue = loadDialogue(file); // already rejects dead ends and broken links (FR 1.2)
  const report = checkGraph(dialogue);
  const problems = listProblems(report);

  if (problems.length > 0) {
    console.error(`Dialogue check failed:\n- ${problems.join('\n- ')}`);
    process.exitCode = 1;
  } else {
    const nodes = Object.keys(dialogue.nodes).length;
    console.log(
      `Dialogue OK: ${nodes} nodes, all reachable, no dead ends or traps, ` +
        `every ending reachable (${report.statesExplored} game states checked).`,
    );
  }
} catch (err) {
  console.error(err instanceof DialogueError ? err.message : err);
  process.exitCode = 1;
}
