# Stage 05 — revision review — CR-DESIGN-SYSTEM-031

## What was reviewed
The six files this change changed or added, per `runs/change-29/output/changed-files.md`: the two specs the plan moved to recordings, the two shapes modules, the two recording modules, and the baseline. The quality sensors (`quality-sensors.mjs`) ran over the six code files: 0 open findings. The design ratchet ran over the whole repo (147 files): PASS.

## What was simplified
1. **One source for each matrix.** The header matrix (`NUMBERS`, `DATES`, `EXTRAS`, `LINKED_ABSENT`) and the paging base-shape matrix (`CELLS`, `PLACEMENTS`, `PAGE_SIZES`, `CLASS_NAMES`) now live once, in the shapes modules. Before, each spec carried its own copy. Capture and check import the same module, so they cannot drift.
2. **Paging loop flattened.** The byte-identity test loops over `baseShapes()` (84 shapes, each with its key) and over the label shapes, instead of four nested loops that rebuilt props inline. The count assertion (420) is unchanged.
3. **Duplicate local helpers removed** from `TablePagination.labels.test.tsx` (`noop`, `normaliseIds`, `CELLS`, `PLACEMENTS`), now imported from the shapes module.

## What was considered and rejected
- **Keep the frozen copies and only add a mutation test.** Rejected: the copies import live `Input` and `Button`, so the proof moves with them. That is the weakness the change exists to fix.
- **Split `DocumentHeader()` (RC-04 hook).** Rejected for this change: it is shipped code that DC renders on every document screen, and it is candidate 2 in the approved plan. It needs its own change and its own byte-identity proof. Carried as TD-1.
- **Trim the 531 KB paging recording.** Rejected: the file is an exact record of 84 pairs of server and client markup plus the listbox. Trimming it would weaken the proof. Its size is recorded as K-2.
- **Move `LABEL_SHAPES` into the shapes module.** Rejected: capture never passes `labels`, so the axis belongs only to the check spec.
- **Make the recordings `.tsx` or give them a JSON extension.** Rejected: the locked test requires `.ts` pure data with no imports.
- **Keep the 90-key check implicit.** Rejected: the plan asked for an explicit key-count assertion, so a shrinking matrix cannot pass silently.

## Result
Simplifications 1–3 are behaviour-neutral: the full suite is green (1231/1231) and both matrix counts (90, 84) and the comparison count (420) are asserted.
