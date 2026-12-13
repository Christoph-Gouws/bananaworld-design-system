# Test results — CR-DESIGN-SYSTEM-027 (Stage 04)

Commands run in the worktree (`pnpm install --frozen-lockfile` first):

- `pnpm exec vitest run --pool=threads --maxWorkers=2 --testTimeout=60000` → **54 files, 1268 / 1268 pass**. Before the build the same run had 1246 passing and the 22 locked assertions red (the locked file `tests/components/cr-design-system-027.test.tsx`, 33 tests, 22 failing at start, 33/33 now).
- `pnpm typecheck` (`tsc --noEmit`) → clean.
- `prettier --check --end-of-line auto --print-width 100` on the touched source and gallery files → clean (checkout line endings are CRLF; the index is LF).
- `node scripts/quality/design-ratchet.mjs --changed-since origin/main` → **PASS** (11 counts, none higher; no function grew over the line; no `--update`).
- `pnpm audit:deps` (`--audit-level=high`) → passes. Three **moderate** advisories are reported; they predate this change (no dependency changed).
- `quality-sensors.mjs` over the five changed code files → **0 open findings**. Stage 05 scorecards: `readable-code-scorecard.md` PASS (11/11), `centrality-scorecard.md` PASS (8/8).
- Mutation battery `runs/change-25/output/mutation-battery.mjs` → **20 / 20 mutants turn their named specs red** (run on the final source).
- Real-browser proof `runs/change-25/evidence/browser-proof/CR-DESIGN-SYSTEM-027.proof.mjs` (Chromium from the repo's `@playwright/test`, built render gallery) → **11 / 11 checks pass**.

## Mutation battery (final source)

| Mutant | Spec family that goes red | Result |
|---|---|---|
| CR-024 M1 `<ChevronLeft/> {previous}` as two text nodes | TablePagination, cr-design-system-031 | RED |
| CR-024 M2 labels merge by spread | TablePagination | RED |
| CR-024 M3 trigger aria-label hard-coded | TablePagination | RED |
| CR-024 M4 bottom nav uses `listPaging` | TablePagination | RED (6 tests) |
| CR-024 M5 `from–to` in place of `position` | TablePagination | RED (4 tests) |
| CR-024 M6 font-medium span dropped | TablePagination | RED |
| CR-024 M7 `role="status"` on the bottom bar | TablePagination | RED (13 tests) |
| CR-024 M8 `Object.freeze` removed | TablePagination | RED |
| CR-026 M1 null prints empty | StatTile, CR-035, cr-design-system-027 | RED (25) |
| CR-026 M2 `"0"` treated as empty | StatTile | RED |
| CR-026 M3 unit shown with the dash | StatTile | RED (28) |
| CR-026 M4 icon wrapper loses aria-hidden | StatTile | RED (13) |
| CR-026 M5 chevron drawn without href | StatTile | RED (53) |
| CR-026 M6 `lg:grid-cols-4` fixed | StatTile | RED (9) |
| CR-026 M7 label and value split into two `<p>` | StatTile | RED (73) |
| CR-026 M8 words merged by spread | StatTile | RED |
| CR-026 M9 `"use client"` and a hook added | StatTile (server guard) | RED |
| CR-027 M10 `overflow-hidden` restored on the root | StatTile, cr-design-system-027 | RED (76) |
| CR-027 M11 unit block nowrap again | StatTile, cr-design-system-027 | RED (18) |
| CR-027 M12 ancestor-size skip dropped | Link, cr-design-system-027 | RED (4) |

Survivors: none. The earlier CR-024 and CR-026 battery gaps (decision log lines 1325, 1359) are closed by this run. CR-025's own battery is not in this change's scope (plan, standing item).

## Locked acceptance tests (`tests/components/cr-design-system-027.test.tsx`)

Byte-identical to commit `bdd6f2f` (not edited). 33 / 33 pass. Coverage by finding:

- #1 CR-022 F1 — 5 specs: fail case 1 (icon-only link, sr-only "Settings"), fail case 2 (sr-only "Go to" prefix), nested sr-only, 1 px-high box, and two no-change guards.
- #5 CR-026 F1 (pick A) — 11 specs: no clipping class on the figure's path for 7 shapes; a phone row keeps both figures whole; the accent clip layer; lane check (plain and null tiles equal the pre-change markup minus `overflow-hidden`).
- #6 CR-026 F2 — 10 specs: the unit's path has no nowrap; the wrap point is the space; the block allows wrapping; the read-out is unchanged; figure stays nowrap; no-unit figure as before.
- #7 CR-026 F3 — 4 specs: pending ring is a direct child of `<a>` (block, flex and inline tiles); no ring before 150 ms and none after the wait; `renderToString` of a row of four with one link.

## Existing specs

All existing specs pass unedited except `tests/components/fixtures/stat-tile-035-frozen.ts`, updated by the §3.8 mechanical transform (`runs/change-25/output/fixture-transform.mjs`: 26 root class strings lose `overflow-hidden`, 6 accent bars wrapped, 4 unit shapes restructured). Also `tests/components/fixtures/next-link-mock.tsx` gained a server snapshot (test double only).

## Manual verification (rendered screens)

Drawn with `node scripts/design/render-surfaces.mjs` at 390 and 1440 px (frames in `runs/change-25/evidence/frames/render-390/`, `render-1440/`), then compared with the owner's pictures in `runs/current/mockups/CR-DESIGN-SYSTEM-027/frames/`:

- `stat-row-phone`: the picked frame; "2 814,00" with "pal." dropped under it; "12 345 678" whole.
- `link-waiting`: the icon-only link's ring sits just past its icon; the word link's ring sits just after "Orders".

Result: matches the picture on both points. The runner's own reviewer compares the committed screens after the push.

## Acceptance criteria — QA verdict

| # | Criterion (source) | Verdict | Evidence |
|---|---|---|---|
| AC-1 | CR-022 F1: waiting ring not placed after sr-only text | **MET** | Locked #1 (5 specs); browser S3 at 390 and 1440 |
| AC-2 | CR-022 F2: a full-history gitleaks run shows the allowlist clears `generic-api-key` | **MET** (NO LONGER HOLDS) | `evidence/gitleaks.md`: nightly run 49061745471, 56 commits, no leaks |
| AC-3 | CR-024 F1: mutation battery M1–M8 run, each red | **MET** | 8 / 8 red above |
| AC-4 | CR-025 F1: DC + CRM render re-check | **NOT MET** | Not run. `evidence/dc-crm-recheck.md` |
| AC-5 | CR-026 F1: a too-wide figure is not clipped (pick A) | **MET** | Locked #5; browser S1 |
| AC-6 | CR-026 F2: the unit may wrap, the figure never breaks | **MET** | Locked #6; browser S2 |
| AC-7 | CR-026 F3: the two missing StatTile specs | **MET** | Locked #7 (4 specs) |
| AC-8 | CR-026 F4: DC + CRM re-check (§5.5) and battery M1–M9 | **Battery MET; re-check NOT MET** | 9 / 9 red; re-check as AC-4 |
| AC-9 | Additive lane: existing callers unchanged except the owned §3.8 edit | **MET** | Existing Link specs pass unedited; no consumer in this repo imports `StatTile` outside the packhouse; DC `app/` has no kit import of these parts (evidence/dc-crm-recheck.md) |
| AC-10 | Pixel-identity of fitting tiles against `89249a3` (plan §5.4) | **NOT MET** (not run this session) | See known issues K-2 |

**Overall QA verdict: BLOCKED.** AC-4 (and the DC/CRM part of AC-8) is not met: the sibling copies cannot be fetched or copied from this unattended session without an approval it cannot obtain. It needs the owner's decision (see `runs/current/decisions-pending/CR-DESIGN-SYSTEM-027.md`). AC-10 (the pixel compare against `89249a3`) is also NOT MET, as it was not run. Every other criterion is MET.
