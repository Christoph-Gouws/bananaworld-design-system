# Developer handover — CR-DESIGN-SYSTEM-017

**Next agent, next action:** Read the PR's CI results (`gh pr checks`) once the conductor opens the PR. Confirm all five required checks plus Design Ratchet are green. If one is red, fix on `change/cr-design-system-017` with a commit that carries CR-DESIGN-SYSTEM-017.

**Current state:** config only. Branch pushed; no PR opened by this session (the conductor opens it after reviews). Nothing in `src/` changed. Locked tests pass (41/41); full suite 1012/1012; typecheck clean; design ratchet PASS; `pnpm audit --prod --audit-level=high` exit 0 with 3 pre-existing moderate `next` advisories.

**Where to look:**
- What changed and why: `runs/change-15/output/implementation-summary.md`, `changed-files.md`.
- Proof of the postcss fix (not the ignore): `output/test-results.md`, row "Postcss proof".
- Owner settings step (required checks list): PR body and `output/known-issues.md` K-5.
- Open follow-ups: `output/known-issues.md` K-1 (local semgrep not run), K-3 (next moderates), K-6 (inert postcss ignores to retire), K-7 (auto-close of medium postcss alerts).

**Do not:** raise any `ignoreGhsas` entry to make audit pass; bump any consumer pin; touch the three Dependabot majors (planned upgrade work).
