# Developer handover — CR-DESIGN-SYSTEM-027 (change-25)

## State now

- Branch `change/cr-design-system-027` in this worktree. Code, tests, render gallery, proof and archive are built and verified (see `runs/change-25/output/test-results.md`).
- Working tree: the six modified files listed in `output/changed-files.md`, plus `runs/change-25/` and the runner's two untracked plan files (not ours; leave them).
- NOT committed, NOT pushed. Not closed: QA is BLOCKED on the DC + CRM re-check.
- `tests/components/__snapshots__/DataTableToolbar.test.tsx.snap` shows as modified after any vitest run (line endings only). Restore it with `git checkout --` before staging.

## Next action (owner first)

1. Owner answers the decision card `runs/current/decisions-pending/CR-DESIGN-SYSTEM-027.md`: run the DC + CRM re-check now (needs the clone approval), or accept the deferral and ship.
2. If run: follow `evidence/dc-crm-recheck.md` § "To close this record". Record counts and frames in `runs/change-25/evidence/`. Update `test-results.md` AC-4 and `global-milestone-scorecard.md` item 14.
3. If deferred by the owner: write the owner's decision into the decision log entry (PROPOSED → ACCEPTED), change the QA verdict in `test-results.md` only with that decision cited, then close.

## Close steps (after the above)

- Context-usage row: `node "d:/Projects/Team Builder/organization/scripts/log-context-usage.mjs" --team sw --project bananaworld-design-system --epic CR-DESIGN-SYSTEM-027 --milestone CR-DESIGN-SYSTEM-027 --status Closed` (not run yet: the row must say Closed only at close).
- Close-pack preflight: `node "d:/Projects/Team Builder/organization/scripts/close-down-check.mjs" --preflight --project "<worktree>" --change change-25 --cr-id CR-DESIGN-SYSTEM-027`.
- Restore the snapshot file, stage explicit files only (`git add` the six code paths plus `runs/change-25/` and the two `runs/current/` files and the decision log), commit with `CR-DESIGN-SYSTEM-027 - <summary>` and the Co-Authored-By line, push `change/cr-design-system-027`, then print `CHANGE_PUSHED: change/cr-design-system-027`. No PR.

## Things a reader must know

- Layout A, pick A. The too-wide figure is never cut. The unit wraps only when it does not fit; the framed panel in the gallery reproduces the picture's width (DEF-2).
- The gallery surfaces (`scripts/design/gallery/surfaces.tsx`) are part of this change: they draw the screens the picture shows. Do not change the mockup or the pictures.
- The `sitsInHiddenBox` guard has no spec (K-4). A `display: contents` spec is the cheapest next addition.
- Gitleaks: no config change needed; the nightly run 49061745471 is the proof (`evidence/gitleaks.md`).
- The battery restores sources byte for byte; it takes about 4 minutes and needs the worktree clean of other edits. Re-run it after any change to a mutated file.

## Artifacts to read first

`runs/change-25/output/test-results.md` (QA verdict and ACs) · `output/changed-files.md` · `output/known-issues.md` (K-1 is the open item) · `evidence/dc-crm-recheck.md` · `evidence/gitleaks.md` · `evidence/browser-proof/CR-DESIGN-SYSTEM-027.proof.mjs` · `evidence/frames/`.
