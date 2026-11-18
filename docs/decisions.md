# Decision log

One entry per significant decision. Newest at the top. The report's Design and Project Process sections draw on this.

| Date       | Decision                                             | Alternatives considered                      | Why                                                                                                                         | Who      |
| ---------- | ---------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------- |
| 2026-11-17 | Historical figure: Leonardo da Vinci                 | _list the others discussed_                  | Many sides (art, invention, anatomy) give natural branching; rich, well-documented sources                                  | Team     |
| 2026-11-17 | Monorepo with `client/` and `server/` npm workspaces | Two separate repos                           | One place for issues/PRs; one CI pipeline; easier for markers to follow                                                     | Muhammad |
| 2026-11-17 | Server in TypeScript, client in JavaScript + JSDoc   | TypeScript everywhere; JavaScript everywhere | Types protect the engine and data model; JSX in JS matches what the team learned in labs; JSDoc is lint-enforced either way | Team     |
| 2026-11-17 | Conversation engine runs on the server               | Engine in the browser                        | State can't be tampered with; meaningful frontend–backend integration; client stays simple                                  | Team     |
