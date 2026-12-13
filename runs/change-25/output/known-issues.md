# Known issues — CR-DESIGN-SYSTEM-027

## Open (carried out of this change)

- **K-1 — DC + CRM render re-check not run (CR-025 F1; CR-026 F4 re-check; CR-035 owed).** Blocked: copying the read-only DC copy and cloning DC/CRM need an approval this unattended session cannot obtain. Owner decision requested. Detail: `evidence/dc-crm-recheck.md`. Consequence: the packhouse rule ("a kit control carries DC and CRM render checks in the same change") is not yet met for this kit version.
- **K-2 — Pixel-identity of fitting tiles against `89249a3` not run (plan §5.4).** Covered in part: the lane check in the locked file pins the plain and null tile markup to the pre-change strings minus `overflow-hidden`; the CR-035 frozen fixture pins 22 shapes. Not covered: a before/after pixel compare in a browser. The browser proof checks the phone row, not the old build.
- **K-3 — Owner picture vs kit at 390 px: resolved by surface change, not by a kit change.** The picture and the mockup wrap "pal." under the figure because of the framed panel. The gallery surface now draws the panel (DEF-2). A consumer app with a wider tile keeps "pal." beside the figure, as the plan allows.
- **K-4 — `display: contents` guard has no spec.** The guard (DEF-8) is in `Link.tsx` `sitsInHiddenBox`. No test in the locked or existing files exercises it. Add a spec when the Link proof file is next touched.
- **K-5 — The browser proof is not in CI (carried from CR-010 TD-2).** `runs/change-25/evidence/browser-proof/CR-DESIGN-SYSTEM-027.proof.mjs` runs by hand. The locked jsdom spec runs in CI.
- **K-6 — Pick A means a too-wide figure runs past its tile.** By design (D-7, R2). The packhouse's real values fit (`2 814,00`, `12 345 678` at 390 px in the framed panel). A caller with a longer figure sees it run past the edge. The README note "keep values short" still stands.
- **K-7 — Consumers not moved.** No consumer pin moved. The packhouse pins the merged sha and takes 0.16.1's `StatTile` changes then. DC pin `5c14f377` (kit 0.7.0) — no DC code uses the changed parts (evidence in `evidence/dc-crm-recheck.md`).
- **K-8 — The `.snap` line-ending artefact.** `tests/components/__snapshots__/DataTableToolbar.test.tsx.snap` is rewritten with LF by any vitest run (DEF-9). Restore it before staging. Never stage it.
- **K-9 — Audit: three moderate advisories, pre-existing.** `pnpm audit:deps` (high) passes. No dependency changed in this change.
- **K-10 — No CHANGELOG file in this repo.** The version bump (0.16.0 → 0.16.1) is recorded in `package.json` and in the decision log entry, not in a changelog file.
- **K-11 — Gitleaks verified by the nightly only.** No local `gitleaks` run (binary not installed here). The first nightly after the merge is the next proof on `main`. See `evidence/gitleaks.md`.

## Closed in this change

- CR-022 F1 (ring after sr-only text): fixed, locked spec #1, browser S3.
- CR-022 F2 (gitleaks proof): NO LONGER HOLDS, nightly run 49061745471.
- CR-024 F1 and CR-026 F4 battery part: M1–M8 and M1–M9 run, all red. Plus M10–M12 for this change.
- CR-026 F1, F2, F3: fixed, locked specs #5, #6, #7.

## Plan facts re-checked on this branch

- `Link.tsx:49-60` (`firstTextRect`): held, as the plan describes.
- `StatTile.tsx:75` (`overflow-hidden` on `TILE`), `:85-87` (`VALUE`), `:181-189` (unit inside the nowrap span): held.
- `tests/components/StatTile.test.tsx:138-157`: held (138-160 now, no content change).
- `.gitleaks.toml:22`: the allowlisted hash is present.
- Decision-log lines 1325, 1342, 1359: each says the battery or re-check was not run (checked by grep). Line 1308 was not re-read.
- Nothing the plan relies on has changed shape. No `CHANGE_BLOCKED` premise change.
