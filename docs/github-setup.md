# GitHub setup (one-off, done by the GitHub lead)

Tick these off as you go — and take a screenshot of each settings page for the report.

## 1. Create the repo and push this starter

```bash
# unzip the starter, then inside the folder:
git init -b main
git add .
git commit -m "chore: initial project scaffold"
gh repo create leonardo-conversations --private --source . --push
```

(Or create the repo on github.com, then `git remote add origin <url>` and `git push -u origin main`.)

## 2. Add the team

Settings → Collaborators → add all three teammates (Write access). Also add the unit leader if asked.

## 3. Protect `main`

Settings → Branches → Add branch ruleset (or classic rule) for `main`:

- [ ] Require a pull request before merging
- [ ] Require 1 approval
- [ ] Dismiss stale approvals when new commits are pushed
- [ ] Require status checks to pass → select **Lint, test and build** (appears after CI has run once)
- [ ] Block force pushes
- [ ] Do not allow bypassing (applies to admins too — including you)

## 4. Security

Settings → Code security:

- [ ] Dependabot alerts and security updates: on
- [ ] Secret scanning and push protection: on

## 5. Labels, milestones and issues

```bash
bash scripts/setup-github.sh
```

## 6. Projects board

Projects → New project → **Board**. Columns: Backlog, To Do, In Progress, In Review, Done.

- [ ] Add all issues to the board (Projects → "Add items" → filter `repo:<you>/leonardo-conversations`)
- [ ] Workflows: auto-move to Done when an issue is closed, and to In Review when a PR is opened
- [ ] Link the project to the repo

## 7. Team kickoff

- [ ] Walk the team through CONTRIBUTING.md
- [ ] Everyone clones, runs `npm install` and `npm run dev`, and opens one small PR (e.g. their name in the README) — this proves the workflow works and gets everyone's first commit in on day one.
