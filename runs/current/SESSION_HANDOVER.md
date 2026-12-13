# Session handover — `bananaworld-design-system`

> Last updated: 2026-12-13, during **CR-DESIGN-SYSTEM-027** (built, not closed).

## Latest: CR-DESIGN-SYSTEM-027 — batched review follow-up, kit 0.16.1 (built and pushed; owner accepted the DC + CRM gap)
Eight medium findings from CR-022/024/025/026 fixed or proved: `Link` ring skips sr-only text; `StatTile` never clips a figure and the unit may drop under it (layout A, pick A); gitleaks finding NO LONGER HOLDS (nightly 49061745471); mutation batteries 20/20 red; browser proof 11/11; locked tests 33/33; suite 1268/1268. **Open, accepted by the owner:** the DC + CRM render re-check (CR-025 F1, CR-026 F4) is not run; the owner chose to accept that gap, and both apps stay on the older kit until their own update change. Archive `runs/change-25/`; rules `runs/change-25/evidence/developer-handover.md`.

## Previous: CR-DESIGN-SYSTEM-031 — monthly clean-up: header and paging bar prove against recorded output (no kit change)
The frozen source copies (`DocumentHeader.frozen-bb6c22e`, `TablePagination.at-6a25c8d`) are gone. Their byte-identity specs compare with recorded output (`tests/components/fixtures/document-header-bb6c22e-html.ts`, `tests/fixtures/table-pagination-6a25c8d-html.ts`), so a change to `Input` or `Button` now turns the proof red. Baseline lowered: `copies:*` 8 → 0, `open:RC-02` 8 → 0. `src/` and `package.json` untouched; no consumer pin moved. 1231/1231 · typecheck clean · ratchet PASS. Archive `runs/change-29/`; rules `runs/change-29/evidence/developer-handover.md`. Owed: the owner's pick between candidates 2 (split `DocumentHeader()`, TD-1) and 3 (barrel).

## Previous: CR-DESIGN-SYSTEM-017 — CI and dependency hygiene (config only, no kit change)
postcss fixed by floor `postcss@<8.5.18: ^8.5.18` (not an ignore; 0 postcss advisories without the ignores). Dependabot ignores semver-major of typescript, vitest, eslint. SAST uses pip-installed semgrep (`semgrep==1.189.0`, same packs, `--error`, diff-aware on PRs) instead of the Docker Hub action. Required checks list is in the PR body (owner settings step). 1012/1012 · typecheck clean · ratchet PASS. Archive `runs/change-15/`; rules `runs/change-15/evidence/developer-handover.md`. Owed: CI green on the PR; owner marks the five checks required; local full semgrep scan not run (K-1). No consumer pin moved.

## Previous: CR-DESIGN-SYSTEM-035 — `StatTile` tone/`linkLabel`/`labelCase`, `AttentionItem`, `CountBadge` (kit 0.16.0)
Archive `runs/change-33/`. Owed: packhouse pins the MERGED sha; DC+CRM re-check not run.

## Previous: CR-DESIGN-SYSTEM-034 — `AppShell` `topItems` (kit 0.15.0)
Archive `runs/change-32/`. Owed: CR-BANANAWORLD-PH-016 pins the MERGED sha and passes `topItems` with `exact: true`.

## Previous: CR-DESIGN-SYSTEM-032 — shared office app frame `AppShell` + `UserMenu` + `PageHeader` (kit 0.14.0)
Archive `runs/change-30/`; rules `runs/change-30/evidence/developer-handover.md`. Owed: packhouse pins the MERGED sha, supplies EN+PT words.

## Previous: CR-DESIGN-SYSTEM-030 — `PrintPreviewPanel` (kit 0.13.0)
Print panel body for a Sheet/SlideOver; caller supplies `load`/`print`/`download` and words. Archive `runs/change-28/`. Owed: packhouse EPIC-006-M-02 pins the MERGED sha. Test with `--pool=threads --maxWorkers=2 --testTimeout=60000`.

## Previous: CR-DESIGN-SYSTEM-029 — `TruckDiagram density="compact"` (kit 0.12.0)
40 px one-line rows below 640 px; archive `runs/change-27/`. Owed: packhouse EPIC-006-M-01 pins the MERGED sha.

## Previous: CR-DESIGN-SYSTEM-028 — shared `TruckDiagram` + `truckDiagramRows` (kit 0.11.0)
Truck from above, drop blocks, `taken` never shows a number. Archive `runs/change-26/`.

## Previous: CR-DESIGN-SYSTEM-026 — shared `StatTile` / `StatTileRow` (kit 0.10.0)
Read-only headline figure; `null` = dash, `"0"` = 0. Archive `runs/change-24/`. Owed: packhouse EPIC-004-M-03 pins the MERGED sha.

## Previous: CR-DESIGN-SYSTEM-025 — shared `BarChart` (kit 0.9.0)
Horizontal bars, one `role="table"`, caller `valueText`/`percentText`. Archive `runs/change-23/`. Owed: packhouse pins the MERGED sha.

## Previous: CR-DESIGN-SYSTEM-024 — `TablePagination` `labels` (kit 0.8.0)
Optional `labels` + frozen `DEFAULT_TABLE_PAGINATION_LABELS`. Archive `runs/change-22/`. Owed: CR-MANGAVERDE-095 pins the MERGED sha.

## Previous: CR-DESIGN-SYSTEM-022 — six review follow-ups (kit 0.7.1)
Archive `runs/change-20/`. Owed: gitleaks scan check (K-1).

## Previous: CR-DESIGN-SYSTEM-023 — `LinkedRecords` + `DocumentHeader linked` (kit 0.7.0)
Archive `runs/change-21/`. Owed: CR-DC-223 pins the MERGED sha, re-exports the names, passes `linked`.

## Previous: CR-DESIGN-SYSTEM-021 — `Keypad` + `ActionTile` (kit 0.6.0)
Archive `runs/change-19/`. Owed: CR-DC-256 pins the MERGED sha; `next` override floor 15.5.28 (K-1).

## Previous: CR-DESIGN-SYSTEM-020 — ExportButton download link (kit 0.5.0)
Optional `href` + `fileName`; archive `runs/change-18/`. Owed: CR-MANGAVERDE-069 pins the MERGED sha.

## Previous: CR-DESIGN-SYSTEM-019 — a busy button can no longer be tapped (kit 0.3.1)
`Button` now `Boolean(disabled) || inflight`. Archive `runs/change-17/`. Consumers pin the MERGED sha (list in
`runs/change-17/output/known-issues.md`). Below is CR-018's handover.

## Latest: CR-DESIGN-SYSTEM-018 — navigation busy signal (kit 0.3.0)
Additive, opt-in: `NavigationBusyProvider`, `NavigationBusyBar`, `useNavigationBusy` (new `src/components/NavigationBusy.tsx`)
and `Link`'s `pendingIndicator` prop. No provider ⇒ `Link` renders exactly as at `820c980` (frozen-copy test). No
Suspense / `loading.tsx`. 517/25 · mutations 7/7 · Edge proof 26/26. Archive `runs/change-16/`; rules
`runs/change-16/evidence/developer-handover.md`. Org Admin wires it next (merged sha, not the branch). Run prettier with
`--print-width 100`. Everything below is CR-015's handover, still true.

## Latest: CR-DESIGN-SYSTEM-015 — opt-in packhouse theme (kit 0.2.0)
Additive: `src/lib/themes/packhouse.css` (five accent tokens), export `./themes/packhouse.css`, guard test
`tests/themes/packhouse-theme.test.ts`, README "Themes". No `tokens.css` change; no consumer imports it. 464/23 ·
battery 6/6. DC + CRM re-check done and owner-accepted: `runs/change-12/evidence/dc-crm-recheck.md`. Archive
`runs/change-12/`; rules `runs/change-12/evidence/developer-handover.md`. The packhouse pins the MERGED sha and compares
`<sha>:src` and `<sha>:package.json` trees (owner rule, code-only). Everything below is CR-014's handover, still true.

## Latest: CR-DESIGN-SYSTEM-014 — `ActivityTimeline` + `ChangeTable` (raised by DC CR-DC-222)
Additive: three runtime exports plus their types. `ChangeTable` is DC's Audit Log before/after table, promoted with
its exact classes. Built from the DC session, merged on green. Archive `runs/change-13/`; decision log entry
CR-DESIGN-SYSTEM-014; rules `runs/change-13/evidence/developer-handover.md`. 458/22 · battery 5/5 · sensors 0.
**`main` moved past `d94a5eb` (CR-013 merged, PR #32) with this change.** Everything below is CR-013's handover, still true.

## Most recent unit of work: CR-DESIGN-SYSTEM-013 — "Select all" ticks every option

| Field | Value |
|---|---|
| Unit | **Change Request CR-DESIGN-SYSTEM-013** (owner-raised 2026-10-06; not an epic, not a milestone) |
| Branch | `change/cr-design-system-013`, off `origin/main` @ `26fa005` (CR-012, PR #31) |
| Approved layout · ship mode | **B** (the box counts, the list names what is hidden) · **on-green** |
| Status | **Built, green, closed out, PR open.** The conductor polls CI and merges |
| Archive | `runs/change-10/` (⚠ shared with CR-011 — read `runs/change-10/README.md`) |

**What it did.** An opt-in `selectAll: "allTicked"` mode for both tick-lists (grid filter cell, list toolbar):
every option ticked while nothing is narrowed; unticking one hides just that one, stored as an **exclude list**
(`excluded`, wire `f_<key>_not`); Select all re-ticks everything; unticking it clears every tick as a draft while
the report keeps showing everything. Three new exports: `gridFilterExclude`, `gridFilterExcluded`,
`storedExclusionFromFilterValue`. Defaults unchanged; every existing caller byte-identical.

**Verification:** 450/21 (baseline 405/19) · typecheck clean · 10,029 caller shapes 0 differences vs `26fa005` ·
seven-screen snapshot zero-line diff · mutation battery 15/15 · sensors 0 open · audit exit 0 · **real Edge
browser 17/17, frames `runs/change-10/evidence/frames/01…06`** · context-usage row logged.

## What the next session needs to know

1. 🔴 **The `allTicked` state machine is `src/components/multi-select-reading.ts`; its React half is
   `MultiSelectAllTicked.tsx`.** Both surfaces render `MultiSelectAllTickedList`. Rules:
   `runs/change-10/evidence/developer-handover.md`.
2. 🔴 **"Everything except" is `excluded`, never the include list of the rest** — tomorrow's batch is not left out,
   and an older reader widens instead of inverting. A row with no value is kept by an exclusion.
3. 🔴 **"Nothing ticked" is never committed** — local to the open menu, gone on close.
4. 🔴 **`MultiSelectAllRow` CANNOT NARROW** (CR-010) — still true; the new `MultiSelectEveryRow` cannot either.
5. 🔴 **The count is `values.length`** for include lists (CR-010); "except" counts offered options it does not hide.
6. 🔴 **Do NOT unify `SelectCell` / `MultiSelectCell` / `AllTickedCell`** — the byte-identity proof depends on the
   untouched paths.
7. **Consumer follow-ups (plan §7):** **S1 CR-DC** — pin to the MERGED sha, flip `grid-props.ts:95`, teach `_not` to
   URL writer, parser (same 40-value clamp), SQL (`expr IS NULL OR expr NOT IN (…)`), echo and saved views, **in one
   change**. **S2 CR-CRM** — flip per def and store `storedExclusionFromFilterValue` beside the value **in the same
   change**; check exhaustive `switch`es over `selectAll`. Detail: `runs/change-10/output/known-issues.md` §C.
8. **CRLF rules:** normalise to LF before matching or before running `quality-sensors.mjs`; write original bytes
   back. ⚠ The sensor also ignored a `QUALITY-JUSTIFY` in a NEW file (`known-issues.md` B-2).
9. ⚠ **An open Radix menu `aria-hides` the page** — press `{Escape}` before asserting "Clear"; in a browser driver,
   find the trigger by `aria-label` attribute.
10. **Proof tooling is committed:** byte-identity `runs/change-09/output/` + `runs/change-10/output/byte-identity-013.harness.test.tsx`;
    mutation battery `runs/change-10/output/mutation-battery.mjs`; browser proof
    `runs/change-10/evidence/browser-proof/proof.mjs` (Edge + DC's `playwright-core`/`tailwindcss`, read-only).
    **A real browser IS executable from this sandbox** (handover item 12 of CR-010 said otherwise) — OQ-8 could now
    be checked with the same driver.
11. **Additive-only is the lane rule.** Read each app's own `package.json` for its pin (DC: `26fa005`).
12. **Dependency audit:** a `source-map-js` override was added (D-4) for GHSA-68fv-2mgg-jv7q, which failed the audit
    on `main`. Overrides, never new ignores. 4 inert `ignoreGhsas` still await the owner's housekeeping call.
13. **Archive numbering collides** between the runner and sessions — CR-011's archive moved to
    `runs/change-10/CR-DESIGN-SYSTEM-011/` (D-5). Take the slot the conductor names; never overwrite.
14. **Standing, carried:** no `governance/CROSS_SYSTEM_CHANGE_REGISTER.md` (tenth change to raise it); no
    decision-log entry for CR-008; no lint/ESLint/prettier config; the `.snap` CRLF artifact (do not stage); CRM
    pin bump + `dcLabel` (CR-005, CR-CRM-015); DC's pin bumps for CR-002/004 then CR-DC-052; CRM's saved-view
    obligation (CR-003); DC's dead private copy of `table-controls.ts`; OQ-8.
15. **Technical debt:** TD-1 (row JSX overlap kept to protect the proof), TD-2 (browser proof not in CI) —
    `runs/change-10/technical-debt.md`.

## State of the repository

- **`main` is at `26fa005`** (CR-012). CR-013 sits on its own branch, pushed, PR open.
- **No epic is in flight.** `runs/epic-020/` is pre-existing and closed; no `epic-NN/`, `milestone-NN/` or
  `runs/current/epic-plan/` was created.
- **No migrations.** This package has no database.

## Where the paper trail is

| What | Where |
|---|---|
| Approved plan · mockups | `runs/current/logic-plan/CR-DESIGN-SYSTEM-013.md` · `runs/current/mockups/CR-DESIGN-SYSTEM-013/` |
| Stage 04 / 05 artifacts | `runs/change-10/output/` |
| Evidence roll-ups + frames | `runs/change-10/evidence/` |
| Decisions | `source-documents/active/DECISION_LOG_CHANGE_CONTROL.md` — CR-DESIGN-SYSTEM-013, D-1…D-5 |
| Previous changes | CR-012 `runs/change-11/` (`26fa005`) · CR-011 `runs/change-10/CR-DESIGN-SYSTEM-011/` (`76fec2a`) · CR-010 `runs/change-09/` · CR-009 `runs/change-08/` · `change-07`…`change-01` |
