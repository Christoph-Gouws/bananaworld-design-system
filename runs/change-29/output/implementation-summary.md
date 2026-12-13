# Implementation summary — CR-DESIGN-SYSTEM-031

**Plan facts re-verified against the fresh copy of `main` (96fdf08): everything still as described.** The eight duplicated helpers sit where the plan cites (`DocumentHeader.tsx` 387, 436, 497, 511, 523, 532, 539; `TablePagination.tsx` 236), the frozen copies still import the live `Input`/`Button`, and the two specs match the plan's line references. The approved approach holds.

## What was built
Candidate 1 of the plan: replace the two frozen **source** copies with frozen **recorded output**, prove the recording is faithful before deleting the copies, then lower the design baseline.

| Commit | Content |
|---|---|
| `1bd0d20` | Step 1: shapes modules (shared matrices), the two recordings captured from the frozen copies, and a temporary faithfulness spec (5/5 green: 90 header shapes and 84 paging shapes plus the listbox, equal in both directions). A one-off capture spec wrote the recordings and was deleted before the commit. |
| `14b7c07` | Step 2: both byte-identity specs switched to the recordings; the two frozen copies and the temporary faithfulness spec deleted; `quality/design-baseline.json` lowered by `--update` (9 counts down, none up). |
| close-out commit (this session) | Corrected the recording headers (DEF-1); the close pack under `runs/change-29/`; the handover, active-milestone and decision-log entries. |

## Nothing shipped moved
No `src/` byte, no export, no default, no `package.json` field. Every existing caller in DC, CRM, RMS, org-admin and packhouse renders byte-identically, by construction: the change touches only `tests/` and the baseline, and the package exposes only `src/`. No consumer pin moved.

## Counts
Final suite 1231 of 1231 green (52 files). Before the build, 1022 passed, 21 failed (locked), 187 skipped (locked). See `runs/change-29/output/test-results.md`.

## Not done (and why)
- The rule-site list in the plan was re-checked by search and matches the code: no site was missed. The shipped copies stay (marked *leave*).
- Candidates 2 and 3 of the plan were not built: the owner's choice is pending (see the owner brief in the plan).
