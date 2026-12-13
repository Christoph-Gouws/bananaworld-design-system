# CR-DESIGN-SYSTEM-017 — Independent acceptance tests

Written from the approved plan (`CR-DESIGN-SYSTEM-017.md`) before any build code exists. This change touches only config (`package.json`, `pnpm-lock.yaml`, `.github/dependabot.yml`, `.github/workflows/ci.yml`), so the behaviour these tests can observe is what those files say. They follow the repo's existing precedent for config tests (`tests/lib/package-overrides.test.ts`: read the file from disk, assert on it).

**They run in CI.** All three files are under `tests/lib/`, which the `engines` vitest project includes (`vitest.config.ts`). The CI job `Test — pricing & sales-order engines` runs `pnpm test` → `vitest run`. None of them is behind a feature switch or skip condition. No new dependency is used: no YAML parser is declared, so the YAML files are read by their line structure, with comments stripped. A comment that mentions the old action therefore does not count as using it.

## Acceptance criteria (derived from plan §2.1–§2.5)

- **AC-1** postcss alerts fixed by a `pnpm.overrides` floor (taken, not ignored); lock regenerated; no postcss below the floor; the two postcss `ignoreGhsas` entries left in place; existing floors untouched.
- **AC-2** Dependabot `npm` entry ignores **major** updates only of typescript, vitest, eslint. Minor and patch updates still flow. `github-actions` entry untouched.
- **AC-3** SAST job runs without Docker Hub: pip-installed semgrep, same three rule packs, still blocking (`--error`), no login secrets, same job id/name and permissions. No workflow pulls an anonymous Docker Hub image (the postgres-to-ECR item is N/A here; this guard covers it).
- **AC-4** The five required checks exist under their exact names, run on every PR to main, are not conditionally skippable and are not weakened.
- **AC-5** Additive-only: nothing a consumer sees moves (peerDependencies, files, exports).

## Test → criterion map

| File | Test | Proves |
|---|---|---|
| `tests/lib/cr-design-system-017-postcss.test.ts` | AC-1 package.json carries a postcss override floor of the form `postcss@<P`: `^P` | AC-1 |
| 〃 | AC-1 the floor is above the vulnerable postcss@8.4.31 that `next` pinned | AC-1 |
| 〃 | AC-1 the floor is written up in a `//overrides*` note that names postcss, the floor and the advisory | AC-1 (established note style) |
| 〃 | AC-1 the lockfile was regenerated: its overrides block records the same postcss floor | AC-1 |
| 〃 | AC-1 no postcss below the floor remains anywhere in the lockfile (8.4.31 is gone) | AC-1, the actual fix rather than the ignore |
| 〃 | AC-1 the two postcss audit ignores are LEFT IN PLACE | AC-1 (plan §2.1: retirement is its own change) |
| 〃 | AC-1 the existing override floors are untouched (none removed or lowered) | AC-1 / no regression |
| 〃 | AC-5 peerDependencies are NOT tightened | AC-5 |
| 〃 | AC-5 the published files list is still src only | AC-5 |
| 〃 | AC-5 every existing export entry is still present and points where it did | AC-5 (superset check, so future additive exports still pass) |
| `tests/lib/cr-design-system-017-dependabot.test.ts` | the file still declares both update entries | AC-2 precondition |
| 〃 | AC-2 the npm entry ignores {typescript, vitest, eslint} MAJOR updates (×3) | AC-2 |
| 〃 | AC-2 {dep} minor and patch updates still flow (×3) | AC-2: what must NOT happen (minor/patch blocked, or a `versions:` range) |
| 〃 | AC-2 no ignore rule anywhere blocks minor or patch updates, or ignores a dependency outright | AC-2 |
| 〃 | AC-2 the grouped npm update still takes every dependency | AC-2 |
| 〃 | AC-2 the github-actions entry is untouched | AC-2 / plan §2.2 |
| 〃 | AC-2 the file has no tab characters | AC-2 (config validity guard) |
| `tests/lib/cr-design-system-017-ci-workflow.test.ts` | AC-3 job id `sast` and name `SAST — Semgrep CE` kept byte-identical | AC-3 / AC-4 (ruleset context) |
| 〃 | AC-3 the Docker-image returntocorp/semgrep-action is gone from the SAST job | AC-3 |
| 〃 | AC-3 the SAST job pulls no container image | AC-3 |
| 〃 | AC-3 semgrep is installed with pip (no Docker) | AC-3 |
| 〃 | AC-3 the scan uses the SAME three rule packs as before | AC-3 |
| 〃 | AC-3 a finding still FAILS the job (--error), and nothing swallows the failure | AC-3 (same blocking behaviour) |
| 〃 | AC-3 no login secret is used to scan | AC-3 |
| 〃 | AC-3 the SAST job's permissions are unchanged | AC-3 / plan §2.3 |
| 〃 | AC-3 no workflow in the repo still uses the Docker-Hub semgrep action or a docker:// step | AC-3 (repo-wide) |
| 〃 | AC-3 any container image a workflow names comes from a named registry, never anonymous Docker Hub | AC-3 + the postgres/ECR item (N/A today; guard) |
| 〃 | AC-4 the PR Check Suite runs on pull requests to main | AC-4 |
| 〃 | AC-4 check "{name}" exists under that exact name and is not conditionally skipped (×5) | AC-4 |
| 〃 | AC-4 the Test check really runs the suite | AC-4 |
| 〃 | AC-4 the Dependency Audit is not weakened | AC-4 / COMP-04 never-weaken rule |
| 〃 | AC-4 the Typecheck check still runs pnpm typecheck | AC-4 |
| 〃 | AC-4 the Gitleaks check still runs gitleaks over full history | AC-4 |

## What these tests could NOT check, and why

- **That every check is green on the PR** (`gh pr checks`). This is a fact about a CI run, and a test inside that run cannot observe it. The conductor/reviewer verifies it.
- **That the audit is green because of the fix and not the ignore.** The tests do the static half: no postcss below the floor appears in the lock, so no locked postcss version matches the advisories. The live half is the plan's `pnpm audit` run with the ignores temporarily removed. That needs the network and the registry advisory database, so the build records it as evidence.
- **The exact patched postcss version P.** The build reads it from the advisory API (plan open question 2). The tests take P from the override key and check consistency: P is above 8.4.31, the lock's overrides block records P, and no lock entry is below P.
- **Whether `--baseline-commit` is present.** The plan leaves this to the build (open question 3: keep it only if the old action was diff-aware). The tests require neither its presence nor its absence.
- **That Dependabot's config validation passes, and its effect on the next grouped PR.** Validation is GitHub's own check. The effect can only be seen after merge (plan §2.2: a post-merge check).
- **That the owner marks the five checks required in ruleset 18427792, and the PR-body list.** These are repository settings and PR text, not files in the repo. The tests do lock in the five exact job names the list must quote.
- **Two-alert auto-close after merge.** The conductor checks this through the alerts API.
- **`git diff --stat main -- src` is empty / the test count matches main's.** The CI test job checks out without the main ref (no `fetch-depth: 0`), so a test that shells out to git would fail or skip there. The AC-5 tests cover the consumer-facing surface (exports, peerDependencies, files) instead. The src-diff and test-count checks stay with the reviewer.
