# Revision review — CR-DESIGN-SYSTEM-027 (Stage 05)

## What was reviewed

The five changed code files (`changed-files.md`): `src/components/Link.tsx`, `src/components/StatTile.tsx`, `scripts/design/gallery/surfaces.tsx`, `tests/components/fixtures/next-link-mock.tsx`, `tests/components/fixtures/stat-tile-035-frozen.ts`, plus `package.json` (version only). Machine sensors: 0 open findings. Scorecards: PASS.

## What was simplified

- The 1 px hidden-box threshold was a bare `1` in two places in `Link.tsx`. It is now the named constant `HIDDEN_BOX_PX`, used by both the new hidden-box test and the existing `width > 1` text filter (same value, same behaviour).
- Prettier formatting on `StatTile.tsx` and `surfaces.tsx` (line breaks only).
- The unused `Settings` import in `surfaces.tsx` removed (the surface now uses a plain 20 px square, as the picture does).

## What was considered and rejected

- **Forcing the unit to always sit under the figure (`display: block`).** Rejected. The approved plan (D-7) says the unit sits inline with `ml-1` and only drops when it does not fit. The owner's picture wraps it because of the mockup's framed width; the kit reproduces that width in the surface (DEF-2), so the kit does not need a rule change.
- **Pick B (an ellipsis on a cut figure).** Not built. The approved pick is A. B would amend D-7.
- **Guarding `sitsInHiddenBox` with a `text-overflow`/`clip` test instead of the box size.** Rejected: the box-size test is the one the plan specifies, and it is what fails in the reviewer's case.
- **A separate helper module for the hidden-box check.** Rejected: one small function next to its only caller.
- **Splitting the Link change from the StatTile change.** Rejected: the plan keeps the two halves in one change (§1); they share no code.
- **Adding a spec for `display: contents`.** Not added in this build (see K-4); the guard is one line and the locked file exercises the surrounding path.

## Ratchet and design

Ratchet PASS without `--update`. No function grew over the line. The design baseline is unchanged.
