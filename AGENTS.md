# AGENTS.md

Standing rules for AI agents and contributors working on this repository.

## Git workflow

- Work on branch `fix/repo-review-14-dec`. Never commit directly to `main`.
- Never rewrite existing commit history. No force push, no amend/rebase of published commits.
- Use small, meaningful commits, one per fix, with clear conventional messages
  (e.g. `fix: scope users and roles routes to association`, `docs: ...`, `test: ...`).
- Do not push, create a pull request, or merge without explicit permission from the repository owner.
- Pull requests into `main` must use `.github/pull_request_template.md`.

## Preservation rules

- Preserve the visitor website design, content, layout, colours, typography, headings,
  images, navigation, dark/light themes, and responsiveness unless a specific fix requires a change.
- Preserve existing admin functionality unless a specific security or usability fix requires a change.
- Do not delete existing features, redesign the UI, or replace the implementation.
- Never invent association facts, credentials, secrets, or configuration values.
- Do not expose secrets in code, commits, logs, or pull request descriptions.

## Verification

- Run the relevant tests after each fix, then the full `npm run ci` from the repository root.
- Report only actual test results. Never invent or assume passing results.
- Explain which files will change and why before each major change.

## Reviewing a pull request

A fresh agent session reviewing a pull request against this file must check that:

- The PR targets `main` from `fix/repo-review-14-dec` and contains no history rewrite.
- Commits are small and clearly messaged, one fix per commit.
- No visitor design/content or admin functionality was changed without a stated reason.
- `npm run ci` results are recorded in the PR's "How I tested" section.
- Nothing was pushed, merged, or force-pushed without the owner's explicit permission.
