![Conversations with Leonardo – an interactive conversation with Leonardo da Vinci](docs/assets/readme-banner.png)

# Conversations with Leonardo

An interactive conversational experience with **Leonardo da Vinci** — painter, engineer, anatomist and inventor. The user talks with Leonardo in his workshop; their choices change how much he trusts them, which notebooks he opens, and how the conversation ends.

Built for the Software Engineering unit (Bournemouth University, 2026/27).

## Tech stack

| Part         | Technology                                                         |
| ------------ | ------------------------------------------------------------------ |
| Frontend     | React 18 (Vite), JavaScript + JSDoc                                |
| Backend      | Express, TypeScript                                                |
| Conversation | JSON dialogue data + the team's own engine (no LLM in the core)    |
| Testing      | Vitest, React Testing Library, Supertest                           |
| Quality      | ESLint (with JSDoc rules), Prettier, GitHub Actions CI, Dependabot |

## Getting started

Requires Node.js 20 or later.

```bash
npm install          # installs client and server
npm run dev          # API on :3001, app on :5173
```

Open http://localhost:5173. The app uses the real server and dialogue by default. To work on the frontend without the server, add `VITE_USE_MOCK=true` to `client/.env.local`.

Other commands:

```bash
npm test             # all tests
npm run lint         # lint both workspaces
npm run format       # auto-format
```

## Project structure

```
client/     React frontend
server/     Express backend + conversation engine + dialogue JSON
docs/       requirements, design, meeting notes, decisions, testing evidence, AI use log
scripts/    one-off setup scripts (GitHub labels, milestones, issues)
```

## Team

| Name     | Role                                   |
| -------- | -------------------------------------- |
| Muhammad | Frontend/UI, GitHub & process          |
| Salem    | Backend / conversation engine          |
| Ethan    | Dialogue content & historical research |
| Jacob    | Testing, QA & security                 |

See [CONTRIBUTING.md](CONTRIBUTING.md) for how we work.
