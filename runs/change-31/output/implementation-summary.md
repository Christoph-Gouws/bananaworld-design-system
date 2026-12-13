# CR-DESIGN-SYSTEM-033 — implementation summary

Kit 0.16.1 → 0.16.2. Only `src/` file changed: `src/components/AppShell.tsx`.

| # | Finding | Result |
|---|---|---|
| 1 | CR-028 F1 mutation battery | Fixed: `runs/change-31/output/mutation-battery.mjs`, 21/21 mutants (CR-028 M1–M15, CR-029 M1–M6) red |
| 1b/3 | DC + CRM re-check (CR-028 F1, CR-029 F2) | Deferred by owner; `runs/change-31/evidence/dc-crm-recheck.md` (NOT RUN; DC imports none of the new names) |
| 2 | CR-029 F1 frozen default fixture | Fixed: six shapes captured from the eefc0c8 source (never today's); `truck-diagram-default-frozen.test.tsx`. Today's output equalled the recording on first run (no 0.12.0 regression) |
| 4 | CR-029 F3 battery | Fixed with #1; M4 now red via the frozen spec. Added a "no bare min-h-10" compact spec |
| 5 | CR-030 F1 index.ts length | NO LONGER HOLDS: 300 by the sensor's LF-normalised count (limit is >300); unchanged |
| 6 | CR-030 F2 axe matrix | Fixed: Sheet and SlideOver × loading, ready, preview failed, no viewer, action failed (10 specs, each asserts its state first) |
| 7 | CR-032 F1 slide-in | Fixed: new private `SlidePanel` inside the portal, flips after two animation frames; closing still instant. Spec opens, closes and re-opens, checking `-translate-x-full` then `translate-x-0` each time |
| 8 | CR-032 F3 navigation-menu pin | Fixed: exact `1.2.14` in package.json and lock importer; README and override note corrected; spec checks exact pin, README version, one dismissable-layer lock entry |

Moved since plan: nothing material. The existing AppShell specs passed unedited (no settle-wait needed).

Not done: the real-browser slide proof at 390 px and CR-029's 768 px pixel-identity (plan §3.7) were not run in this session; the unit
spec covers the two-frame flip only, not the painted transition. No screenshots saved.
SOP: none owed (no operator-visible words or controls change). Additive: no export, default or prop changed; DC/CRM/RMS/Org Admin pins predate AppShell, TruckDiagram and PrintPreviewPanel.

Tests: `vitest run --pool=threads --maxWorkers=2 --testTimeout=60000` 55 files, 1293+ tests pass (before the final extra specs, 1293/1293);
`pnpm typecheck` clean; design ratchet PASS; `pnpm audit --prod --audit-level=high` exits 0 (3 moderate only); `pnpm install --frozen-lockfile` passes.
