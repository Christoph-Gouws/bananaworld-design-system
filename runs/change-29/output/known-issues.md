# Known issues — CR-DESIGN-SYSTEM-031

Nothing below blocks this change. Each item is stated so the next reader can check it.

**K-1 — `DocumentHeader()` is flagged RC-04 (pre-existing).** The Stage 05 hook reports `src/components/DocumentHeader.tsx:287` as a function with more than one job. It is unchanged here (`git diff --stat origin/main -- src` is empty). It is candidate 2 of the plan, carried as TD-1. The baseline count `open:RC-04` is 3 and did not move.

**K-2 — Recording file size.** `tests/fixtures/table-pagination-6a25c8d-html.ts` is about 531 KB and `tests/components/fixtures/document-header-bb6c22e-html.ts` about 147 KB. They are exact records of rendered markup. The sensors did not flag them (they are data, not code), and trimming would weaken the proof.

**K-3 — Narrowed search of the read-only DC copy.** A whole-tree search of `state/read-also/design-system/dc` for `frozen-bb6c22e|at-6a25c8d` timed out (20 s). The search was narrowed to DC `src/` and `package.json`; both return no hits. The DC copy was not written to (read-only).

**K-4 — `format:check` fails on 85 `src/` files (pre-existing).** `pnpm format:check` reports style issues in `src/` (for example `src/sales-order/validation.ts`). `src/` is byte-identical to `origin/main`, so the result is identical there. Not touched by this change; belongs to a formatting change of its own.

**K-5 — No `lint` script.** `package.json` has no `lint` script and no lint config (the handover records this as standing). The brief's "lint clean" step was therefore not run. The equivalent checks run are typecheck, `tsc --noUnusedLocals --noUnusedParameters`, and the design ratchet.

**K-6 — Kernel template not readable from this session.** `_kernel/universal-templates/MILESTONE_EVIDENCE_TEMPLATE.md` was outside the permitted read scope in this session (the Read tool and a Bash read were both refused). `runs/change-29/evidence/milestone-evidence.md` therefore follows the section set the brief defines, not the template's exact wording. The conductor's close gate should be checked against the template on the next look.

**K-7 — Plan drift check.** Since 96fdf08 nothing moved. The plan's `unparseable` note: the ratchet count `unparseable` stays at 2 after the lowering (it did not fall). The builder did not investigate which two files it counts; the plan said to report what actually moved, and that is this.

**K-8 — CRLF artifacts.** Running the test suite rewrites `tests/components/__snapshots__/DataTableToolbar.test.tsx.snap` line endings, and git warns that LF will become CRLF on checkout. The file was restored with `git checkout` and never staged. The same warning applies to new files; committed blobs are unaffected.

**K-9 — Input not changed in a real mutation run.** The plan's mutation (c) allowed `Input.tsx` or `Button.tsx`. `Button.tsx` was changed for real; `Input` is covered by the locked `recording-catches` test, which swaps it by mock (green). The header recording's `Input` shapes are therefore proved by mock, not by a real class change.

**K-10 — Registry ↔ ledger drift lines in the preflight (not this change).** The advisory preflight lists registry/ledger drift for other engagements and the org registry (`bananaworld-ph`, `fleetworx`, and others). They live outside this worktree and were not touched. The owner or the org runner owns the `engine-status.mjs --backfill` fix.
