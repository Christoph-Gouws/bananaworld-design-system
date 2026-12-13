# Changed files — CR-DESIGN-SYSTEM-027 (archive `runs/change-25/`)

Base: `origin/main` @ `677e637`, branch `change/cr-design-system-027` (locked-test commit `bdd6f2f` and layout commit `abe2eef` are the runner's, not this build's).

## Code and tests (the code review set)

| File | Change | Finding |
|---|---|---|
| `src/components/Link.tsx` | New `sitsInHiddenBox`; `firstTextRect` skips text inside a box ≤ 1 px wide or high (sr-only). ~12 lines. | CR-022 F1 |
| `src/components/StatTile.tsx` | `TILE` loses `overflow-hidden`; accent bar gets an aria-hidden clip layer (`ACCENT_CLIP`); unit case uses `VALUE_WRAP` (whitespace-normal) with the figure in `VALUE_FIGURE` (nowrap). Empty and no-unit paths unchanged. | CR-026 F1, F2 |
| `tests/components/fixtures/stat-tile-035-frozen.ts` | §3.8 mechanical edit only (`runs/change-25/output/fixture-transform.mjs`): 26 root class strings lose `overflow-hidden`; 6 accent bars wrapped; 4 unit shapes restructured. Counts: 26 / 6 / 4. | CR-026 F1, F2 (fixture lock, CR-035) |
| `tests/components/fixtures/next-link-mock.tsx` | Test double only: `useSyncExternalStore` gets a server snapshot so `renderToString` works. Client behaviour unchanged. | CR-026 F3 (server-render spec) |
| `scripts/design/gallery/surfaces.tsx` | Render gallery only: `stat-row-phone` drawn inside the picked frame (bordered panel, 16 px padding); `link-waiting` links are inline-flex, content-width, with the 20 px icon square, as in option-a.html. Unused `Settings` import removed. | Design match (owner picture) |
| `package.json` | version 0.16.0 → 0.16.1 (patch). No dependency change. | — |

## Locked and tests (not edited)

- `tests/components/cr-design-system-027.test.tsx` — LOCKED, byte-identical to `bdd6f2f`. 33/33 pass.
- Existing specs: all pass unedited (`StatTile.test.tsx`, `CR-DESIGN-SYSTEM-035.test.tsx`, `Link.*.test.tsx`), apart from the fixture above.

## Archive and paper trail (new, `runs/change-25/`)

- `output/`: `fixture-transform.mjs`, `mutation-battery.mjs`, and the Stage 04/05 artefacts (`test-results.md`, `defect-log.md`, `deployed-verification.md`, `revision-review.md`, `readable-code-scorecard.md`, `centrality-scorecard.md`, `changed-files.md`, `known-issues.md`, `implementation-summary.md`).
- `evidence/`: `milestone-evidence.md`, `global-milestone-scorecard.md`, `developer-handover.md`, `gitleaks.md`, `dc-crm-recheck.md`, `browser-proof/CR-DESIGN-SYSTEM-027.proof.mjs`, `frames/` (PNGs; `render-390/`, `render-1440/`, `browser-*.png`).

## Outside the archive (also edited)

- `source-documents/active/DECISION_LOG_CHANGE_CONTROL.md` — CR-DESIGN-SYSTEM-027 entry.
- `runs/current/SESSION_HANDOVER.md`, `runs/current/active-milestone.md` — reconciled; both name CR-DESIGN-SYSTEM-027 in full.

## Not changed (checked)

- `.gitleaks.toml` — not changed; the nightly already proves the finding gone (see `evidence/gitleaks.md`).
- `src/index.ts` and every barrel — no export change.
- `quality/design-baseline.json` — not changed; ratchet PASS without `--update`.
- No consumer pin, no migration, no operator SOP file in this repo.
- `tests/components/__snapshots__/DataTableToolbar.test.tsx.snap` — rewritten by a test run (line endings only) and restored to HEAD; not staged.
