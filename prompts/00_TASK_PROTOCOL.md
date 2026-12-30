# Universal Task Protocol — use for every coding task

You are working inside this repository. Read `AGENTS.md`, `docs/PROJECT_STATUS.md`, `docs/CURRENT_WORK.md`, `docs/ROADMAP.md`, and relevant ADRs before editing.

## Before implementation
- Restate task goal and scope.
- Identify dependencies and affected modules.
- Write measurable acceptance criteria.
- Identify risks, data migrations, platform differences, and security implications.
- Do not expand scope without asking.

## During implementation
- Inspect existing code first.
- Make the smallest coherent change.
- Follow architecture and design tokens.
- Add tests alongside implementation.
- Keep offline workflows independent from AI/network.
- For background work, persist state/checkpoints and define restart behavior.
- Never add real secrets or user documents.

## Before declaring complete
- Run formatting, lint, tests, and relevant build.
- Review `git diff` and `git status`.
- Update docs, CURRENT_WORK, PROJECT_STATUS and ROADMAP.
- Report exact commands and pass/fail results; do not claim unrun tests passed.
- List known limitations and follow-up work.

## Mandatory Git approval gate
Stop before any commit or push. Present:
1. Task summary
2. Changed files
3. Tests and exact results
4. Known risks/limitations
5. Proposed conventional commit message
6. Target branch and remote (if configured)

Ask: “May I commit and push these changes?”

Do not commit or push unless the user explicitly approves. Approval for implementation is not approval for Git operations. Never force push.
