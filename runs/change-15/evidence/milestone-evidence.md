# Milestone evidence — CR-DESIGN-SYSTEM-017

Project: bananaworld-design-system · Unit: Change Request (archived `runs/change-15/`) · Date: 2026-12-13 · Layout n/a (not UI-bearing) · Ship mode on-green

## Artifacts (pointers only)
| Artifact | Path | Status |
|---|---|---|
| Test results + QA verdict | `runs/change-15/output/test-results.md` | PASS for build-observable criteria; AC-4 live half pending the PR's CI run |
| Defect log | `runs/change-15/output/defect-log.md` | 1 found (own edit), fixed; none open |
| Deployed verification | `runs/change-15/output/deployed-verification.md` | N/A (shared package; nothing deployed) |
| Revision review | `runs/change-15/output/revision-review.md` | done |
| Readable code / Centrality | `runs/change-15/output/readable-code-scorecard.md`, `centrality-scorecard.md` | PASS 11/11, PASS 8/8 (machine-filled; judgment rows answered) |
| Changed files, known issues, summary | `runs/change-15/output/changed-files.md`, `known-issues.md`, `implementation-summary.md` | present |
| Technical debt | none — no file (nothing knowingly left) | — |

## Does this change draw anything?
No. The change is config only: `package.json` (one override), `pnpm-lock.yaml` (regenerated), `.github/dependabot.yml` (ignore rules) and `.github/workflows/ci.yml` (the SAST job). No component, screen, panel, badge, message or control a person looks at is added or altered, and `src/` is untouched. So no browser proof was owed; the proof is the test suite and the CI run.

## Manual verification
N/A — no operator-facing behaviour. Verifiable steps for the owner (settings, not screens):
1. In GitHub: Settings → Rules → ruleset "main protection" (id 18427792): add as required the five checks listed in the PR body. Expected: they show as required on the next PR. Actual: not done by the session (owner step).
2. On the PR: `gh pr checks` shows Typecheck, Test — pricing & sales-order engines, Dependency Audit, SAST — Semgrep CE, Secret Scanner — Gitleaks, and Design Ratchet, all green. Actual: pending CI.

## Stage 07 amendments
No `source-documents/active/*` rule, contract or workflow changed by this change. The decision log gained an entry (CR-DESIGN-SYSTEM-017). The CI workflow file is repo config, not a governed workflow document.

## Operator SOP / user manual
N/A — this package has no operator SOP or user manual, and no app changes in this run, and nothing an operator can see or press changes. No `SOP owed` item.

## Not run / not claimed
- A local full Semgrep scan (install refused by the approval gate; see `known-issues.md` K-1).
- Green CI on the PR, the required-check settings, the postcss alerts auto-closing, and the first grouped Dependabot PR: all post-push / post-merge, observed by the conductor.
- The DC and CRM re-check: not needed — no consumer pin moves and no export changed.
- The archive-folder template `_kernel/universal-templates/MILESTONE_EVIDENCE_TEMPLATE.md` was not read: it lies outside this worktree and the session had no permission for it. This file follows the shape of the previous change's evidence file instead.
