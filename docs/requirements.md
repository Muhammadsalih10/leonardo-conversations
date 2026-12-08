# Requirements

Requirements for **Leonardo Conversations**, an interactive conversation with Leonardo da Vinci (React frontend, Express backend).

- **IDs:** functional requirements are `FR x.y` and non-functional requirements are `NFR x.y`. IDs are used in issue titles, branch names, PRs and test names, so they are never renumbered. Dropped requirements are marked Won't instead.
- **Priority (MoSCoW):** **Must** means the app fails without it, **Should** is important, **Could** is a stretch goal, and **Won't** is out of scope this time, with a reason.
- **Acceptance criteria** say how each requirement is shown to be met: an automated test, a manual test or a screenshot.
- **Traceability:** each requirement (or group of small ones) has a GitHub issue with its ID in the title, e.g. `FR 2.2 – Conditional choices`.

## Scope, users and how requirements were found

**Purpose.** A web app where the user has an interactive conversation with Leonardo da Vinci, set in Milan in 1495. The user's choices change what Leonardo says, how much he trusts the user, and how the story ends. It teaches the history through dialogue rather than reading.

**Target users.**

| User                           | Need                                                     | Implication                                                             |
| ------------------------------ | -------------------------------------------------------- | ----------------------------------------------------------------------- |
| Curious adult / general public | Short, engaging session (10–15 min) on a phone or laptop | Mobile-first UI, clear choices, no sign-up                              |
| Student (GCSE–undergraduate)   | Accurate facts they can trust and follow up              | In-character answers backed by cited sources                            |
| Teacher / museum educator      | Something to use with a class on a projector or tablet   | Works on large and touch screens, restartable, no inappropriate content |
| Users with access needs        | Keyboard, screen-reader and low-vision support           | WCAG 2.2 AA as a baseline                                               |

**Architecture constraint (from the brief).** React frontend and Express backend in JavaScript or TypeScript. Conversation driven by structured data (JSON) and the team's own logic. **No LLM for the core conversation.** Any AI extension must go through Express.

**How requirements were identified:**

1. Analysed the brief and marking rubric and turned each criterion into requirements.
2. Reviewed and prioritised the list as a team using MoSCoW.
3. Produced wireframes for the main screens (18 November) and checked the requirements against them.
4. User testing with 3–5 people; any scope changes are logged in `docs/decisions.md`.

## Functional requirements

There are 26 functional requirements in seven groups: 12 Must, 9 Should and 5 Could.

### 1. Conversation data and engine (backend)

| ID     | Requirement                                                                                                       | Priority | Rationale                                                            | Acceptance criteria                                                                                                   |
| ------ | ----------------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| FR 1.1 | Store all dialogue as JSON files of nodes. Each node has an id, the speaker, text and a list of choices.          | Must     | Brief requires structured data; keeps content separate from code     | Dialogue files exist in `server/data/`; no dialogue text is hard-coded in components                                  |
| FR 1.2 | Validate every dialogue file against a schema when the server starts, and refuse to start if one is invalid.      | Must     | Broken content fails early, not in front of a user                   | Unit test: a file with a missing field or a choice pointing to a missing node makes startup fail with a clear message |
| FR 1.3 | Run the conversation engine on the server. Given the session state and a chosen option, it returns the next node. | Must     | “Meaningful integration”; state can't be tampered with on the client | Unit tests cover normal moves, endings and invalid choices                                                            |
| FR 1.4 | Expose a REST API: start a conversation, submit a choice, get the current state, restart.                         | Must     | Clean contract between React and Express                             | API tests (supertest) for each endpoint, covering success and error responses                                         |
| FR 1.5 | Reject a choice that isn't available at the current node, return a 4xx error and leave state unchanged.           | Must     | Robustness and security                                              | API test sends a fake or locked choice ID and gets 400/409, with state unchanged                                      |

### 2. Branching and state

| ID     | Requirement                                                                                                              | Priority | Rationale                                    | Acceptance criteria                                                              |
| ------ | ------------------------------------------------------------------------------------------------------------------------ | -------- | -------------------------------------------- | -------------------------------------------------------------------------------- |
| FR 2.1 | Each choice can change conversation variables, such as Leonardo's trust or mood and topics discussed.                    | Must     | User choices must influence progression      | Unit test: picking choice X changes `trust` by the amount defined in JSON        |
| FR 2.2 | Choices can have conditions, so they only appear when a condition is met (e.g. trust ≥ 3, or topic Y already discussed). | Must     | Gives real branching rather than a flat menu | Unit test: a conditional choice is hidden below the threshold and shown above it |
| FR 2.3 | Provide at least 3 distinct endings, reached by different combinations of choices.                                       | Must     | Depth and replay value                       | Each ending is reachable by a documented test path                               |
| FR 2.4 | Leonardo's tone changes with state, so the same question gets a warmer or colder reply depending on trust.               | Should   | Makes the character feel alive               | Two test paths reach the same node with different trust and get different text   |
| FR 2.5 | The engine remembers what the user has already asked and doesn't offer the same question twice in a row.                 | Should   | Avoids loops that feel robotic               | Unit test: a visited choice is removed or marked once it has been used           |

### 3. Chat interface (frontend)

| ID     | Requirement                                                                                                  | Priority | Rationale                                         | Acceptance criteria                                                                     |
| ------ | ------------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------- | --------------------------------------------------------------------------------------- |
| FR 3.1 | Show the conversation as a chat history, with Leonardo's messages and the user's choices clearly told apart. | Must     | Core experience                                   | Component test renders both message types with different styles and labels              |
| FR 3.2 | Show the available choices as buttons, and add the chosen one to the chat history.                           | Must     | Primary interaction                               | Component test: clicking a choice calls the API and appends the message                 |
| FR 3.3 | Show a typing indicator or short delay before Leonardo da Vinci replies.                                     | Should   | Natural pacing; signals that something is loading | Indicator appears while the request is pending and is skipped when reduced motion is on |
| FR 3.4 | Show Leonardo's portrait and name, with an expression that reflects the current mood.                        | Should   | Engagement and visual feedback for state          | The mood value from the API changes which portrait is shown                             |
| FR 3.5 | Show clear loading, error and retry states when the API is slow or unavailable.                              | Must     | Robustness and usability                          | Stopping the server shows a friendly error with a Retry button, not a blank screen      |
| FR 3.6 | Let the user restart from the beginning at any time, with a confirmation step.                               | Must     | Recovery; lets users try other paths              | Restart resets the state on the server and clears the chat                              |

### 4. Session and progress

| ID     | Requirement                                                                                  | Priority | Rationale                                      | Acceptance criteria                                                |
| ------ | -------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------- | ------------------------------------------------------------------ |
| FR 4.1 | Keep the conversation going if the page is refreshed, using a session ID.                    | Should   | Users on phones often reload                   | After a refresh the same history and choices are shown             |
| FR 4.2 | Show an ending screen with a summary of the path taken and which endings have been unlocked. | Should   | Rewards replay and makes the branching visible | Ending screen lists the key choices and shows X of N endings found |

### 5. Educational features

| ID     | Requirement                                                                               | Priority | Rationale                                 | Acceptance criteria                                                        |
| ------ | ----------------------------------------------------------------------------------------- | -------- | ----------------------------------------- | -------------------------------------------------------------------------- |
| FR 5.1 | Add facts to a “notebook” panel as the user uncovers them in conversation.                | Should   | Purposeful feature that supports learning | Reaching a node tagged with a fact adds it to the notebook; this is tested |
| FR 5.2 | Each fact in the notebook links to a real historical source.                              | Should   | Accuracy and trust for students           | Every fact in the JSON has a `source` field; the validator checks it       |
| FR 5.3 | Provide an interactive timeline of Leonardo's life that fills in as events are discussed. | Could    | Extra depth and a strong visual           | Timeline entries unlock as the matching nodes are reached                  |

### 6. Free-text input and content tooling (extensions)

| ID     | Requirement                                                                                                         | Priority | Rationale                                                                    | Acceptance criteria                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| FR 6.1 | Let the user type a free-text question, which the team's own keyword or intent matcher maps to a dialogue node.     | Should   | Strong “beyond taught examples” extension that is still the team's own logic | Unit tests: given phrases map to the expected intents; unknown input gets a polite in-character fallback |
| FR 6.2 | Provide a script that checks the dialogue graph for unreachable nodes, dead ends and endings that can't be reached. | Could    | SE-quality tooling; prevents content bugs                                    | `npm run check:dialogue` runs in CI and fails on a dead end                                              |
| FR 6.3 | Provide a developer view that draws the dialogue graph.                                                             | Could    | Helps writers; good figure for the report                                    | Generates a diagram (e.g. Mermaid) from the JSON                                                         |

### 7. Optional AI enhancement (only if all Musts are done)

| ID     | Requirement                                                                                                                                             | Priority | Rationale                                            | Acceptance criteria                                                                                                             |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| FR 7.1 | For off-script questions that the matcher can't place, optionally call an LLM through Express to answer in character, limited to the facts in the JSON. | Could    | Allowed by the brief as an enhancement, not the core | Works with the AI off (falls back to scripted replies); the API key lives only on the server; AI replies are labelled in the UI |
| FR 7.2 | Let the user switch AI replies on or off.                                                                                                               | Could    | Transparency and user control                        | The toggle changes behaviour, and the core flow is unaffected when it's off                                                     |

## Non-functional requirements

There are 20 non-functional requirements. Each one has a measurable target or a named standard, so it can be shown to pass or fail.

| ID      | Category         | Requirement                                                                                                                  | Priority | Rationale                                        | How it's verified                                                                                        |
| ------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| NFR 1.1 | Usability        | A first-time user can start a conversation within 10 seconds of the page loading, with no instructions.                      | Must     | No sign-up and an obvious entry point            | Observed in user testing with 3–5 people; record the times                                               |
| NFR 1.2 | Usability        | At least 4 out of 5 test users rate the experience 4/5 or higher for “engaging” and “easy to use”.                           | Should   | Evidence for the UX criterion                    | Short survey after testing; results go in the report                                                     |
| NFR 2.1 | Accessibility    | Meet WCAG 2.2 Level AA for contrast (4.5:1 for text), keyboard operation and focus visibility.                               | Must     | Legal and ethical baseline (ILO 1)               | Lighthouse accessibility score of 90 or more, axe with no serious issues, and a manual keyboard-only run |
| NFR 2.2 | Accessibility    | New messages are announced to screen readers through an ARIA live region, and all images have alt text.                      | Must     | Chat UIs are often unusable with screen readers  | Manual check with VoiceOver or NVDA; component test checks for `aria-live`                               |
| NFR 2.3 | Accessibility    | Animations respect `prefers-reduced-motion`.                                                                                 | Should   | Motion sensitivity                               | Tested by toggling the OS setting                                                                        |
| NFR 3.1 | Responsiveness   | The layout works with no horizontal scrolling from 360px to 1920px wide, and touch targets are at least 44×44px.             | Must     | Mobile and classroom use                         | Screenshots at 360, 768 and 1440px; Playwright viewport tests                                            |
| NFR 4.1 | Performance      | API responds in under 200ms (95th percentile) for a choice on a local or standard host.                                      | Should   | Conversation should feel instant                 | A simple timing test or log across 100 requests                                                          |
| NFR 4.2 | Performance      | Initial page load scores 80 or more for Lighthouse performance on mobile.                                                    | Should   | Users on phones and slow networks                | Lighthouse report, screenshot in the report                                                              |
| NFR 5.1 | Security         | Every API request body is validated against a schema (e.g. zod), and invalid input gets a 400 with no stack trace.           | Must     | OWASP input validation                           | API tests with malformed or oversized bodies                                                             |
| NFR 5.2 | Security         | Use security headers (helmet), CORS limited to the frontend origin, and rate limiting (e.g. 100 requests per minute per IP). | Must     | Basic hardening of the Express API               | Header check in tests; a burst test returns 429                                                          |
| NFR 5.3 | Security         | No secrets in the repo: keys only in `.env`, which is git-ignored, with a `.env.example` provided.                           | Must     | Protects any AI or API keys                      | Secret scanning on GitHub; `.gitignore` reviewed                                                         |
| NFR 5.4 | Security         | Free-text input is length-limited (e.g. 300 characters) and shown as text, never as raw HTML.                                | Must     | Prevents XSS and abuse                           | Test sends `<script>`; it's shown as plain text                                                          |
| NFR 5.5 | Security         | `npm audit` shows no high or critical vulnerabilities at submission.                                                         | Should   | Dependency hygiene                               | `npm audit` step in CI                                                                                   |
| NFR 6.1 | Robustness       | A central error handler means no unhandled errors crash the server, and unknown routes return 404 JSON.                      | Must     | Robustness criterion                             | Tests for an unknown route, a thrown error, and an invalid session ID                                    |
| NFR 6.2 | Robustness       | The frontend recovers from network failure without losing the conversation.                                                  | Should   | Real-world mobile use                            | Manual test: go offline mid-conversation, come back online and retry                                     |
| NFR 7.1 | Maintainability  | All significant functions, components and modules have JSDoc comments.                                                       | Must     | Readable, documented code shared by four authors | Lint rule (`eslint-plugin-jsdoc`) runs in CI                                                             |
| NFR 7.2 | Maintainability  | Code passes ESLint and Prettier with no errors, enforced in CI on every PR.                                                  | Must     | Consistent, readable code from four authors      | GitHub Actions status on every PR                                                                        |
| NFR 7.3 | Maintainability  | Engine and API have at least 80% line coverage from automated tests.                                                         | Should   | Systematic testing evidence                      | Coverage report from Vitest or Jest, included in the report                                              |
| NFR 7.4 | Maintainability  | New dialogue can be added by editing JSON only, with no code changes.                                                        | Must     | Proves content and logic are separate            | Demo: add a node in the JSON, and it appears after a restart                                             |
| NFR 8.1 | Content accuracy | Every historical claim in the dialogue can be traced to a cited source.                                                      | Should   | Ethical, educational purpose                     | Source list in the JSON and APA references in the report                                                 |

## Won't have (this time)

| ID  | Won't have                              | Reason                                                                                                                  |
| --- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| W 1 | User accounts and login                 | Adds security risk and work (passwords, GDPR) with no learning benefit; a session ID covers resume                      |
| W 2 | Voice input or speech output            | Big accessibility and testing effort for the time available; could be future work                                       |
| W 3 | More than one historical figure         | Depth on one figure is worth more marks than breadth across several                                                     |
| W 4 | An LLM generating the main conversation | Not allowed by the brief; AI is only an optional, labelled extension (FR 7.x)                                           |
| W 5 | A database server                       | JSON files plus in-memory or file-based sessions are enough at this scale and simpler to deploy; revisit if time allows |
