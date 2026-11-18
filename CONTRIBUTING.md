# Contributing

These are the team's agreed rules. They exist so the repo shows a clean, collaborative process — which is part of the mark.

## The workflow (every change)

1. **Issue first.** Every piece of work starts as a GitHub issue, using the Feature or Bug template. Put the requirement ID in the title, e.g. `FR 3.2 – Choice buttons`.
2. **Assign yourself** and move the card to _In Progress_ on the Projects board.
3. **Branch from `main`:**
   - `feature/FR-3.2-choice-buttons`
   - `fix/42-restart-not-clearing`
   - `docs/architecture-diagram`
   - `test/engine-conditions`
4. **Commit small and often** using these prefixes:
   - `feat:` new feature — `feat: add choice buttons to chat window`
   - `fix:` bug fix
   - `test:` tests only
   - `docs:` documentation, diagrams, meeting notes
   - `refactor:` code change with no behaviour change
   - `style:` formatting only
   - `chore:` config, dependencies
5. **Open a pull request** into `main`. Fill in the template and write `Closes #<issue>`.
6. **Get one review from someone else.** CI must be green. Reviewers leave real comments (naming, tests, JSDoc, edge cases) — not just "LGTM".
7. **Squash and merge**, then delete the branch.

Nobody pushes directly to `main` — branch protection enforces this.

## Code rules

- JSDoc on every exported function and React component (`@param`, `@returns`, description).
- React components never call `fetch` directly — use `client/src/services/api.js`.
- No dialogue text hard-coded in code — it lives in `server/src/data/*.json`.
- Run `npm run lint` and `npm test` before pushing.
- Never commit `.env` or API keys. Use `.env.example` for the shape.

## Reviewing a PR

Check that:

- it does what the linked issue's acceptance criteria say;
- there are tests (or a good reason why not);
- names are clear and JSDoc is present;
- UI changes have screenshots and work at 360px width.

## AI use

AI tools are allowed (Tier 3) but must be acknowledged. Add a line to `docs/ai-use.md` whenever AI helped with code, tests, content or writing.
