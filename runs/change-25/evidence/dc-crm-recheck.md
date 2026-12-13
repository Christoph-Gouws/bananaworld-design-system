# DC + CRM render re-check — CR-DESIGN-SYSTEM-027 (CR-025 F1, CR-026 F4 re-check, CR-035 owed)

**Status: NOT RUN. Owed. Owner decision requested (`runs/current/decisions-pending/CR-DESIGN-SYSTEM-027.md`).**

## What the plan required (§3.4)

Fresh clones of DC and CRM in `%TEMP%` (never the estate folders, never `read-also`); throwaway branches whose only diff is the kit pin, set to this branch's head; each app's unit suite, typecheck, build and the CR-015 screenshot set, before and after. Expected: suite-identical and pixel-zero. Any red already on an app's `main` is recorded, not fixed. No pin moves on any `main`.

## What happened

- DC pin on DC's `main`: `@bananaworld/design-system` `5c14f377fc9379fdb36bb9a8525d480d2ea8b97c` (kit 0.7.0). Read from the read-only copy `read-also/design-system/dc/package.json:57`.
- The read-only DC copy exists in `read-also` (414 MB). Copying it to a scratch folder, and cloning DC or CRM from GitHub (`gh repo view`), were both refused by the sandbox's approval gate in this unattended session. No copy was made, nothing was installed, and no test was run for either app.
- CRM: there is no read-only copy in `read-also`. Not obtainable here. The CRM half is therefore not done either.
- No write was made to `read-also` or to any estate folder during this attempt.

## What the read-only evidence shows (not a substitute for the run)

- `read-also/design-system/dc/app/**/*.{ts,tsx}`: a search for `StatTile`, `StatTileRow`, `BarChart`, `NavigationBusyProvider`, `NavigationBusyBar` and `useNavigationBusy` returns **no files**. DC's app code does not use the changed parts.
- DC mounts no `NavigationBusyProvider` (plan §2, F1; consistent with the search above), so the `Link` ring change cannot reach a DC link.
- These two facts make a difference unlikely. They do not satisfy the plan's requirement, which is a run.

## To close this record

1. Owner approves the clone of `Christoph-Gouws/bananaworld-dc` and `bananaworld-crm` into `%TEMP%`, or chooses to accept the deferral.
2. In each clone: pin the kit to this branch's head (commit pushed or `file:` link), run `vitest run tests/unit`, `typecheck`, `build`, and the CR-015 screenshot set before and after. Record counts here and frames under `runs/change-25/evidence/frames/`.
3. Record any red already on `main` as found, not fixed.
