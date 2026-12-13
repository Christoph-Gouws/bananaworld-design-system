# Technical debt — CR-DESIGN-SYSTEM-031

Carried from the approved plan's "debt carried" section and the Stage 05 hook. Each item is for a later monthly clean-up or its own change. None blocks this change.

**TD-1 — `DocumentHeader()` has more than one job (RC-04, shipped).** `src/components/DocumentHeader.tsx:287`. The fix is the plan's candidate 2: move the private slot functions into sibling files, proved by the recording this change created. It is shipped code that DC renders on every document screen, so it needs the owner's choice of candidate and its own change. Evidence: `runs/change-29/output/defect-log.md` DEF-3; `runs/change-29/output/known-issues.md` K-1.

**TD-2 — `src/components/index.ts` barrel (301 lines, changed in 15 commits in 90 days).** Candidate 3 of the plan. Splitting risks the export surface (lane rule) for little gain; a `QUALITY-JUSTIFY RC-05` is the honest outcome if the owner agrees.

**TD-3 — Two similar frozen copies not flagged by the sensor.** `tests/components/fixtures/ExportButton.frozen-1fefb6c.tsx` and `tests/components/fixtures/Link.frozen-820c980.tsx` have the same weakness this change removed (they import live internals). They are not counted by the design sensor, so they are not in this month's scan. Use the same method (recorded output, faithfulness check, then delete) in a later monthly clean-up.

**TD-4 — Large recording files.** `tests/fixtures/table-pagination-6a25c8d-html.ts` (about 531 KB) and `tests/components/fixtures/document-header-bb6c22e-html.ts` (about 147 KB). Exact records of rendered markup, kept whole on purpose. If a future tool makes them slow, the fix is a content-hash record, which is its own change.
