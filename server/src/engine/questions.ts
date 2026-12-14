/**
 * Free-text question matcher (FR 6.1).
 *
 * The user's question is mapped to one of the choices available at the current node,
 * using keyword intents. Only choices on screen can be matched, so typing can never
 * skip ahead in the story or get round a trust lock.
 */
import { addMessage, applyChoice, EngineError, isLocked } from './engine.js';
import type { Choice, Dialogue, DialogueNode, Session } from './types.js';

/** One intent: if any keyword appears in the question, these choices are candidates. */
export interface Intent {
  keywords: string[];
  choiceIds: string[];
}

/**
 * Maps a user's question to candidate choice IDs based on matching keywords.
 * Every choice id here must exist in leonardo.json (checked by a unit test).
 */
export const INTENTS: Intent[] = [
  {
    keywords: ['workshop', 'admire', 'amazing', 'beautiful', 'wonderful'],
    choiceIds: ['start-admire'],
  },
  { keywords: ['curious', 'visiting', 'visit', 'looking'], choiceIds: ['start-curious'] },
  {
    keywords: ['backward', 'backwards', 'mirror', 'reverse', 'left', 'handed'],
    choiceIds: ['notes-why', 'notes-left'],
  },
  {
    keywords: ['notebook', 'notebooks', 'notes', 'journal', 'sketchbook', 'pages'],
    choiceIds: ['hub-notebooks', 'notes-pages'],
  },
  { keywords: ['bird', 'birds'], choiceIds: ['notes-birds'] },
  {
    keywords: ['fly', 'flying', 'flight', 'wing', 'wings'],
    choiceIds: ['hub-flight', 'flight-wing'],
  },
  {
    keywords: ['body', 'bodies', 'anatomy', 'skeleton', 'muscle', 'muscles', 'heart', 'dissect'],
    choiceIds: ['hub-anatomy', 'anatomy-more'],
  },
  {
    keywords: ['letter', 'job', 'engineer', 'engineering', 'weapons'],
    choiceIds: ['hub-letter', 'duke-letter', 'letter-engineer'],
  },
  { keywords: ['duke', 'sforza', 'ludovico', 'patron'], choiceIds: ['hub-duke', 'start-duke'] },
  { keywords: ['horse', 'statue', 'bronze', 'sculpture', 'enormous'], choiceIds: ['hub-horse'] },
  { keywords: ['big', 'size', 'tall', 'huge', 'large'], choiceIds: ['horse-size'] },
  {
    keywords: ['boy', 'salai', 'assistant', 'servant', 'pupil'],
    choiceIds: ['hub-salai', 'salai-why'],
  },
  { keywords: ['face', 'faces', 'models', 'people'], choiceIds: ['wall-faces'] },
  {
    keywords: ['slow', 'long', 'late', 'finish', 'finished', 'time'],
    choiceIds: ['wall-slow', 'wall-2b-slow', 'horse-finish'],
  },
  {
    keywords: ['painting', 'paint', 'supper', 'wall', 'fresco', 'apostles'],
    choiceIds: ['hub-wall'],
  },
];

/** Leonardo's reply when a question matches nothing he can answer right now. */
export const FALLBACK_REPLY =
  'Hmm. My Milanese ears do not follow you, amico. Ask me about something you can see around you.';

/** Leonardo's reply when the question matches a choice that is still locked (FR 2.2). */
export const LOCKED_REPLY =
  'Ha! That is a question for a friend, not a stranger. Perhaps when I know you better.';

/** What the matcher found. */
export type MatchResult =
  { kind: 'choice'; choice: Choice } | { kind: 'locked'; choice: Choice } | { kind: 'none' };

/**
 * Splits text into lower-case words and ignore punctuations.
 * @param {string} text - Any text.
 * @returns {string[]} The words.
 */
export function words(text: string): string[] {
  return text.toLowerCase().match(/[a-z]+/g) ?? [];
}

/**
 * Finds which choice at the current node a free-text question means.
 * @param {string} text - The user's question.
 * @param {DialogueNode} node - The node the user is at.
 * @param {number} trust - Current trust, for locked choices.
 * @param {Intent[]} [intents] - Intents to use (tests can pass their own).
 * @returns {MatchResult} The matched choice, a locked match, or none.
 */
export function matchQuestion(
  text: string,
  node: DialogueNode,
  trust: number,
  intents: Intent[] = INTENTS,
): MatchResult {
  const asked = new Set(words(text));
  let locked: Choice | undefined;

  for (const intent of intents) {
    if (!intent.keywords.some((k) => asked.has(k))) continue;
    for (const id of intent.choiceIds) {
      const choice = node.choices?.find((c) => c.id === id);
      if (!choice) continue;
      if (!isLocked(choice, trust)) return { kind: 'choice', choice };
      locked ??= choice;
    }
  }
  return locked ? { kind: 'locked', choice: locked } : { kind: 'none' };
}

/**
 * Handles a free-text question (FR 6.1). If it matches an available choice, that choice
 * is applied, but the history shows what the user actually typed. Otherwise the user
 * stays where they are and Leonardo answers in character.
 * @param {Dialogue} dialogue - The dialogue data.
 * @param {Session} session - The current session.
 * @param {string} text - The question, already checked to be 1–300 characters.
 * @returns {Session} The new session.
 * @throws {EngineError} 409 if the conversation has ended.
 */
export function askQuestion(dialogue: Dialogue, session: Session, text: string): Session {
  const node = dialogue.nodes[session.nodeId];
  if (node.ending) throw new EngineError('The conversation has ended', 409);

  const match = matchQuestion(text, node, session.trust);
  if (match.kind === 'choice') return applyChoice(dialogue, session, match.choice.id, text);

  const reply = match.kind === 'locked' ? LOCKED_REPLY : FALLBACK_REPLY;
  const s = addMessage({ ...session, newEntries: [] }, 'user', text);
  return addMessage(s, 'leonardo', reply);
}
