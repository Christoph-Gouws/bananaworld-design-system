# Test results — CR-DESIGN-SYSTEM-017

Command runs (local, Windows, Node 24.22.1, pnpm 10.33.2, locked install `pnpm install --frozen-lockfile` then `pnpm install` after the postcss floor):

| Command | Result |
|---|---|
| `pnpm vitest run tests/lib/cr-design-system-017-ci-workflow.test.ts tests/lib/cr-design-system-017-dependabot.test.ts tests/lib/cr-design-system-017-postcss.test.ts` | 3 files, **41/41 pass** (locked acceptance tests) |
| `pnpm test` (full suite, includes the locked tests) | 49 files, **1012/1012 pass** (React act() warnings in stderr are pre-existing, not failures) |
| `pnpm typecheck` | clean (tsc --noEmit, no output) |
| `node scripts/quality/design-ratchet.mjs --changed-since origin/main` | **PASS** — 142 files scanned, 19 counts, none higher than baseline; no over-the-line function grew |
| `pnpm audit --prod --audit-level=high` | exit 0 — only 3 **moderate** advisories remain (all `next`, see known-issues K-3); no high |
| Postcss proof: `pnpm audit --prod` with the two postcss `ignoreGhsas` entries **temporarily removed** (local only, restored, not committed) | **0 postcss advisories** — the fix is the floor, not the ignore |
| YAML syntax of `.github/dependabot.yml` and `.github/workflows/ci.yml` (PyYAML safe_load) | parses |
| `git diff --stat origin/main -- src` | empty (no src change) |

## Acceptance criteria (plan §2, locked tests in `tests/lib/cr-design-system-017-*.test.ts`)

| ID | Criterion | Verdict | Evidence |
|---|---|---|---|
| AC-1 | postcss fixed by a `pnpm.overrides` floor (`postcss@<8.5.18: ^8.5.18`), lock regenerated, no postcss below floor, two ignores left in place, existing floors untouched | **MET** | postcss test file 9/9; lock overrides block records the floor; lock has only `postcss@8.5.32` |
| AC-2 | Dependabot npm entry ignores semver-MAJOR of typescript, vitest, eslint; minor/patch flow; github-actions untouched | **MET** | dependabot test file 9/9 |
| AC-3 | SAST without Docker Hub: pip-installed semgrep, same 3 packs, `--error`, no secrets, job id/name and permissions unchanged, no docker:// or anonymous Docker Hub image anywhere | **MET** (static) | ci-workflow test file; the live proof is the SAST job on the PR (see AC-4) |
| AC-4 | The five required checks exist under exact names, run on PRs to main, are not conditionally skipped or weakened | **MET** (static) — **live green on the PR is PENDING** | ci-workflow test file. Whether each check is green on the PR cannot be observed before push; the conductor reads `gh pr checks` after CI runs (see `known-issues.md` K-5) |
| AC-5 | Additive only: peerDependencies not tightened, `files` = src, every existing export unchanged | **MET** | postcss test file (AC-5 block) |

## Manual verification
None. No UI, no screen, no app behaviour changed — see `milestone-evidence.md` ("Does this change draw anything?").

## Not run
- A full local `semgrep scan` with no baseline. Semgrep's install into a scratch venv was refused by the session's approval gate, so the full scan is not run here. The rewritten SAST job runs the full-scope equivalent on the PR; see known-issues K-1.
- Dependabot config validation by GitHub itself and the first grouped PR after merge (plan §2.2: post-merge check).

Overall QA verdict: **PASS** for every criterion the build can observe. AC-4's live half is pending the PR's CI run and is named as pending, not claimed.
