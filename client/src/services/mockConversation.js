/**
 * PLACEHOLDER dialogue used only by the frontend mock API.
 *
 * This is NOT the real content and NOT the real engine. The real dialogue lives in
 * server/src/data/*.json (written by the content owner) and the real engine runs on
 * the Express server. This small graph exists so the UI can be built and tested
 * before the backend is ready, and it exercises every UI state: trust changes,
 * locked choices, notebook entries, free-text questions and all three endings.
 */

/** Trust starts here (0–5). */
export const START_TRUST = 2;

/** All endings, in display order. */
export const ENDINGS = [
  { id: 'apprentice', title: 'The Apprentice' },
  { id: 'door', title: 'Shown the Door' },
  { id: 'messenger', title: "The Duke's Messenger" },
];

/** Notebook entries that can be unlocked. Sources are placeholders for the content owner to replace. */
export const NOTEBOOK = {
  vinci: {
    id: 'vinci',
    title: 'Born in Vinci',
    summary: 'Born in 1452 near the Tuscan town of Vinci.',
    source: { label: '[SOURCE – to be added by content owner]', url: '' },
  },
  mirror: {
    id: 'mirror',
    title: 'Mirror writing',
    summary: 'Most of his notes are written right to left.',
    source: { label: '[SOURCE – to be added by content owner]', url: '' },
  },
  supper: {
    id: 'supper',
    title: 'The Last Supper',
    summary: 'Painted for Duke Ludovico Sforza in Milan.',
    source: { label: '[SOURCE – to be added by content owner]', url: '' },
  },
  flight: {
    id: 'flight',
    title: 'Dreams of flight',
    summary: 'His notebooks contain designs for flying machines.',
    source: { label: '[SOURCE – to be added by content owner]', url: '' },
  },
};

/**
 * Dialogue nodes. Each choice may change trust, require a minimum trust,
 * and lead to another node. Nodes may unlock a notebook entry or be an ending.
 */
export const NODES = {
  start: {
    text: 'Ah, a visitor. Mind the plaster dust. The Duke wants his wall painted by spring, and the apostles still argue with me about where to sit. What brings you to my workshop?',
    mood: 'neutral',
    unlocks: 'vinci',
    choices: [
      {
        id: 'ask-mirror',
        text: 'I heard you write your notes backwards. Is that true?',
        next: 'mirror',
      },
      {
        id: 'ask-duke',
        text: "The Duke says you're late with the painting.",
        next: 'duke',
        trust: -1,
      },
      {
        id: 'ask-flying',
        text: 'Can you tell me about your flying machine?',
        next: 'flying',
        minTrust: 4,
      },
    ],
  },
  mirror: {
    text: 'From right to left, yes. Hold a page up to a mirror and it reads plainly. Some say it is for secrecy. I am left-handed, and the ink does not smear. Which do you believe?',
    mood: 'pleased',
    unlocks: 'mirror',
    choices: [
      { id: 'secrecy', text: '"Secrecy. You don\'t trust anyone."', next: 'duke', trust: -1 },
      {
        id: 'practical',
        text: '"Practicality. You\'re left-handed."',
        next: 'notebooks',
        trust: 1,
      },
      {
        id: 'see-notebook',
        text: '"Can I see one of your notebooks?"',
        next: 'notebooks',
        minTrust: 3,
      },
    ],
  },
  duke: {
    text: 'The Duke! He counts days; I count brushstrokes. A painting is finished when it is right, not when a calendar says so. You agree with him, I suppose?',
    mood: 'wary',
    unlocks: 'supper',
    choices: [
      {
        id: 'defend',
        text: 'No. Great work takes the time it takes.',
        next: 'notebooks',
        trust: 2,
      },
      {
        id: 'side-duke',
        text: 'He is paying you. You should keep your word.',
        next: 'end-door',
        trust: -2,
      },
    ],
  },
  notebooks: {
    text: 'Very well, look, but touch nothing. Here are water, here are birds, here a wing of my own devising. Most men see only scribbles.',
    mood: 'pleased',
    choices: [
      { id: 'ask-wing', text: 'A wing? Could a man really fly?', next: 'flying', minTrust: 3 },
      { id: 'leave', text: 'Thank you, Maestro. I should let you work.', next: 'end-messenger' },
    ],
  },
  flying: {
    text: 'Could he? Watch a kite hold still in the wind and tell me it is impossible. I have not solved it yet. I would need steady hands and patient eyes.',
    mood: 'delighted',
    unlocks: 'flight',
    choices: [
      {
        id: 'offer-help',
        text: 'I have patient eyes. Let me help you.',
        next: 'end-apprentice',
        trust: 1,
      },
      { id: 'too-dangerous', text: 'It sounds too dangerous.', next: 'end-messenger' },
    ],
  },
  'end-apprentice': {
    text: 'Then come back at dawn. You can begin by grinding my pigments.',
    mood: 'delighted',
    ending: {
      id: 'apprentice',
      description:
        "You earned Leonardo's trust. He handed you a notebook and asked you to grind his pigments tomorrow at dawn.",
    },
  },
  'end-door': {
    text: 'Then go and keep the Duke company. The door is behind you.',
    mood: 'wary',
    ending: {
      id: 'door',
      description:
        'You sided with the Duke. Leonardo turned back to his wall and did not look at you again.',
    },
  },
  'end-messenger': {
    text: 'Go well. And if you see the Duke, tell him the apostles are nearly seated.',
    mood: 'neutral',
    ending: {
      id: 'messenger',
      description:
        'You left politely, carrying a message to the Duke. Leonardo kept his deepest secrets to himself.',
    },
  },
};

/** Keyword rules for free-text questions in the mock. The real matcher belongs to the backend (FR 6.1). */
export const QUESTION_RULES = [
  {
    keywords: ['mirror', 'backward', 'backwards', 'left-handed', 'writing'],
    choiceId: 'ask-mirror',
  },
  { keywords: ['duke', 'late', 'painting', 'supper', 'sforza'], choiceId: 'ask-duke' },
  { keywords: ['fly', 'flying', 'flight', 'wing', 'machine'], choiceId: 'ask-flying' },
];

/** Reply when a free-text question doesn't match anything. */
export const FALLBACK_REPLY =
  'Hmm. My Italian ears do not follow you. Ask me about my writing, my painting or my machines.';
