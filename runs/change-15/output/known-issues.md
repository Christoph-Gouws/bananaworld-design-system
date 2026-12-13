# Known issues — CR-DESIGN-SYSTEM-017

**Plan premise check (fresh `main` @ `0c1d989`, the plan's cited lines):**
- `pnpm-lock.yaml` postcss@8.4.31 at lines 1496, 2904, 2931 — as the plan says. Still there before this change.
- `ci.yml` test job at 41-53 — as the plan says. `sast` at 105-119 with `returntocorp/semgrep-action@v1` — as the plan says.
- `dependabot.yml` had no `ignore:` — as the plan says.
- Postgres: no service container in any workflow — as the plan says (N/A).
- eslint not a dependency — as the plan says.
- **Moved, approach still holds:** `ci.yml` now also has a fifth job, `Design Ratchet` (merged in `0c1d989`, before the plan was written). It is not in the plan's required-check list; the plan's open question 1 asks the owner about it, and the owner approved the plan with the default (not required). Recorded in the PR body.
- **Moved:** the postcss alerts' first patched versions are 8.5.12 (GHSA-6g55) and 8.5.18 (GHSA-r28c), so the plan's P = 8.5.18 is the value used.

**Open items and limits:**
- **K-1 Full local Semgrep scan not run.** The session's approval gate refused the pip install in a scratch venv. The rewritten SAST job is the proof on the PR. The "was the old action diff-aware" question (plan open question 3) was answered from green run `45347649224`: the log says "Scan was limited to files changed since baseline commit", so `--baseline-commit` on pull requests is kept.
- **K-2 Semgrep pinned to 1.189.0.** Dependabot does not track pip in this repo. Re-pin by hand when the rules or engine need it.
- **K-3 Pre-existing moderate `next` advisories remain** in `pnpm audit --prod`: GHSA-7qx7-33qx-rqx2, GHSA-f3mh-rxg3-f5g2, GHSA-pc58-hwjq-p385 (fixed in next 15.5.29; the floor is `^15.5.28`). Out of this change's scope (the request names postcss only), not blocking (`--audit-level=high`). Candidate for a later `next` floor change.
- **K-4 Open Dependabot alerts outside this change's scope:** `next` medium (K-3), `@vitest/mocker` medium, `vite` high GHSA-587h-7wmj-h5pm (first patched 8.1.6) and others. The vite alert is dev-only (not in `pnpm audit --prod`), and is not in the request.
- **K-5 Required checks are an owner settings step.** This change records the list (PR body) and does not change repository settings. Exact names: `Typecheck`, `Test — pricing & sales-order engines`, `Dependency Audit`, `SAST — Semgrep CE`, `Secret Scanner — Gitleaks`. Optional sixth: `Design Ratchet` (owner default: not required).
- **K-6 Postcss ignores left in place (inert after the floor).** `auditConfig.ignoreGhsas` still holds GHSA-6g55-p6wh-862q and GHSA-r28c-9q8g-f849. They match nothing now; retire them in a separate change. Added to the inert-retirement list here as the plan asks. The older inert entries from `package.json` are listed in `runs/change-08/output/known-issues.md`.
- **K-7 Medium postcss alerts #13 (GHSA-fxqj-rqcc-2cmp, first patched 8.5.23) and #1 (GHSA-qx2v-qp2m-jg93, 8.5.10)** are open against the lock's postcss copy. After this change the lock has only 8.5.32, above both. Expected to auto-close on merge; the conductor verifies.
- **K-8 Dependabot config validation and the first grouped PR** are post-merge checks, not claimed here.
- **K-9 The owner's branch ruleset** (id 18427792) was not read or changed here. The plan asked for a comparison against the current required list if readable; that comparison was not made, so none is claimed.
