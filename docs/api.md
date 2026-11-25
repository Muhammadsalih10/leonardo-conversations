# API contract (DRAFT — to agree between frontend and backend)

Status: **draft by frontend (Muhammad)**. The backend owner should review this in a PR, change anything that doesn't suit the engine, and the frontend will follow. Until the real API exists, the frontend uses a mock (`client/src/services/mockApi.js`) that follows this contract exactly.

Base URL: `/api` (Vite proxies it to `http://localhost:3001` in development).

## Design decisions

- **The server owns all conversation state.** The client never calculates trust, branching or endings; it just displays what the server returns (FR 1.3).
- **Every endpoint returns the same `ConversationView` object**, so the client can simply replace its state after each call. This keeps the React code simple and makes refresh/resume trivial (FR 4.1).
- Errors always use `{ "error": "<message>" }` with a 4xx/5xx status — never a stack trace (NFR 5.1, 6.1).

## Endpoints

| Method | Path                               | Body                               | Success                | Errors                                                    | Requirement     |
| ------ | ---------------------------------- | ---------------------------------- | ---------------------- | --------------------------------------------------------- | --------------- |
| POST   | `/api/conversations`               | —                                  | `201` ConversationView | `429`, `500`                                              | FR 1.4          |
| GET    | `/api/conversations/:id`           | —                                  | `200` ConversationView | `404` unknown/expired session                             | FR 4.1          |
| POST   | `/api/conversations/:id/choices`   | `{ "choiceId": string }`           | `200` ConversationView | `400` invalid body, `404`, `409` choice not available now | FR 1.5, 2.1     |
| POST   | `/api/conversations/:id/questions` | `{ "text": string }` (1–300 chars) | `200` ConversationView | `400`, `404`                                              | FR 6.1, NFR 5.4 |
| POST   | `/api/conversations/:id/restart`   | —                                  | `200` ConversationView | `404`                                                     | FR 3.6          |

## `ConversationView`

```json
{
  "sessionId": "b6f3…",
  "history": [
    { "id": "m1", "speaker": "leonardo", "text": "Ah, a visitor. Mind the plaster dust…" },
    { "id": "m2", "speaker": "user", "text": "I heard you write your notes backwards." },
    { "id": "m3", "speaker": "system", "text": "New notebook entry: Mirror writing" }
  ],
  "choices": [
    { "id": "practical", "text": "\"Practicality. You're left-handed.\"", "locked": false },
    {
      "id": "flying",
      "text": "Ask about the flying machine",
      "locked": true,
      "lockedReason": "Earn more trust to ask this"
    }
  ],
  "mood": "pleased",
  "trust": { "value": 3, "max": 5, "label": "Warm" },
  "notebook": {
    "total": 12,
    "entries": [
      {
        "id": "mirror-writing",
        "title": "Mirror writing",
        "summary": "Most of his notes are written right to left.",
        "source": { "label": "Author (Year). Title. Publisher.", "url": "https://…" },
        "isNew": true
      }
    ]
  },
  "acceptsQuestions": true,
  "ending": null,
  "endings": [{ "id": "apprentice", "title": "The Apprentice", "found": false }]
}
```

| Field                      | Type                                                                 | Notes                                                                       |
| -------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `history[].speaker`        | `"leonardo" \| "user" \| "system"`                                   | `system` = small event line, e.g. a new notebook entry                      |
| `choices[].locked`         | boolean                                                              | Locked choices are shown but disabled, with `lockedReason` (FR 2.2)         |
| `mood`                     | `"neutral" \| "pleased" \| "wary" \| "delighted"`                    | Drives the portrait expression (FR 3.4)                                     |
| `trust`                    | object                                                               | `label` is shown next to the dots so colour isn't the only signal (NFR 2.1) |
| `notebook.entries[].isNew` | boolean                                                              | True only on the response where it was first unlocked                       |
| `acceptsQuestions`         | boolean                                                              | Hides the free-text box on nodes where it makes no sense                    |
| `ending`                   | `null` or `{ "id", "title", "description", "keyChoices": string[] }` | When not null, the client shows the ending screen (FR 2.3, 4.2)             |
| `endings`                  | array                                                                | Every ending with `found` flags, for "2 of 3 found"                         |
