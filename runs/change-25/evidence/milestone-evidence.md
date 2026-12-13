# Milestone evidence — CR-DESIGN-SYSTEM-027 (change-25)

| Field | Value |
|---|---|
| Unit | Change Request CR-DESIGN-SYSTEM-027 (not an epic, not a milestone) |
| Branch | `change/cr-design-system-027`, off `origin/main` `677e637` |
| Layout · ship mode | **A** · **on-green** (owner: "plan APPROVED (layout A) — ship on-green") |
| Status | **BUILT. Not closed: QA BLOCKED on the DC + CRM re-check; owner decision pending** |

## Discrete artifacts (cited by path)

- Stage 04: `runs/change-25/output/test-results.md` (QA verdict: **BLOCKED**, AC-4 not met; all other criteria MET) · `defect-log.md` · `deployed-verification.md` (N/A: no deploy).
- Stage 05: `runs/change-25/output/revision-review.md` · `readable-code-scorecard.md` (PASS, 11/11) · `centrality-scorecard.md` (PASS, 8/8).
- `runs/change-25/output/changed-files.md` · `known-issues.md` · `implementation-summary.md`.

## Gates

| Gate | Result | Artifact |
|---|---|---|
| Locked tests | 33/33 pass (locked file unedited) | `test-results.md` |
| Full suite | 1268/1268 pass, 54 files | `test-results.md` |
| Typecheck | clean | `test-results.md` |
| Mutation battery | 20/20 red | `output/mutation-battery.mjs` |
| Browser proof | 11/11 | `evidence/browser-proof/CR-DESIGN-SYSTEM-027.proof.mjs` |
| Design ratchet | PASS (no `--update`) | `test-results.md` |
| Audit (high) | passes; 3 moderate pre-existing | `test-results.md`, K-9 |
| Quality sensors | 0 open | `output/readable-code-scorecard.md` |
| Gitleaks (CR-022 F2) | NO LONGER HOLDS | `evidence/gitleaks.md` |
| DC + CRM re-check | **NOT RUN** | `evidence/dc-crm-recheck.md` |

## Manual Verification (the owner's picture, drawn and compared)

**Screen 1 — `stat-row-phone` (390 px).** Steps: open the render gallery at 390 px (`render-surfaces.mjs --surfaces stat-row-phone`). Expected: two summary tiles inside the picked panel; "2 814,00" with "pal." dropped under it; "12 345 678" whole in its tile. Actual: as expected (`evidence/frames/render-390/stat-row-phone.png`, and browser S1/S2 frames `browser-stat-row-phone@390.png`, `browser-unit-dropped@390.png`).

**Screen 2 — `link-waiting` (390 and 1440 px).** Steps: open the gallery with `link-waiting`; after 150 ms the waiting circles show. Expected: the icon-only link's circle just past the icon; the word link's circle just after "Orders". Actual: as expected (`evidence/frames/render-390/link-waiting.png`, `render-1440/link-waiting.png`, `browser-link-waiting@390.png`, `@1440.png`).

The runner's reviewer compares the committed, pushed screens with the owner's pictures after every stop. This build has not been pushed, so that comparison has not happened yet.

## Operator-visible change (for the SOP owner)

SOP owed: `SOP owed: the packhouse summary tiles on a phone — a figure too wide for its tile now shows in full and runs past the edge (it is no longer cut); a unit that does not fit beside its figure drops to a line under it; a menu link's waiting circle sits just past an icon-only link's icon, not after its hidden name.` This repo has no operator SOP. The packhouse's SOP names the summary tiles when the packhouse pins 0.16.1.

## Stage 07 amendments

Not owed. This change alters no rule, contract or workflow. Pick A keeps the approved design rule "a value is never broken or truncated" (D-7), so no source document changes. Reason stated, not skipped.

## Migrations

None. No database in this package.

## Technical debt

None new. `runs/change-25/technical-debt.md` not created (no debt).

## Roll-ups

- `evidence/global-milestone-scorecard.md` — the gate table above, scored.
- `evidence/developer-handover.md` — next agent and next action.
- `evidence/dc-crm-recheck.md`, `evidence/gitleaks.md`.
