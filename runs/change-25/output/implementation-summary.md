# Implementation summary — CR-DESIGN-SYSTEM-027

**Plan check (§0 of the build):** the files, functions and lines the plan cites were re-read on this branch and still hold. The approved approach is unchanged. Details in `known-issues.md` ("Plan facts re-checked").

**Owner ruling on record:** the DC + CRM render re-check is not run; the owner chose "Accept the gap" (decision log, CR-DESIGN-SYSTEM-027). Both apps stay on the older kit until their own update change.

## The eight findings, one by one

| # | Finding | Verdict | What was done | Test that catches it |
|---|---|---|---|---|
| 1 | CR-022 F1 — ring after sr-only text | **Confirmed and fixed** | `Link.tsx` `sitsInHiddenBox`: text in a box ≤ 1 px wide or high is skipped; `display: contents` excluded | Locked `tests/components/cr-design-system-027.test.tsx`, group #1 (6 specs); browser proof S3 |
| 2 | CR-022 F2 — gitleaks proof for the allowlist | **NO LONGER HOLDS** (proved by the nightly) | No config change. Evidence in `evidence/gitleaks.md` | Nightly run 49061745471 (scheduled, `main`, success, full history, no leaks) |
| 3 | CR-024 F1 — mutation battery M1–M8 not run | **Confirmed and now run** | `output/mutation-battery.mjs`: 8 / 8 red | The battery |
| 4 | CR-025 F1 — DC + CRM render re-check not run | **Confirmed; gap accepted by the owner** | Read-only evidence only. `evidence/dc-crm-recheck.md` | — (accepted gap) |
| 5 | CR-026 F1 — tile root `overflow-hidden` clips a wide figure | **Confirmed and fixed (pick A)** | `StatTile.tsx` `TILE` loses `overflow-hidden`; the accent bar sits in its own aria-hidden clip layer (`ACCENT_CLIP`) | Locked group #5 (11 specs); browser proof S1 |
| 6 | CR-026 F2 — unit cannot wrap | **Confirmed and fixed** | With a unit: block `VALUE_WRAP` (`whitespace-normal`), figure in its own `VALUE_FIGURE` (`whitespace-nowrap`). No-unit and empty paths unchanged | Locked group #6 (11 specs); browser proof S2 and S4 |
| 7 | CR-026 F3 — the two missing StatTile specs | **Confirmed and fixed** | Specs in the locked file: NavigationBusy ring outside the figure (3 cases + no-ring-before-150 ms) and the server render of a row of four with one link (5 specs in group #7). Test double gets a server snapshot | Locked group #7 |
| 8 | CR-026 F4 — DC + CRM re-check and battery M1–M9 | **Battery: run, 9 / 9 red. Re-check: gap accepted by the owner** | `output/mutation-battery.mjs` | The battery (CR-026 group) |

Mutation battery: 20 / 20 red (CR-024 M1–M8, CR-026 M1–M9, and CR-027 M10–M12 for this change's own fixes).

## Changes (files)

See `changed-files.md`. Code: `src/components/Link.tsx`, `src/components/StatTile.tsx`; render gallery `scripts/design/gallery/surfaces.tsx`; test double `tests/components/fixtures/next-link-mock.tsx` (server snapshot, so `renderToString` works); §3.8 fixture `tests/components/fixtures/stat-tile-035-frozen.ts` (two mechanical edits only, verified: `fixture-transform.mjs` applied to HEAD's copy gives the working file exactly); `package.json` 0.16.0 → 0.16.1.

The plan's extra specs in `Link.outOfFlow.test.tsx` and `StatTile.test.tsx` were not added: the locked file carries them (group #1, #5, #6, #7), so the existing suites are unedited.

## Additive claim (plan §6, re-checked)

- No export, barrel or prop changed. No default changed. No consumer pin moved.
- Default `StatTile` (no unit, no accent): the root class loses `overflow-hidden`; no other byte changes. A figure that fits renders the same. A figure that does not fit now shows in full (pick A).
- `StatTile` with `accent`: the bar is wrapped in its clip layer, so accented tiles change markup too. Visually the same for a fitting figure.
- `StatTile` with `unit`: the markup restructures (the unit sits outside the nowrap figure). Fitting figures look the same at the phone frame (browser S2 and S4).
- `Link` without a `NavigationBusyProvider`: untouched. The change is inside `firstTextRect`, which only the pending mark reaches.
- Consumers: DC (pin `5c14f377`) has no `StatTile` and no `NavigationBusyProvider`, so it is unaffected. CRM has no `StatTile`. The packhouse is the only `StatTile` adopter and takes 0.16.1 on its own bump. Org Admin mounts the provider and takes the fixed `Link` on its own bump. The DC + CRM render re-check that would have proved DC and CRM directly is the accepted gap above.

## Test commands run (this session, final source)

- `pnpm exec vitest run --pool=threads --maxWorkers=2 --testTimeout=60000`: **54 files, 1268 / 1268 pass**. Before the build, the locked file had 22 of its 33 tests red; it now passes 33 / 33.
- The same run, narrowed to `cr-design-system-027`, `StatTile` and `Link.outOfFlow` specs, after the final comment edits: **3 files, 59 / 59 pass**.
- `pnpm typecheck`: clean.
- `node scripts/quality/design-ratchet.mjs --changed-since origin/main`: **PASS** (11 counts, none higher).
- `node runs/change-25/output/mutation-battery.mjs`: **20 / 20 red**.
- `node runs/change-25/evidence/browser-proof/CR-DESIGN-SYSTEM-027.proof.mjs`: **11 / 11 pass** (Chromium, built render gallery; screenshots in `evidence/frames/`).
- `pnpm audit --prod --audit-level=high`: 3 **moderate** advisories, none high, all pre-existing (no dependency changed).
- Prettier with `--end-of-line lf --print-width 100`: the touched source files and `next-link-mock.tsx` / `surfaces.tsx` are clean. The checkout has CRLF on disk, which is why `pnpm format:check` (covers `src/` only) reports files here; the index is LF. Not a change in this build. `tests/components/cr-design-system-027.test.tsx` (locked, not in `format:check`) has four lines prettier would rewrap; left unedited on purpose. `stat-tile-035-frozen.ts` was already unformatted at HEAD.
- `pnpm lint`: no lint script in `package.json` and `eslint` is not installed in this checkout, so there is no lint result to report.

## Self-render of the design frames

`node scripts/design/render-surfaces.mjs` for `stat-row-phone` and `link-waiting` was run at 390 and 1440 px, and every PNG was viewed.

Design round 2 (the picture check found the too-wide figure was never drawn): the `stat-row-phone` sample in `scripts/design/gallery/surfaces.tsx` now has the second figure as "12 345 678 9", which runs past its tile's right edge into the panel padding and is shown whole. The first attempt, "12 345 678 901", ran off the 390 px viewport and was clipped by the picture edge, so it was shortened. The reference picture's "12 345 678" is a fitting sample and was not changed; the owner brief says sample data need not match. The phone tiles show "pal." dropping under "2 814,00", the figure whole, and both tiles inside the panel. The menu link's ring sits just past the icon for the icon-only link and just after "Orders" for the word link. The reference pictures carry annotation captions that are not part of the screen; the render does not reproduce them.

## Known issues and debt left knowingly

- The DC + CRM render re-check is not run (owner-accepted gap, K-1). The CRM clone was not obtainable from this sandbox.
- The gitleaks proof is the nightly, which checks `main`. The first nightly after this merges is the next proof for this branch.
- Eslint is not installed here; lint is not verified by this session.

## SOP

`SOP owed:` the packhouse's summary tiles now show a figure that is too wide for its tile in full, running past the tile edge (no ellipsis), and a unit that does not fit drops to a line under the figure. A menu link's loading circle sits just after the link's visible words, or just past an icon-only link's icon, instead of past the hidden text. No operator-facing SOP exists in this repo, so the first SOP picks this up.
