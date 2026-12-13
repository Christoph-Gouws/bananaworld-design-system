# Stage 04 — defect log — CR-DESIGN-SYSTEM-031

Open defects at close: **none.**

| # | Found | Where | Kind | Status | Note |
|---|---|---|---|---|---|
| DEF-1 | During close pack review | `tests/components/fixtures/document-header-bb6c22e-html.ts` and `tests/fixtures/table-pagination-6a25c8d-html.ts`, header comment line 2 | Introduced by this change: the header said "Regenerate only by re-running the capture against the frozen copy", but that copy was deleted in this change | **Fixed** in the close-out commit | Reworded to say the record is the reference and must not be regenerated. The required capture note (`captured`, the sha, `CR-DESIGN-SYSTEM-031`, `never edit by hand`) is unchanged. |
| DEF-2 | During Stage 04 mutation proof | `tests/components/__snapshots__/DataTableToolbar.test.tsx.snap` | Environment artifact, not a code defect: the test run rewrites this file's line endings (a CRLF-only change; the diff is empty when CR is ignored) | **Worked around**: restored with `git checkout` before every commit; never staged | Matches the handover's standing item "the `.snap` CRLF artifact (do not stage)". Pre-existing. |
| DEF-3 | During Stage 05 hook | `src/components/DocumentHeader.tsx:287` `DocumentHeader()` | Pre-existing design finding (RC-04, a function with more than one job). **Not introduced by this change**: the function is unchanged (`git diff --stat origin/main -- src` is empty) | **Deferred**, carried as technical debt TD-1 | The plan names the split as candidate 2 and the owner has not picked it. Splitting shipped code is its own change. A temporary edit to this file during the mutation proof was reverted with `git checkout`. |
| DEF-4 | During Stage 04 | Read-only DC copy, whole-tree grep | Process: the whole-tree search timed out at 20 seconds | **Narrowed**: searched DC `src/` and `package.json` (no hits) | Recorded as K-3. |

No defect in the shipped code was found, because no shipped code changed.
