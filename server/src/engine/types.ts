/**
 * Types for the dialogue data (server/src/data/*.json) and the conversation session.
 *
 * Keeping the data shape in one module means the loader, the engine and the routes
 * all agree on it, and a change to the JSON format is made in one place
 * (information hiding, Parnas 1972; SE Week 10).
 */

/** Leonardo's expression. Drives the portrait on the frontend (FR 3.4). */
export type Mood = 'neutral' | 'pleased' | 'wary' | 'delighted';

/** Who said a line in the chat history. `system` is a small event line. */
export type Speaker = 'leonardo' | 'user' | 'system';

/** Highest trust value. Trust is always kept between 0 and MAX_TRUST. */
export const MAX_TRUST = 5;

/** A choice the user can pick at a node (FR 2.1, 2.2). */
export interface Choice {
  id: string;
  text: string;
  /** Id of the node this choice leads to. */
  next: string;
  /** How much trust changes when this choice is picked. Can be negative. */
  trust?: number;
  /** The choice is shown but locked until trust reaches this value. */
  minTrust?: number;
}

/**
 * A route out of a "router" node. Router nodes have no text: the engine picks
 * the first route whose conditions match and moves straight on (used for endings, FR 2.3).
 */
export interface Route {
  next: string;
  minTrust?: number;
  maxTrust?: number;
  /** Every node listed here must have been visited. */
  visited?: string[];
}

/** Ending details stored on an ending node. */
export interface Ending {
  id: string;
  title: string;
  description: string;
}

/** One node of the dialogue graph. */
export interface DialogueNode {
  text?: string;
  mood?: Mood;
  choices?: Choice[];
  routes?: Route[];
  /** Notebook entry ids unlocked when this node is reached (FR 5.1). */
  unlocks?: string[];
  ending?: Ending;
}

/** A fact the user can collect in the notebook (FR 5.1, 5.2). */
export interface NotebookEntry {
  title: string;
  summary: string;
  source: { label: string; url: string };
}

/** The whole dialogue file. */
export interface Dialogue {
  startTrust: number;
  nodes: Record<string, DialogueNode>;
  notebook: Record<string, NotebookEntry>;
}

/** One line of the chat history. */
export interface Message {
  id: string;
  speaker: Speaker;
  text: string;
}

/** Everything the server remembers about one conversation (FR 1.3). */
export interface Session {
  id: string;
  nodeId: string;
  trust: number;
  /** Node ids reached so far, used by route conditions. */
  visited: string[];
  history: Message[];
  /** Notebook entry ids unlocked so far, in order. */
  notebook: string[];
  /** Entries unlocked by the most recent move only (for the `isNew` flag). */
  newEntries: string[];
  /** Text of each choice picked, used for the ending summary (FR 4.2). */
  choicesMade: string[];
  /** Ending ids found in this session, kept across restarts. */
  endingsFound: string[];
  /** Counter used to give each message a unique id. */
  messageCount: number;
}

/** The object every endpoint returns. Must match docs/api.md. */
export interface ConversationView {
  sessionId: string;
  history: Message[];
  choices: { id: string; text: string; locked: boolean; lockedReason?: string }[];
  mood: Mood;
  trust: { value: number; max: number; label: string };
  notebook: {
    total: number;
    entries: (NotebookEntry & { id: string; isNew: boolean })[];
  };
  acceptsQuestions: boolean;
  ending: { id: string; title: string; description: string; keyChoices: string[] } | null;
  endings: { id: string; title: string; found: boolean }[];
}
