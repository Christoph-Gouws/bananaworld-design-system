# Changed files — CR-DESIGN-SYSTEM-031

Branch `change/cr-design-system-031`, against `origin/main` (96fdf08). Every file this change touches. No file under `src/`, no `package.json`, no export surface, no consumer pin.

## Modified
| File | Change |
|------|--------|
| `quality/design-baseline.json` | Lowered by `node scripts/quality/design-ratchet.mjs --update` only: `copies:*` (8 keys) dropped, `open:RC-02` 8 → 0. No count went up. |
| `tests/components/DocumentHeader.linked.test.tsx` | Byte-identity block now compares against the recording `document-header-bb6c22e-html`, not the frozen copy. Same loops, same `it` titles. One key-count assertion added (90). The `linked` describe block and the axe test are unchanged. |
| `tests/components/TablePagination.labels.test.tsx` | Byte-identity block and listbox test now compare against the recording `table-pagination-6a25c8d-html`, not the frozen copy. Portuguese-labels describe block unchanged. Matrix (420 comparisons) unchanged. |

## Added
| File | Purpose |
|------|---------|
| `tests/components/fixtures/document-header-bb6c22e-html.ts` | Recorded output: 90 header shapes, id-normalised, pure data. Captured from the frozen copy at bb6c22e. |
| `tests/components/fixtures/document-header-bb6c22e-shapes.tsx` | The 90-shape matrix shared by capture and check (moved from `DocumentHeader.linked.test.tsx`), plus `markup`/`normalised`. |
| `tests/fixtures/table-pagination-6a25c8d-html.ts` | Recorded output: 84 base shapes `{server, client}` plus the opened listbox. Captured from the frozen copy at 6a25c8d. |
| `tests/fixtures/table-pagination-6a25c8d-shapes.tsx` | The base-shape matrix and helpers shared by capture and check. |

## Deleted
| File | Reason |
|------|--------|
| `tests/components/fixtures/DocumentHeader.frozen-bb6c22e.tsx` | Frozen source copy; replaced by recorded output. It imported live `Input`/`Button`, so it could not catch a change to them. |
| `tests/fixtures/TablePagination.at-6a25c8d.tsx` | Frozen source copy; replaced by recorded output. It imported live `Button`. |

## Locked acceptance tests (committed by the independent test writer, `ef15c67`; not edited)
- `tests/components/cr-design-system-031-recorded-output.test.tsx`
- `tests/components/cr-design-system-031-recording-catches-primitive-change.test.tsx`
- `tests/lib/cr-design-system-031-frozen-copies-retired.test.ts`

## Temporary, added and removed within this change (not in the net diff)
- `tests/components/cr-design-system-031-faithfulness.test.tsx` (step 1 only; deleted in `14b7c07`)
- A one-off capture spec (written, run once to produce the two recordings, deleted before commit `1bd0d20`)

## Not changed (checked)
- `src/**` — empty diff against origin/main (`git diff --stat origin/main -- src package.json` is empty).
- `package.json` — empty diff.
- `tests/components/__snapshots__/DataTableToolbar.test.tsx.snap` — the test run rewrites its line endings (CRLF-only change). Restored with `git checkout`; never staged.
