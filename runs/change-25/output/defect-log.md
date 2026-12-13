# Defect log — CR-DESIGN-SYSTEM-027 (defects found and fixed during this build)

These are defects in this build's own work, found by the build's own checks. The eight batched findings are in `implementation-summary.md`.

| ID | Found by | What was wrong | Fix | Status |
|---|---|---|---|---|
| DEF-1 | Frame compare against the owner's `link-waiting` picture | The gallery drew the icon-only link as a full-width flex item, so the ring sat at the far right edge. The picture has the ring just past the icon. | `scripts/design/gallery/surfaces.tsx`: links are `inline-flex w-max`, with the 20 px icon square as in `option-a.html`. | Fixed, re-rendered, proof S3 passes |
| DEF-2 | Frame compare against `stat-row-phone` and the mockup measurement | The gallery drew the tiles without the picture's bordered panel, so tile content was about 139 px. The mockup's own tile content is 122 px and it wraps "pal." under the figure. | `surfaces.tsx`: the row sits in a bordered, 16 px padded panel. Proof S2 "at 390 the unit sits under the figure" passes. | Fixed |
| DEF-3 | `vitest` on `renderToString` | `tests/components/fixtures/next-link-mock.tsx` called `useSyncExternalStore` with no server snapshot, so server rendering failed. | Added the server snapshot (same value). Client behaviour unchanged. | Fixed |
| DEF-4 | Existing `StatTile` specs (`StatTile.test.tsx`, `CR-DESIGN-SYSTEM-035`) | First draft moved `aria-hidden` onto the new clip layer, so the bar lost it. Two unedited specs failed. | The bar keeps its exact markup, including `aria-hidden`, and is wrapped by the clip layer. | Fixed; both specs pass unedited |
| DEF-5 | `fixture-transform.mjs` run 1 | A string pattern replaced only the first of six accent bars. | Global regex; fixture restored from HEAD and the transform re-run. Counts recorded in `changed-files.md`. | Fixed |
| DEF-6 | Browser proof S3, first run | The assertion required the ring inside the link box. The approved rule (CR-022 §2.4 4A) places it 4 px past the end edge, outside. | Assertion corrected to the rule. | Fixed |
| DEF-7 | Browser proof, first run | `waitForSelector` waited for "visible" on zero-size marks. | `state: "attached"`. | Fixed |
| DEF-8 | Review of the Link change | Text under `display: contents` reports a 0 × 0 box, so the hidden-box rule would have skipped visible text. | Guard added: `display: contents` boxes are not hidden boxes. | Fixed. No spec covers this case (K-4) |
| DEF-9 | Repeated test runs | Vitest rewrote `tests/components/__snapshots__/DataTableToolbar.test.tsx.snap` with LF endings. | Restored from HEAD with `git checkout`. Not staged. | Fixed (recurs on each test run; restore before commit) |
| DEF-10 | Prettier on touched files | `StatTile.tsx` and `surfaces.tsx` were not formatted. | `prettier --write --end-of-line auto --print-width 100`. | Fixed |

Open defects: none in this build's code. Open items are in `known-issues.md`.
