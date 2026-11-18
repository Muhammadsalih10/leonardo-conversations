#!/usr/bin/env bash
# One-off setup: creates labels, weekly milestones and one issue per requirement.
# Run ONCE from the repo folder after pushing the first commit:
#   gh auth login            (first time only)
#   bash scripts/setup-github.sh
set -euo pipefail

echo "== Labels =="
label() { gh label create "$1" --color "$2" --description "$3" --force; }
label frontend      1d76db "React client"
label backend       5319e7 "Express server / engine"
label content       c5def5 "Dialogue writing & historical research"
label testing       0e8a16 "Tests and QA"
label security      b60205 "Security & robustness"
label docs          fbca04 "Docs, diagrams, report"
label design        d4c5f9 "Wireframes, UX, visual design"
label feature       a2eeef "New feature"
label bug           d73a4a "Something isn't working"
label "priority: must"   e11d21 "MoSCoW: Must have"
label "priority: should" fbca04 "MoSCoW: Should have"
label "priority: could"  c2e0c6 "MoSCoW: Could have"

echo "== Milestones =="
repo=$(gh repo view --json nameWithOwner -q .nameWithOwner)
milestone() {
  gh api "repos/$repo/milestones" -f title="$1" -f due_on="$2T23:59:59Z" -f description="$3" >/dev/null \
    && echo "created: $1" || echo "skipped (exists?): $1"
}
milestone "Sprint 1 – Setup & design"      2026-11-23 "Repo, requirements, wireframes, schema, architecture"
milestone "Sprint 2 – Core build"          2026-11-30 "All Must-have requirements working end to end"
milestone "Sprint 3 – Depth & features"    2026-12-07 "Should-haves, more dialogue, user testing"
milestone "Sprint 4 – Polish & submission" 2026-12-14 "Coulds, fixes, report, video, zip"

echo "== Issues =="
# Format: "ID|Title|area label|priority|milestone"
issues=(
  "SETUP|Agree and commit the requirements (docs/requirements.md)|docs|must|Sprint 1 – Setup & design"
  "SETUP|Wireframes: landing, chat, journal, ending (mobile + desktop)|design|must|Sprint 1 – Setup & design"
  "SETUP|Visual style guide and CSS design tokens|design|must|Sprint 1 – Setup & design"
  "SETUP|Agree API contract between client and server (docs/api.md)|backend|must|Sprint 1 – Setup & design"
  "SETUP|Design dialogue JSON schema|backend|must|Sprint 1 – Setup & design"
  "SETUP|Architecture diagram|docs|must|Sprint 1 – Setup & design"
  "SETUP|Research Leonardo: key events, sources, personality notes|content|must|Sprint 1 – Setup & design"
  "FR 1.1|Store all dialogue as JSON nodes|backend|must|Sprint 2 – Core build"
  "FR 1.2|Validate dialogue files against a schema at startup|backend|must|Sprint 2 – Core build"
  "FR 1.3|Server-side conversation engine|backend|must|Sprint 2 – Core build"
  "FR 1.4|REST API: start, choose, state, restart|backend|must|Sprint 2 – Core build"
  "FR 1.5|Reject unavailable choices with 4xx|backend|must|Sprint 2 – Core build"
  "FR 2.1|Choices change state variables (trust, mood, topics)|backend|must|Sprint 2 – Core build"
  "FR 2.2|Conditional choices|backend|must|Sprint 2 – Core build"
  "FR 2.3|At least 3 distinct endings|content|must|Sprint 3 – Depth & features"
  "FR 2.4|Leonardo's tone reflects trust|content|should|Sprint 3 – Depth & features"
  "FR 2.5|Don't repeat already-asked questions|backend|should|Sprint 3 – Depth & features"
  "FR 3.1|Chat history with distinct message styles|frontend|must|Sprint 2 – Core build"
  "FR 3.2|Choice buttons that send the choice to the API|frontend|must|Sprint 2 – Core build"
  "FR 3.3|Typing indicator before Leonardo replies|frontend|should|Sprint 3 – Depth & features"
  "FR 3.4|Leonardo portrait reflecting mood|frontend|should|Sprint 3 – Depth & features"
  "FR 3.5|Loading, error and retry states|frontend|must|Sprint 2 – Core build"
  "FR 3.6|Restart with confirmation|frontend|must|Sprint 2 – Core build"
  "FR 4.1|Resume conversation after refresh|backend|should|Sprint 3 – Depth & features"
  "FR 4.2|Ending screen with path summary and endings found|frontend|should|Sprint 3 – Depth & features"
  "FR 5.1|Notebook/journal of discovered facts|frontend|should|Sprint 3 – Depth & features"
  "FR 5.2|Each fact linked to a historical source|content|should|Sprint 3 – Depth & features"
  "FR 5.3|Interactive timeline of Leonardo's life|frontend|could|Sprint 4 – Polish & submission"
  "FR 6.1|Free-text questions with own intent matcher|backend|should|Sprint 3 – Depth & features"
  "FR 6.2|Dialogue graph checker script in CI|testing|could|Sprint 4 – Polish & submission"
  "FR 6.3|Dialogue graph visualiser|backend|could|Sprint 4 – Polish & submission"
  "FR 7.1|Optional LLM fallback via Express|backend|could|Sprint 4 – Polish & submission"
  "FR 7.2|Toggle AI replies on/off|frontend|could|Sprint 4 – Polish & submission"
  "NFR 1.1|Start a conversation within 10s, no instructions|design|must|Sprint 3 – Depth & features"
  "NFR 1.2|User testing survey (4/5 users rate 4+)|testing|should|Sprint 3 – Depth & features"
  "NFR 2.1|WCAG 2.2 AA: contrast, keyboard, focus|frontend|must|Sprint 3 – Depth & features"
  "NFR 2.2|Screen-reader live region and alt text|frontend|must|Sprint 3 – Depth & features"
  "NFR 2.3|Respect prefers-reduced-motion|frontend|should|Sprint 3 – Depth & features"
  "NFR 3.1|Responsive 360–1920px, 44px touch targets|frontend|must|Sprint 2 – Core build"
  "NFR 4.1|API p95 under 200ms|testing|should|Sprint 4 – Polish & submission"
  "NFR 4.2|Lighthouse mobile performance 80+|frontend|should|Sprint 4 – Polish & submission"
  "NFR 5.1|Schema-validate every request body|security|must|Sprint 2 – Core build"
  "NFR 5.2|Helmet, restricted CORS, rate limiting|security|must|Sprint 2 – Core build"
  "NFR 5.3|No secrets in repo; .env.example|security|must|Sprint 1 – Setup & design"
  "NFR 5.4|Length-limit and safely render free text|security|must|Sprint 3 – Depth & features"
  "NFR 5.5|npm audit clean (high/critical)|security|should|Sprint 4 – Polish & submission"
  "NFR 6.1|Central error handler, 404 JSON|backend|must|Sprint 2 – Core build"
  "NFR 6.2|Frontend recovers from network loss|frontend|should|Sprint 3 – Depth & features"
  "NFR 7.1|JSDoc on all significant code (lint-enforced)|docs|must|Sprint 1 – Setup & design"
  "NFR 7.2|ESLint + Prettier enforced in CI|testing|must|Sprint 1 – Setup & design"
  "NFR 7.3|80% coverage on engine and API|testing|should|Sprint 4 – Polish & submission"
  "NFR 7.4|New dialogue via JSON only|backend|must|Sprint 2 – Core build"
  "NFR 8.1|Every historical claim traceable to a source|content|should|Sprint 3 – Depth & features"
)

for row in "${issues[@]}"; do
  IFS='|' read -r id title area prio ms <<<"$row"
  if [[ "$id" == "SETUP" ]]; then full="$title"; else full="$id – $title"; fi
  body="Requirement: **${id}**

See the requirements doc for rationale and acceptance criteria.

## Acceptance criteria
- [ ] _copy from the requirements doc_"
  gh issue create --title "$full" --body "$body" \
    --label "$area" --label "priority: $prio" --milestone "$ms" >/dev/null
  echo "created: $full"
done

echo "Done. Next: create a Projects board and add these issues to it (see docs/github-setup.md)."
