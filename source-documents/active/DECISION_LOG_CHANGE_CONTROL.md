# Decision log — change control · `bananaworld-design-system`

> Material decisions taken under the change lane for `@bananaworld/design-system`.
> One entry per change. Newest first.

---

## CR-DESIGN-SYSTEM-017 — postcss floor; Dependabot major ignores; Docker-Hub-free SAST; required-check list

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Date | 2026-12-13 (plan COMP-04 gap, due 2026-10-31; raised by the estate compliance session 2026-10-10) |
| Raised by | Estate compliance session 2026-10-10 (`organization/compliance-history/2026-10-10-estate-session.md`) |
| Approved layout · ship mode | **n/a (not UI-bearing)** · **on-green** |

**Asked.** Runtime Dependabot alerts: postcss (High ×2). Make the test job a required check beside Typecheck, Dependency Audit, SAST and Gitleaks. Dependabot ignores for the semver-major updates of eslint 10, typescript 7 and vitest 4/5. Stop depending on anonymous Docker Hub (the Semgrep action, and postgres where used).

**Decided at the plan gate.** Plan approved, ship on-green. Taken: postcss by an override floor (`postcss@<8.5.18: ^8.5.18`), not an ignore, on the same standing remedy as the `next` and `nanoid` floors. The two postcss ignores stay in place (inert) until a separate change retires them. Dependabot: majors only, minor and patch flow. SAST: pip-installed semgrep with the same three packs, `--error`, and diff-aware on PRs. The postgres→ECR item is N/A here (no postgres service in this repo).

**Clarify questions and answers.** None in the owner responses. The plan's one open owner question (make the Design Ratchet check required too?) was answered by plan approval with the plan's default: **not required**, follow the request's list. The Design Ratchet check is recorded as an optional sixth.

**Decided during the build.**
- D-1 postcss floor is 8.5.18, the highest first-patched version of the two alerts (GHSA-6g55 → 8.5.12, GHSA-r28c → 8.5.18).
- D-2 Semgrep pinned to `1.189.0`; Dependabot does not track pip here.
- D-3 Not done: the owner's ruleset is not changed by the build; the required-check list is recorded in the PR body for the owner's settings step.

**The contract this creates for consumers.** None. Nothing a consumer imports changed; no consumer pin moved. The postcss override constrains this repo's own install only.

---

## CR-DESIGN-SYSTEM-035 — StatTile tones, a link label and normal-case labels; `AttentionItem`; `CountBadge`

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Date | 2026-11-24 |
| Raised by | Owner, for the packhouse landing dashboard (CR-BANANAWORLD-PH-016); the look was approved 2026-11-23 |
| Approved layout · ship mode | **A** · **on-green** |

**Asked.** `StatTile` gains `tone` (default / warning / danger / success), `linkLabel` (words with a small arrow at the foot of a linked tile; one link, accessible name unchanged) and `labelCase` (upper by default / normal). A new `AttentionItem` row for needs-attention lists (one link, tone chip, bold title, muted second line, action with arrow, hairline between rows, action hidden under 480 px). A count badge for a card heading if the kit has none. Additive; existing callers byte-identical; no app changed; minor bump.

**Decided at the plan gate.** Plan approved, layout A, ship on-green. Confirmed with the plan: foot and action words dark with a teal arrow (accent text is unreadable in the DC's yellow) and a soft amber count bubble with a dark number (white on amber fails AA). Warning/danger/success reuse the kit's own tokens through `color-mix`; no token or theme change.

**Clarify questions and answers.** None recorded in the owner responses; none were needed.

**Decided during the build.**
- D-1 one new file `AttentionItem.tsx` (`AttentionList` + `AttentionItem`); `CountBadge` lives in `StatusBadge.tsx` (StatusBadge does not fit a count: dot, capitals, lifecycle states). It reuses `positiveCount`.
- D-2 (changed in build) `AttentionItem`'s accessible name is its visible words with the title first, not the title alone: axe `label-content-name-mismatch` (WCAG 2.5.3) failed a title-only name in a real browser — the same finding as CR-DESIGN-SYSTEM-032 D-5. Still one link and one Tab stop. This departs from the brief's "name = title"; recorded for the owner (known-issues K-2).
- D-3 the new export shares a barrel line so `index.ts` stays at 299 lines; the barrel is now full (technical debt TD-1).
- Not done: the DC + CRM render re-check (no app clones in the lane; known-issues K-1).

**The contract this creates for consumers.** The packhouse pins the MERGED sha and adopts the parts in its own change, choosing the tone itself. DC, CRM, RMS and Org Admin see nothing until each moves its own pin.

**Outcome.** 971 tests / 46 files (baseline 870); typecheck clean; 66 frozen-HTML equalities for existing StatTile callers; mutation battery 9/9; real Edge proof ALL PASS (73 checks), frames `runs/change-33/evidence/frames/`; version 0.16.0. No consumer pin bumped. Evidence: `runs/change-33/`.

---

## CR-DESIGN-SYSTEM-032 — the shared office app frame (`AppShell`, `UserMenu`, `PageHeader`)

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Date | 2026-11-22 |
| Raised by | Owner, Run 1 of `office-shell-redesign` (Run 2 is the packhouse adopting it). Mockup picked 2026-11-22 (frames 1–6) |
| Approved layout · ship mode | **A** · **on-green** |

**Asked.** One frame component family in the kit, modelled on the DC's working menu: grouped accordion side menu (icon on the heading only, one open at a time, current heading marked even closed, optional counts, empty headings hidden); a 64 px rail with hover and keyboard flyouts, remembered per device; a foot slot; a fixed header with breadcrumb, tools and a name menu (name, roles, 2-step mark, My settings, language, Sign out); the page area the only scroller at full width with 24 px padding; a slide-out menu under 1024 px; a `PageHeader`; `EmptyState` reused. No app changes.

**Decided at the plan gate.** Plan approved, layout A, ship on-green. Owner confirmation recorded with the plan: three presentation differences from the mockup — light-orange count pills with dark text (AA contrast), the current heading shown dark and bold with a coloured icon (readable in the DC's yellow), and the menu starting open when nothing is remembered. Menu width is the kit token (240 px) rather than the mockup's 248 px.

**Clarify questions and answers.** None recorded in the owner responses; none were needed.

**Decided during the build.**
- D-1 three exports only (`AppShell`, `UserMenu`, `PageHeader` + types); the inner parts stay private so no export is frozen. One extra private file, `SideColumn.tsx`, was split out of `AppShell` to keep functions under the 50-line sensor.
- D-4/D-7 Radix Accordion (open menu) and Radix NavigationMenu (rail flyouts, opened on hover and on keyboard focus; arrow keys move between rail headings, Tab enters the flyout). Hand-rolled controls were refused.
- D-5 (changed in build) the accessible name of a counted item or heading is its visible words, "Loads 2", not "Loads — 2": axe `label-content-name-mismatch` (WCAG 2.5.3) failed on the dashed form in a real browser. The same fix: the `UserMenu` trigger name is "<name> · <triggerLabel>" and its initials are generated content.
- D-9 the slide-out scrim is `bg-fg opacity-40`, not `bg-fg/40`: an alpha modifier on a CSS-variable colour needs the consumer's Tailwind config to support it.
- Dependencies: `@radix-ui/react-navigation-menu` is pinned to 1.2.14 (not the latest 1.4.1) because that version shares `react-dismissable-layer` with the other Radix packages, and a `pnpm.overrides` floor (with its note) keeps this repo's lock to one copy.

**The contract this creates for consumers.** The packhouse (Run 2) pins the MERGED sha, maps its menu to `AppMenuGroup[]`, passes its router's pathname, supplies every word in EN and PT, removes its own `<main>`, width cap and outer padding, and keeps its server-side route checks. DC, CRM, RMS and Org Admin see nothing until each moves its own pin.

**Outcome.** 850 tests / 44 files (baseline 803); typecheck clean; mutation battery 11/11; real Edge proof ALL PASS, frames `runs/change-30/evidence/frames/`; version 0.14.0. No consumer pin bumped. Evidence: `runs/change-30/`.

---

## CR-DESIGN-SYSTEM-018 — a navigation busy signal: a top bar and a spinner on the clicked link

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Date | 2026-10-11 |
| Raised by | Owner ruling under Org Admin **CR-ORGADMIN-015** (its `loading.tsx` is removed because of the Next 15.4.2+ stall, vercel/next.js#87529, #66426) |
| Approved layout · ship mode | **A** (a filling bar, recommended) · **on-green** |

**Asked.** A shared "page is on its way" signal: a thin house-yellow bar across the top of the content area while a client navigation is in flight (old page stays, no layout shift, reduced-motion respected, `role=progressbar` / `aria-busy`), and a small spinner on the clicked link via `useLinkStatus` inside the kit `Link`, with an opt-out. No Suspense boundary, no `loading.tsx`. Same on tablet, no extra network.

**Decided at the plan gate.** Plan approved, layout A, ship on-green. The tension between "every consumer gets it" and the lane rule "never change a default" is resolved by making a `NavigationBusyProvider` the on-switch: inside one, every kit `Link` gets the spinner (opt-out `pendingIndicator={false}`); outside one, `Link` renders exactly as before. A 150 ms delay keeps quick page changes from flickering. Programmatic navigation and back/forward are not covered.

**Clarify questions and answers.** None recorded in the owner responses; none were needed.

**Outcome.** 517 tests / 25 files (baseline 464 / 23); typecheck clean; mutation battery 7/7; real-browser proof 26/26 (frames 01–08, 64/64 revalidating server-action submissions with no `loading.tsx`); version 0.3.0. No consumer pin bumped. Evidence: `runs/change-16/`.

---

## CR-DESIGN-SYSTEM-015 — the opt-in packhouse theme

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Date | 2026-10-09 |
| Raised by | Bananaworld Packhouse (`bananaworld-ph`) EPIC-001-M-02 |
| Approved layout · ship mode | n/a (not UI-bearing) · **on-green** |

**Asked.** Add an opt-in packhouse theme to the shared kit: five accent tokens only, behind `[data-theme="packhouse"]`, exported as `./themes/packhouse.css`, version 0.1.0 → 0.2.0, a guard test, a README entry; and re-check every DC and CRM screen plus their CI against it (QG-CEN-003).

**Decided at the plan gate.** Plan approved, ship on-green. The colour (teal, option B) was the packhouse owner ruling DLC-DEC-054. The plan added `:root[data-theme]` to the selector list so the theme wins on `<html>` regardless of import order, and kept to five tokens (so the attribute must sit on `<html>`).

**Clarify questions and answers.** None recorded in the owner responses; none were needed.

**Re-check ruling (owner, 2026-10-09).** The DC + CRM re-check was BLOCKED under the plan's literal rule (two required checks red, screenshots not pixel-zero) but no difference traces to this change: browser CSS/JS byte-identical (DC 513/513, CRM 215/215), the two red checks (DC Gitleaks, CRM Dependency Audit) are red on each app's `main`, and screenshot variation is run-to-run noise. The owner ACCEPTED it as clearing QG-CEN-003 / packhouse AC-02, and changed the fingerprint rule to code-only (`git rev-parse <sha>:src` and `:package.json`). The two red checks become their own change runs.

**Outcome.** 464 tests / 23 files (baseline 458 / 22); typecheck clean; mutation battery 6/6; real-browser frames 01–03. Evidence: `runs/change-12/`.

---

## CR-DESIGN-SYSTEM-014 — an activity timeline and a change table

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Raised by | Bananaworld-DC **CR-DC-222** (the per-document History button), 2026-10-06 |
| Branch point | `origin/main` @ `d94a5ebf` (CR-DESIGN-SYSTEM-013, PR #32) |
| Approved layout | **A** — approved in DC (`CR-DC-222` plan §2, §6.1); no mockup gate here (the -008 / -011 precedent) |
| Ship mode | on-green; merged by the authoring session on the owner's approval of the DC plan (its brief, point 2) |

| # | Decision | Rationale |
|---|---|---|
| D-1 | **Three new runtime exports** (`ActivityTimeline`, `ActivityTimelineItem`, `ChangeTable`) **and their types; nothing else moves.** | Additive keeps it a change: every consumer pins by sha and moves when it chooses. |
| D-2 | **`ChangeTable` is DC's CR-DC-221 `DiffTable`, promoted with its exact classes.** | The request asks for ONE shared component. Promoting the shipped table leaves one copy, and DC's Audit Log panel renders identically. |
| D-3 | **A `values` mode (Field · Recorded as).** | Some DC records keep only their new values. Painting each as "— → value" would claim a "before" nobody recorded. |
| D-4 | **The toggle for kept-back rows lives inside `ChangeTable` (`more`).** | It has one caller. A separate disclosure export would be a second name for one use. |
| D-5 | **No clock, zone, sort or grouping in the package.** | The consumer writes every word and orders the entries (TECH-COMP-003). Grouping by day was layout C, which was not picked. |

**Clarify questions and answers:** the owner responses for CR-DC-222 were "[plan] plan APPROVED (layout A) — ship
on-green". No further question arose. **Outcome:** `runs/change-13/output/test-results.md` (458/22, battery 5/5,
sensors 0).

---

## CR-DESIGN-SYSTEM-013 — "Select all" ticks every option, so the reader can untick what they do not want

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **BUILT, GREEN, CLOSED OUT, PR OPENED.** D-1…D-5 recorded below. 0 open defects, 0 open decisions |
| Date | 2026-10-06 |
| Raised by | The owner, 2026-10-06 |
| Branch point | `origin/main` @ `26fa005` (CR-DESIGN-SYSTEM-012, PR #31) |
| Approved layout | **B** — the box counts ("5 of 6 batches"), the open list names what is hidden (`runs/current/mockups/CR-DESIGN-SYSTEM-013/option-b.html`) |
| Ship mode | **on-green** — the conductor polls CI and merges |
| Archive | `runs/change-10/` (see D-5: CR-011's earlier archive there moved, byte for byte, to `runs/change-10/CR-DESIGN-SYSTEM-011/`) |

### What was asked
The owner, in their words: *"when you select all, it physically selects and makes a tick mark next to all the
batches... because all have been selected you can actually go and deselect ones that you don't want to see...
now there's no way to just deselect what you don't want to see."* The standard behaviour of every tick-list in
the package (`MultiSelectMenu`, used by `GridFilterRow` and `DataTableToolbar`) should be Excel's: every option
ticked while nothing is narrowed; unticking one hides just that one; Select all re-ticks everything; unticking
Select all clears every tick. The trigger and the counts must stay honest. The plan was to choose deliberately
between storing "everything except X" as an include list or an exclude list without breaking stored views.

### What was decided at the plan gate (owner: "plan APPROVED (layout B) — ship on-green")
- **"Everything except" is stored as an EXCLUDE list, in a NEW field** (`excluded` on the grid's select value and
  on the toolbar's multiSelect value; wire encoding a repeated `f_<key>_not`). A batch received tomorrow is not
  silently left out of a saved view, share or schedule, and "all but one" of 200 batches is one id, not 199 (past
  DC's `MAX_FILTER_VALUES = 40`). An include-list value keeps exactly the meaning it has today. A reader that
  predates the field sees "nothing chosen" and **widens**; it never shows only what was hidden.
- **Rows with no value keep showing** in "everything except" (owner confirm point 2).
- **Unticking every box is a draft held in the open menu; the report keeps showing everything** until a box is
  ticked (owner confirm point 3).
- **Opt-in, behind one word** (`selectAll: "allTicked"`), with every default unchanged: four apps pin this
  package and each switches it on in its own change, at the same time as it teaches its query writer `_not`.
- **Layout B** — trigger "5 of 6 batches"; footer "Hidden: SBF-2610-003" / "Nothing hidden" / "Nothing ticked —
  showing everything until you tick one"; "only" keeps today's "SBF-001 +2".

### Clarify questions and answers
None raised. The owner's three confirm points (exclusion form, blank rows kept, empty draft shows everything) were
answered by the plan approval itself; no `[clarify]` line exists in the owner responses.

### Decided during the build
- **D-1 the state machine lives in its own pure module** (`src/components/multi-select-reading.ts`), the React half
  in `MultiSelectAllTicked.tsx` — not appended to `MultiSelectMenu.tsx` as the plan sketched. Appending took that
  file to 546 lines (sensor RC-05); the split follows this package's own `grid-view.ts` ↔ `GridFilterRow.tsx`
  convention. `MultiSelectMenu.tsx` changed by two `export` keywords and a comment.
- **D-2 an exclusion read back for a def that has not opted in opens as "All" and reports `widened: true`**
  (`filterValueFromStored`). Honouring it would hide rows behind a control reading "All depots".
- **D-3 one existing spec extended, not weakened:** `DragBoard.additive.test.tsx` pins the export inventory
  exactly; it now lists this change's three approved names (plan §4.5) and still fails on any undeclared export.
- **D-4 the dependency audit — `source-map-js` override.** A new high advisory (GHSA-68fv-2mgg-jv7q, <1.2.2, via the
  auto-installed `next` peer > postcss) failed the audit on every PR, `main` included. Fixed with a
  `pnpm.overrides` floor (`source-map-js@<1.2.2` → `^1.2.2`) — the remedy the owner chose twice for this exact shape
  (D-12 of `-002`; the `-009` gate) — **not** an `ignoreGhsas` entry. An override is a fix, not an exception; no
  consumer's install moves.
- **D-5 the archive slot.** The conductor assigned `runs/change-10/`, which already held CR-011's archive. CR-011's
  six files were moved unchanged into `runs/change-10/CR-DESIGN-SYSTEM-011/` (pointer: `runs/change-10/README.md`)
  rather than overwritten. Historical citations of `runs/change-10/...` for CR-011 resolve through that README.

### The contract this creates for consumers
**Additive only.** Three new exports (`gridFilterExclude`, `gridFilterExcluded`, `storedExclusionFromFilterValue`);
two optional fields (`excluded`); one widened literal union (`selectAll` gains `"allTicked"`); one optional
parameter (`filterValueFromStored`'s `storedExcluded`). Nothing removed, renamed or re-defaulted. Follow-ups per
app (plan §7): **DC** bumps to the MERGED sha, flips `grid-props.ts:95`, and teaches `_not` to its URL writer,
parser, SQL (`expr IS NULL OR expr NOT IN (…)`), echo and saved views in the same change; **CRM** flips per def and
stores `storedExclusionFromFilterValue` beside the existing value in the same change.

### Verification
`pnpm test` **450 / 21 files** (baseline **405 / 19**); typecheck clean; byte-identity vs `main@26fa005` **10,029
shapes, 0 differences**; seven-screen snapshot zero-line diff; mutation battery **15/15**; sensors 0 open; audit
exit 0; **real Edge browser: 17/17 checks, 6 frames** (`runs/change-10/evidence/frames/`).

---

## CR-DESIGN-SYSTEM-012 — a picker list can be split into sections

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **BUILT, GREEN (rehearsed), PR OPENED.** D-1…D-4 recorded below. 0 open defects, 0 open decisions |
| Date | 2026-10-01 |
| Raised by | Bananaworld-DC **CR-DC-210** (the tablet count follows the counter, stack by stack) |
| Branch point | `origin/main` @ `76fec2a0` |
| Approved layout | **A** — drawn and picked in the consuming app (`runs/current/mockups/CR-DC-210/option-a.html` frame A1 in DC); no mockup gate here, as `-008` and `-011` |
| Ship mode | **on-green, merged by the raising session** (D-4) |
| Archive | `runs/change-11/` |

### What was asked
The consuming app's owner asked for a searchable batch picker on the counting tablet with two parts — the batches
in this room, then, in a separate section, every batch in the DC — and that a new shared control goes into this
package. `Combobox` already is the searchable picker; it lacked sections.

### What was decided
- **D-1** sections are an optional field on the OPTION (`group?: string`), not a new component and not a new prop:
  one picker, one filter, one keyboard path. A heading is drawn where the group changes in the FILTERED list.
- **D-2** a heading is never an option — no role `option`, no pointer handler, not counted by `activeIndex`. The
  keep-in-view effect reads a per-option ref, because `list.children[i]` would be offset by every heading above.
- **D-3** the component never sorts; a consumer keeps each group contiguous. The filter does not match on the
  group's words (typing "room" must not list every option in the "In this room" section).
- **D-4 — the merge.** The consuming app's approved plan (§5.1) builds this here and then moves DC's pin onto
  `main`; its owner approved the plan with its recommendations on 2026-10-01. The raising session therefore
  merges on green CI, exactly as D-6 of `-011`.

### Clarify questions and answers
None raised here — the consuming app's plan gate answered the drawing (layout A) and the scope.

### The contract this creates for consumers
**Additive only.** No export added or removed; `ComboboxOption` gains one optional field. Without it the listbox
markup is byte-identical to `76fec2a0` (asserted). A consumer that moves its pin and adopts nothing sees nothing.

### Verification
`tests/components/Combobox.test.tsx` 6 → 11, all green on the branch tree (`runs/change-11/output/test-results.md`).

---

## CR-DESIGN-SYSTEM-011 — drag and drop, with a mouse or the keyboard

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **BUILT, GREEN (rehearsed), PR OPENED.** D-1…D-6 recorded below. 0 open defects, 0 open decisions |
| Date | 2026-09-25 |
| Raised by | Bananaworld-DC **EPIC-030-M-06** (`DEP-030-03`, guardrail G8) |
| Branch point | `origin/main` @ `8387f66b` |
| Approved layout | **A** — drawn and picked in the consuming app (`runs/current/mockups/EPIC-030-M-06/option-a.html` in DC); no mockup gate here, as `-008` |
| Ship mode | **on-green, merged by the raising session** (D-6) |
| Archive | `runs/change-10/` |

### What was asked
A general drag control, so the consuming app's day plan can have routes and drivers dragged onto trucks —
with the keyboard as well as the mouse, and with every drag's outcome equal to the same move by dropdown.
G8 of that app's epic says the control goes into this package FIRST, and a consumer-local drag primitive is a
defect.

### What was decided
- **D-1** the pointer pick-up is deferred one tick (a layout change inside `dragstart` can abandon a drag).
- **D-2** one `putDown` for both input paths, and it re-asks `accepts` — a refusing place never receives a drop.
- **D-3** ↑/↓ do not wrap.
- **D-4** after a keyboard drop, focus goes to the item's grip in its new place — only if focus was lost.
- **D-5** outside a `DragBoard` every piece is inert.
- **D-6 — the merge.** The consuming app's owner was asked (EPIC-030-M-06 logic plan, owner question 1)
  whether the session may merge this change once its checks pass, or whether they keep the button; the plan
  recommended the session, on the ground of §4 of this change's plan (additive only; the CRM untouched until
  it moves its own pin). The owner **approved the plan**, recommendations included, on 2026-09-25. The
  raising session therefore merges on green CI. Recorded in the consuming app as DECISION-524 (a).

### Clarify questions and answers
None raised here — the consuming app's gates answered the drawing (option A) and the scope (touch drag out;
the keyboard in; the dropdowns stay every drag's twin).

### The contract this creates for consumers
**Additive only.** 123 runtime exports at `8387f66b` still exist; six are added (`DragBoard`, `DragGrip`,
`DragKeyboardHint`, `useDragBoard`, `useDropTarget`, `DRAG_BOARD_MIME`); the grid's column drag is unchanged —
all asserted in `tests/components/DragBoard.additive.test.tsx`. A consumer that moves its pin and adopts
nothing sees nothing.

### Verification
Rehearsed locally on the branch tree and on untouched `main` (`runs/change-10/output/test-results.md`):
+23 specs, the only failures identical on `main` (the rehearsal runner's toolbar snapshots); typecheck clean
on `src/**` and `tests/**`; the mutation battery **11/11**; and the control driven in the consumer's real browser (mouse and keyboard) before this merged.

---

## CR-DESIGN-SYSTEM-010 — review follow-up on CR-DESIGN-SYSTEM-009 (3 reviewer findings)

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **BUILT, GREEN, CLOSED OUT, PR OPENED.** Plan-gate decision ACCEPTED; D-1…D-6 recorded below. 0 open defects, 0 open decisions |
| Date | 2026-09-10 |
| Branch point | `origin/main` @ `3143646` (CR-DESIGN-SYSTEM-009, merged as PR #22) |
| Approved layout | **A** — the tick at the top means "everything is showing" |
| Ship mode | **on-green** |
| Archive | `runs/change-09/` |

### What was asked

An independent reviewer session was given CR-DESIGN-SYSTEM-009's owner-approved plan and its diff —
and nothing the build session had written about its own work — and asked one question: *does this do
what was approved?* It raised three defects. Each was judged real; none was severe enough to send
CR-009 back to its builder, so **CR-009 merged with them in it and the code went live**. This change
fixes them.

| # | Severity | The reviewer's finding |
|---|---|---|
| **F1** | medium/high | `GridFilterRow.tsx:281` — the grid's multi-select counts and commits only ids present in `options`, silently under-reporting and then discarding a stored id the option list no longer offers — diverging from the toolbar, which **this same change deliberately taught to preserve unknown values** |
| **F2** | medium/high | `DataTableToolbar.tsx:397` — tapping the new tri-state "Select all" commits every option id instead of clearing, so it **narrows** the table (dropping rows whose value is null/blank) and lights "Clear", where the row it replaces widened to everything |
| **F3** | medium/medium | `Table.tsx:481` — `TableCellProps.width` shadows the inherited `TdHTMLAttributes.width` and is destructured out rather than forwarded, so the legacy HTML attribute is silently lost and any consumer passing it fails typecheck at its pin bump |

### What was decided at the plan gate

**APPROVED, layout A, ship mode on-green.** One recorded owner response: `[plan] plan APPROVED
(layout A) — ship on-green`. No revision was asked for and no clarification was sought, so there are
**no `[clarify]` lines for this change** — stated explicitly, because an absent record and an
unrecorded one look identical from outside.

| # | Decision | Rationale |
|---|---|---|
| **D-1** | 🔴 **All three findings were re-confirmed against the code AS IT STOOD before any fix was designed, and all three still held.** None was dropped. | A finding is one reviewer's reading of a diff at one moment, and a later change may already have corrected it — implementing a fix for a defect that is not there makes the system worse and passes every gate on the way. `main` had not moved (`HEAD` = `3143646`, the plan's own merge base) and **every line reference the plan cites was exact**: `GridFilterRow.tsx:284/289/293/343`, `DataTableToolbar.tsx:399`, `GridFilterRow.tsx:326`, `Table.tsx:483`/`:487`. **F3 was confirmed by COMPILING rather than by reading**, because the plan itself flagged that `node_modules` was absent when it was written: `@types/react/index.d.ts:3541-3551` declares `TdHTMLAttributes.width?: number \| string`, `:3553-3560` declares none on `ThHTMLAttributes`, `git show 6ed975d:src/components/Table.tsx` contains **no `width` at all**, and a probe reproduces `TS2322` against the pre-change tree. |
| **D-2** | **Three findings, ONE fix — finish the extraction rather than patch three call sites.** The value arithmetic joins the presentation in `MultiSelectMenu.tsx` (`multiSelectChosenLabels` moved in from the toolbar, `multiSelectToggle` new), and both surfaces call it. | CR-009's stated remedy for *"two multi-selects that look or count differently is the defect"* moved the **presentation** and left the **value arithmetic** — which stored ids count as chosen, what labels they produce, what a tick commits — duplicated at each call site. Three of the four duplicates then disagreed (F1) and the fourth was wrong in both copies (F2). Patching each site would leave the same structure that produced the divergence in the first place. **The count is now `values.length` in both surfaces, by construction.** |
| **D-3** | 🔴 **The master row LOSES THE ABILITY TO NARROW: `onToggle: (all: boolean) => void` becomes `onShowEverything: () => void`.** | Radix hands the next checked state, and **all three starting points now mean the same thing** (stop narrowing). A boolean the call site must interpret is exactly how F2 got in — both call sites read `all === true` as "commit every option id", which drops every row whose value is blank (`matchesFilter` requires `actual !== null`) and lights "Clear" on a gesture made to see MORE. With no boolean to branch on and no id list reaching the row, **the defect becomes unreachable rather than fixed** — the same argument `useCellLayout` makes about conditional hooks in `Table.tsx`. ⚠ **This is a RENAME on an internal, un-barrelled component** whose only two callers are in this package and both changed here; `components/index.ts` is byte-unchanged, so no export surface moved and the lane rule holds. |
| **D-4** | **The owner picked layout A** — ticked + `All N` when nothing is chosen, a dash + `N of M` while some are, ticked + `N of M` when every option is named by hand. | The tick means *"nothing is being hidden"*, which is the honest reading of the not-narrowed state, and tapping the row always returns to the whole list — blanks included. ⚠ **Ticking every option by hand is still NOT "everything"**, and that is deliberate: it is a request for N named values, so a blank-valued row is correctly left out. `All 3` versus `3 of 3` is what tells the two ticked states apart on screen; both readings are asserted by spec. The pick changed **two lines** — `state` and `count` — and nothing else in the change depended on it. |
| **D-5** | **`TableCellProps.width` is WIDENED to carry both meanings (`TableColumnWidth \| number \| (string & {})`), not renamed.** `TableHeadProps` is deliberately **not** widened. | Renaming the prop to `columnWidth` removes `width` from the export surface, which the additive-only lane rule **forbids outright**, and it would leave the head and the cell with two different names for one column answer — defeating CR-009 §C.4a's *"declare the step once and pass it to all three"*. The four step names are not valid HTML widths, so no value changes meaning in either direction. **The asymmetry with `TableHead` is React's, not this file's:** `ThHTMLAttributes` declares no `width`, so `<TableHead width={120}>` was already a type error before CR-009 and is not a regression — widening it would be a new feature wearing a repair's clothes. ⚠ Plan **OQ-2 is settled: `(string & {})` compiles cleanly under this repo's TS config**; the `\| string` fallback was not needed. |
| **D-6** | **`src/lib/table-controls.ts` is NOT touched — the engine is right, and the defect is at the control that builds the list.** | The reviewer's F2 cites `matchesFilter`'s multiSelect arm. But `[]` meaning "not narrowed" and a non-empty list meaning "these values only" is correct. Teaching the engine that "every option" means "no filter" would change behaviour for **every existing multiSelect caller** the moment a reader ticked the last box by hand — a larger and much quieter change than the defect itself, and not additive. |

### Clarify questions and answers

**None.** The plan gate produced exactly one owner response — `[plan] plan APPROVED (layout A) — ship
on-green` — with no revise note and no clarification requested. Recorded explicitly per spec §3a.4, so
that "no questions were asked" is distinguishable from "questions were asked and not written down".

### Also recorded

- 🔴 **One half of F1 is a behaviour correction in already-shipped toolbar code, not a re-alignment.**
  The *discard* on a tick was symmetric — the toolbar dropped unknown ids too, with a comment
  defending it — so both copies were repaired. The plan said so at §0 and it is restated here because
  the two halves of F1 have different characters and only one is drift.
- **`governance/CROSS_SYSTEM_CHANGE_REGISTER.md` is still NOT created here — the ninth consecutive
  change to raise it** (CR-001 D-12, CR-002 D-10, CR-003, CR-004, CR-005 D-12, CR-006 D-12,
  CR-007 D-7, CR-009 D-8, here). Creating it is a governance decision for the owner, not something a
  change may invent. The plan's six-seam map (§4) plus `runs/change-09/` is the record meanwhile.
  ⚠ Separately, still true: **there is no decision-log entry for CR-DESIGN-SYSTEM-008** — this log
  jumps 007 → 009.
- **No Stage 07 amendment to a rule, contract or workflow was required.** No rule changed
  (additive-only, one-class-per-axis, "consumers move their own pin against a merged sha" and "Radix
  underpins the interactive primitives" were all *obeyed*); no contract changed (`GridFilterValue`
  and `FilterValue` shapes are untouched — only *which ids survive a tick* changed, and `TableCell`
  regained a meaning it had before CR-009); no workflow changed. **This is the recorded N/A, with its
  reason — an unrecorded one would be a skip.**
- **No consumer pin was bumped** (project rule; KI-M001E19-002). No consumer can currently be running
  the defective code at all: `selectAll` and `multiple` did not exist before `3143646`, and
  `bananaworld-dc` pins `6ed975d` (verified at its own `package.json:55`).

---

## CR-DESIGN-SYSTEM-009 — a filter cell holds several values, and the grid reads at a compact density

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **BUILT, GREEN, CLOSED OUT, PR OPEN.** Plan-gate decisions ACCEPTED (D-1…D-8). **D-9 DECIDED by the owner — option A, and D-11 records that it is now EXECUTED.** D-10 (execution owed) is **SUPERSEDED**. `dependency-audit` measures **0 blocking** |
| Date | 2026-09-09 |
| Branch point | `origin/main` @ `6ed975d` (CR-DESIGN-SYSTEM-008, merged as PR #20) |
| Approved layout | **B** — three column width steps, per column |
| Ship mode | **on-green** |
| Archive | `runs/change-08/` |

### What was asked

The owner, about the reporting module this package's grid controls render:

1. *"If I look at the columns and I want to filter by things in the column, I can only select one item
   at a time. That's not very helpful because maybe I want to select multiple items. We have to make it
   so that you can filter by multiple items: a Select All or where you can select individual items or
   multiple items."*
2. *"The report needs to be a little bit wider. I see on some screens that the entire report doesn't
   fit on the screen. If we can make it a little bit wider, we can make the font smaller, a lot
   smaller. I want the rows to be much more compact."*

Ask 2's **width** half is the consuming app's (`bananaworld-dc` caps content at `max-w-[1440px]`) and
was excluded by the CR itself. The **font and row-height** half is this package's, because every part
of that table is a package export.

### What was decided at the plan gate

**APPROVED, layout B, ship mode on-green**, after three plan revisions driven by the owner's notes.

| # | Decision | Rationale |
|---|---|---|
| D-1 | **Widen the existing `select` value with ONE optional field (`values?: readonly string[]`). No fifth `kind`.** | A fifth `kind: "multiSelect"` would make **all 27** of DC's `kind: "select"` columns a migration on both sides of the wire, and would turn every stored `f_room=cold-1` into a value of a kind that no longer exists. **Widening `value` to `string \| readonly string[]` was rejected too, and it is the one that looks cheapest** — DC's `appendFilters` calls `value.value.trim()`, so a union breaks DC's typecheck **the moment it bumps its pin**: a consumer that adopted nothing would be broken by adopting nothing, which is exactly what the lane rule forbids. An optional extra property is assignable into DC's narrower type, so DC compiles unchanged |
| D-2 | **The wire encoding is a REPEATED PARAMETER** — `f_room=A&f_room=B` — stated in `lib/grid-view.ts`'s header; **this package ships no URL codec** | No escaping and no separator to collide with, so an option id containing a comma cannot silently become two filters. And **one value reads identically under both readers**: `get` returns `"cold-1"`, `getAll` returns `["cold-1"]` — so views already saved to disk round-trip to the same rows through the old parser and the new one. A comma-joined parameter was rejected as a second escaping contract. The `f_` prefix and the saved-view definition are DC's vocabulary; a codec here would import an app's names into a pure UI package (**OQ-2**) |
| D-3 | **The multi cell is OPT-IN (`multiple?: boolean`), and the one-value path is left literally untouched** | If the cell went multi by default, DC would pick up a menu that can emit two ids while its own writer still writes one — three ticks on screen, one room in the query, and a total the manager cannot tell is wrong. Opt-in makes that unreachable. It also means the shipped `SelectCell` is the *unedited* function, which is what makes byte-identity **provable** rather than argued |
| D-4 | 🔴 **No second multi-select menu. The shared parts are MOVED, not copied**, into `components/MultiSelectMenu.tsx`; `MultiSelectFilterDef.selectAll` defaults to today's render | The CR named the alternative as the defect: *"two multi-select menus in one product that look or count differently."* One implementation, one arithmetic, one wording — with a documented two-value top row. The default is what keeps every shipped toolbar unmoved; convergence is a one-word opt-in per consumer, at each consumer's own gate, against a merged sha (**TD-1**) |
| D-5 | **The owner picked tick-list option C — a tri-state "Select all" master row carrying `3 of 12`** | Chosen over option A (the shipped `All depots` item) at the mockup gate. Built as a Radix `CheckboxItem` with `checked="indeterminate"`, which emits `aria-checked="mixed"` for free — the single strongest reason not to hand-roll a dash |
| D-6 | **The compact density is asked ONCE on `<Table>` and reaches the head, the filter row and the body. The package default does NOT move.** | *"I want reports to just open smaller"* (owner, plan note 3) settles **OQ-5**: the app chooses, there is no reader-facing switch, and DC writes `density="compact"` once. But the CRM, RMS, org-admin and Manga Verde render tables from these same parts and none asked to shrink — moving the default would be the lane rule broken in the one way that is invisible until four apps bump their pins. One switch reaching all three rows makes "a compact table with a tall filter row" unreachable by construction |
| D-7 | **Long values are CUT with an ellipsis (owner's option 2), at a NAMED THREE-STEP WIDTH declared per column — layout B** | *"I wouldn't want all the columns to be equally narrow… some deserve to be wider, like a customer name"* (owner, plan note 3) settles **OQ-7**. Revision 2's single `columnMaxWidth` cut every over-long column at the same place, which is the awkwardness he described. Three steps (`narrow`/`medium`/`wide`) plus `full` express "roomy / ordinary / tight" and stop 27 magic numbers being invented column by column. A step is a **ceiling, not a fixed width**, so a date column still shrinks to its content. `<colgroup>` was rejected as positional (a hidden column shifts every width by one) and `table-layout: fixed` as giving every column an equal share — the owner's complaint restated as a layout mode |
| D-8 | **`governance/CROSS_SYSTEM_CHANGE_REGISTER.md` is NOT created here** | It still does not exist. **Eighth consecutive change to raise it** (CR-001 D-12, CR-002 D-10, CR-003, CR-004, CR-005 D-12, CR-006 D-12, CR-007 D-7, here). Creating it is a governance decision for the owner, not something a change may invent. The plan's eight-seam map (§2) plus `runs/change-08/` is the record meanwhile |
| **D-9** | ✅ **DECIDED 2026-09-09 — the owner answered `A`: take the repaired versions.** Refresh the `next` peer to **≥ 15.5.24** (which pulls `sharp` **≥ 0.35.4**), inside the `^15.0.0` range this package already declares. **Not** (b) add the GHSAs to the ignore list, and **not** (c) leave the gate red. | Three advisories published **2026-09-08**, the day before the build: `GHSA-2xp9-vwfh-vxw4` and `GHSA-p293-qw3h-jr36` (**critical**, unauthenticated Next.js RCEs) and `GHSA-rgj7-g3m4-5g8c` (high, `sharp` → libheif). `autoInstallPeers: true` puts `next@15.5.19` in the lockfile's production dependencies, so CI's `pnpm audit --prod --audit-level=high` exits 1 and branch protection refuses the merge. **Not caused by this change** — `package.json` and `pnpm-lock.yaml` are byte-identical to `main`, which fails the same audit today. **Re-measured independently this session** (the closure walked from `pnpm-lock.yaml`, the same npm bulk endpoint `pnpm audit` uses): 66 prod pairs deps-only / 106 with optional edges, **16 advisories, 3 blocking, verdict exit 1** — and at `next@15.5.25` + `sharp@0.35.4`, **0 blocking**. `next@15.5.25` is the head of `15.5.x` and is the version that widens its optional `sharp` range to `^0.34.3 \|\| ^0.35.4`, so the patched `sharp` follows from the one bump. Owner card: `runs/current/decisions-pending/CR-DESIGN-SYSTEM-009.md` |
| **D-11** | ✅ **D-9 IS NOW EXECUTED — decision A landed in the CI-fix round of 2026-09-09, and D-10 is superseded.** `next` 15.5.19 → **15.5.25**, `sharp` 0.34.5 → **0.35.4**. **Nothing was added to `ignoreGhsas`**, which is the half of decision A the owner cared about. Mechanism: **two `pnpm.overrides` entries** (`"next@<15.5.24": "^15.5.24"`, `"sharp@<0.35.4": "^0.35.4"`) re-resolved with `pnpm install --lockfile-only`, rather than the bare `pnpm update next` D-10 sketched. | D-10 was right that `pnpm update` and `pnpm audit` are permission-gated here; it did not establish that **`pnpm install --lockfile-only` is not**, which is the opening this round used. An override is not a workaround but the better instrument, and it is the one the owner **already chose in this same file** for `nanoid` at D-12 (2026-08-14): it makes the repaired version a **durable floor**, so a later re-resolution cannot drift back underneath it silently. **The lockfile was still never hand-authored** — D-10's second refusal stands and was honoured; the file is generated. 🔴 **A correction to D-9's reasoning, found by running it rather than arguing it:** `sharp` did **not** follow from the `next` bump. next@15.5.25 widens its optional sharp range to `^0.34.3 \|\| ^0.35.4`, which the already-locked `sharp@0.34.5` still satisfies, so the first re-resolution left sharp untouched and `GHSA-rgj7-g3m4-5g8c` still red; the second override is what cleared it. **Additive check:** `peerDependencies.next` was deliberately NOT tightened (stays `^15.0.0`) and pnpm honours `overrides` only in the root workspace project, so no consumer's resolution moves. **Verified:** `pnpm install --frozen-lockfile` ✅, `pnpm typecheck` ✅, `pnpm test` **363/363** ✅, and the audit closure re-walked — **3 blocking → 0**, the walk first validated by reproducing CI's own published pre-fix numbers exactly (3 blocking / 6 ignored / 7 moderate). **Follow-up created, deliberately not taken here:** 4 of the 6 standing `ignoreGhsas` entries are now inert; retiring an owner-approved accepted-risk entry is a posture change in its own right, not a side effect of a CI fix. `known-issues.md` §A. |
| **D-10** | ⚠️ **SUPERSEDED BY D-11 — kept, not deleted, because the refusal it records was correct at the time.** 🔴 **D-9's execution is OWED, not done. This build session could not perform it, and did not fake a way around it.** The bump is one command plus one commit on `change/cr-design-system-009`, by an actor with package-manager permission: `pnpm update next && pnpm install --lockfile-only`, then commit `package.json` (unchanged) + `pnpm-lock.yaml` with **CR-DESIGN-SYSTEM-009** in the subject. Until it lands, CI's `dependency-audit` job stays red and the PR cannot merge. | Every `pnpm` invocation is permission-gated in a build worktree and an unattended session has no approver — `pnpm --version`, `pnpm audit` and `pnpm update` were each refused. **That gate is deliberate and was honoured rather than evaded:** it exists so a version change is never made quietly in the middle of other work, which is exactly what this would have been. Invoking pnpm's JS entry point through `node` would have satisfied the letter and defeated the point, so it was not done. **Hand-authoring the lockfile was also rejected**, and this is the more tempting of the two: `next@15.5.19 → 15.5.25` plus `sharp@0.34.5 → 0.35.4` is ~35 new package records — `@next/env`, eight `@next/swc-*` platform builds and sharp's `@img/sharp-*` matrix — each needing a registry integrity hash and a correct snapshot dep graph. One wrong hash fails `pnpm install --frozen-lockfile` in **every** CI job and for every consumer; one missing transitive edge installs a broken tree silently. A lockfile is a generated artefact and generating it by hand into a package four apps pin by sha is not a defensible trade. **Escalated in the PR body, `known-issues.md` §A and the handover — a relaunch of the build session will NOT clear it.** |

### Clarify questions and answers

**Five** owner responses are recorded for this change — four at the plan gate, one at the decision
gate. **All five are material and all five are reflected in what was built or in what is recorded as
owed:**

- **`[plan]` — plan REVISE:** *"What I really want to try and avoid is for column fields to wrap. What
  would be the best way to achieve that, for it not to wrap and for it to still show all the columns?"*
  → Answered in plan §C. Measured rather than assumed: **only `TableCell` wraps today** — `TableHead`
  and the filter cells already carry `whitespace-nowrap`. And the honest constraint was put to him
  plainly: *not wrapping does not create space*, it moves the overflow sideways. There are exactly
  three levers — **cut**, **slide**, **show fewer** — and the question was which is the default.
- **`[plan]` — plan REVISE:** *"Okay we'll go for C in both cases and then we'll go for 2 on the
  wording cutoff"* → tick-list **C** (the tri-state master row, D-5), density **C** (the scale in plan
  §B.3, D-6), long values **2** (cut with a "…", recoverable on hover, D-7).
- **`[plan]` — plan REVISE:** *"I want reports to just open smaller. One thing is we've selected the
  narrower option now for the columns but I don't want all columns necessarily to be equally narrow
  because then that will also look awkward. Some columns deserve to be wider, like a customer name for
  instance. Just bear that in mind. I don't know how to approach that but I wouldn't want all the
  columns to be equally narrow. That would also not look practical."* → **Two decisions.** It settled
  **OQ-5** (no reader-facing density switch — the app chooses; D-6) and it **replaced** revision 2's
  single pixel cap with the per-column named scale (D-7). The assumption he was asked to check —
  names and addresses `wide`, most columns `medium`, dates/references/numbers `narrow` — is recorded
  in the plan's owner brief and is a one-word edit per column, not a rebuild.
- **`[plan]` — plan APPROVED (layout B) — ship on-green.** → **Layout B** is the three-sizes-per-column
  option from `comparison.html`, i.e. plan §C.4, and it is what was built.
- **`[decision]` — `A`.** → The answer to the **D-9** card
  (`runs/current/decisions-pending/CR-DESIGN-SYSTEM-009.md`), which offered: **A** take the repaired
  versions *(recommended)*, **B** add the three advisories to the accepted list, **C** leave the gate
  refusing. The owner chose **A**, so `next` goes to ≥ 15.5.24 and `sharp` to ≥ 0.35.4 and **nothing is
  added to `pnpm.auditConfig.ignoreGhsas`** — the two unauthenticated RCEs are repaired, not accepted.
  ✅ **EXECUTED in the CI-fix round — see D-11.** `next` is at **15.5.25** and `sharp` at **0.35.4**,
  `ignoreGhsas` is untouched, and the audit measures **0 blocking**. *(The build round that first
  recorded this could not run a package manager and said so rather than faking it; the conductor
  relaunched on CI red and the bump landed. **B was never quietly substituted for A** at any point —
  the owner's card said the ignore list is not where an unauthenticated RCE belongs.)*
  ⚠ **The estate half the card flagged is unchanged and is the owner's, not this change's:** repairing
  this package's peer fixes **this repo's CI**. It patches no running app. DC, the CRM, RMS, org-admin
  and Manga Verde each pin their own `next` and are presumably on the same vulnerable range — five
  separate lanes and a `COMPLIANCE_REGISTER.md` question, raised here rather than left to look handled.

### What was built, and how the additive claim was proven

Four opt-in additions across 10 source files and 5 test files (+1,588 / −92): the multi-value filter
cell, the compact density, the wrap treatment, and the per-column width scale. **363/363 specs green**
(baseline **re-measured before any edit: 314**), `pnpm typecheck` clean, **+49 specs, 0 existing specs
edited or reddened**.

🔴 **The additive claim was measured, not asserted:** every shape an existing caller can pass was
rendered against `git show 6ed975d:` and against this build and compared on whole `innerHTML` —
**1,972 shapes, 0 differences** — and the seven shipped `DataTableToolbar` screens' DOM snapshot has a
**zero-line diff**. An **8-mutation battery caught 8 of 8**, so the specs are known to redden against
a real defect rather than merely to pass.

**Two departures from the plan's letter, both disclosed, neither behavioural:** one
`TableLayoutContext` where §B.1 sketched two private contexts (identical exported surface), and a
ninth source file because `MultiSelectFilterDef` lives in `lib/table-controls.ts`, not where §3
implied.

**One verification could not be run and is stated as such:** **OQ-8**, whether `max-width` caps a
`<td>` under `table-layout: auto`. No browser binary is executable from a build worktree. A ready-to-
run probe ships at `runs/change-08/output/truncate-probe.html`; the named fallback is recorded and
untaken.

⚠ **Housekeeping note for the owner:** there is **no decision-log entry for CR-DESIGN-SYSTEM-008**,
which merged as PR #20 — this log jumps from 007 to 009. Not this change's to write, and flagged
rather than filled in.

---

## CR-DESIGN-SYSTEM-007 — when a row instruction and a single box disagree, the box wins

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **ACCEPTED** — plan approved at the plan gate, built on branch `change/cr-design-system-007`. All decisions closed; **0 open** |
| Date | 2026-08-25 |
| Branch point | `origin/main` @ `ce47010` (CR-DESIGN-SYSTEM-006, merged as PR #17) |
| Approved layout | **A** — the cell's own answer wins |
| Ship mode | **on-green** |
| Archive | `runs/change-07/` |

### What was asked

A **review follow-up on CR-DESIGN-SYSTEM-006**. After CR-006's CI went green, an independent reviewer
session was given the owner-approved plan and the diff — and nothing the build session wrote about its
own work — and asked one question: does this do what was approved? It raised one finding above the
follow-up bar. The finding was judged real but not severe enough to send CR-006 back, so **CR-006
merged with it in, and the code is live.**

**F1 · `src/components/Table.tsx:249` · medium/medium.** `askedForValign` is true for a row-sourced
`valign` as well as a cell-sourced one, so a row's `valign` is emitted **after** `className` and
silently overrides a cell's own explicit vertical-align utility. It contradicts the approved plan at
**D-6 / §2.4**: precedence is cell > row > default, and position (B) exists so that `className` cannot
defeat *the cell's* prop — the plan never sanctioned a row-level answer beating a cell-level
`className`. No spec covered the combination: T-6's 80-case matrix never sets a row `valign`, and
T-7 / T-8 are cell-only.

The standing instruction was explicit: **confirm the finding against the code as it is now before
planning a fix**, and drop it if it no longer holds — never implement a fix for a defect that is not
there.

### What was decided at the plan gate

**The plan was APPROVED, with layout A, ship mode on-green.**

| # | Decision | Rationale |
|---|---|---|
| D-1 | 🔴 **F1 is CONFIRMED PRESENT and the fix goes ahead.** | Re-read from this worktree at `ce47010`: `const askedForValign = resolvedValign !== undefined;` is present verbatim at line **249**, unchanged since the reviewer saw it. Confirmed a second way at build time by mutation **M-1**, which restores the shipped predicate and reddens the new specs. Not taken on the reviewer's word |
| D-2 | **Layout A — the cell's own answer wins.** | **The owner's choice**, made at the plan gate from three rendered options. **B (declare today's behaviour intentional)** was rejected on the facts, not on taste: `className` was the *sole* way to express a per-cell vertical answer before CR-006 — which is the entire reason D-2 of that change pinned the default's *position* — and the failure mode is a **silent visual misalignment**, the exact bug class CR-006 existed to remove. **C (B plus a dev-time warning)** was rejected as new code, new per-render cost and a `console.warn` plus a class-string scan inside a pure presentational primitive, in a package whose lane rule is minimum surface. A was also the plan's stated default had the owner not picked |
| D-3 | **The fix is ONE predicate: `cellAskedForValign = valign !== undefined`.** | `askedForValign` must mean *"the cell itself asked"*, not *"anybody asked"*. It was computed from `resolvedValign`, which has **already absorbed the row's answer** — so a row-sourced value took the *asked* path. Resolution itself is unchanged, so a row still answers for cells that express nothing of their own |
| D-4 | 🔴 **Both class-emission positions stay, and keep their positions.** | The standing warning in `SESSION_HANDOVER.md` §2 — do not collapse them — is obeyed, and this change **depends** on both existing: the whole fix is *which slot* a row-level answer lands in. A row-level answer is a **default** for cells with no vertical answer of their own, so it is emitted at position (A) where the untouched `align-middle` default sits; only the cell's own prop earns position (B), after `className` |
| D-5 | **Final precedence, stated once so it can be pinned: cell `valign` prop > cell `className` > row `valign` prop > the `"middle"` default.** Written into the `Table.tsx` file header and BOTH `valign` doc-comments. | The middle rung is the addition — a *cell-level* answer sitting above a *row-level* one, which is **D-6 of CR-006 read literally**. It is put in the source, not only in this log, because the rule living only in a decision log the next author would not open is **how the defect survived review in the first place** |
| D-6 | **`"middle"` stays the default, in the position it has always occupied. Nothing is added, removed, renamed or exported.** | CR-006's **D-2** is untouched (T-1 pins the value, T-8 the position; mutations M-2 and M-4 both redden T-8). `VAlign` stays module-private (D-7 of CR-006); all three barrels are byte-identical. This is a behaviour correction inside one function body, not a new field |
| D-7 | **`governance/CROSS_SYSTEM_CHANGE_REGISTER.md` is NOT created here.** | It still does not exist and there is no `governance/` directory. **Seventh consecutive change to raise it** (CR-001 D-12, CR-002 D-10, CR-003, CR-004, CR-005 D-12, CR-006 D-12, here). Creating it is a governance decision for the owner, not something a change may invent. Seams are recorded in `centrality-scorecard.md` §4 instead |

### Clarify questions and answers

The owner responses recorded for this change were:

- **`[plan]` — plan APPROVED (layout A) — ship on-green.**

That single response settled the one open question the plan raised as a decide-point — **OQ-1**: which
should win when a row-level and a cell-level instruction disagree (**A** the single box wins /
**B** leave it as it is today, the line wins silently / **C** the line wins, plus a development-time
warning). The plan's stated default had the owner not picked was **A**, and the owner picked **A**, so
A is what was built. See **D-2**.

The plan's three other open questions were marked non-blocking and were not put to the owner:
**OQ-2** (the cross-system register) is carried as **D-7**; **OQ-3** (CR-006's technical-debt items)
is unaffected — those items stay in `runs/change-06/technical-debt.md`, which was **cited and never
edited**, since a closed unit is immutable; **OQ-4** (each consumer's standing one-line
`grep -rn "valign" src` before its pin bump, CR-006 D-8) is unchanged by this change and still owed by
CRM, RMS, org-admin and Manga Verde.

### Decided during the build

| # | Decision | Rationale |
|---|---|---|
| D-8 | **No `technical-debt.md` is created for this change.** | The plan anticipated one debt item — a documented silent override — but **only under option B**. The owner chose **A**, which *removes* the silent override rather than documenting it. There is no residual: no shim, no deprecated path, no TODO, no half-migration. Recorded as an outcome with its reason in `known-issues.md` §D rather than left as an unexplained absent file |

### The contract this creates for consumers

**No consumer pin is bumped by this change and no consumer file is touched.** Each consumer moves its
own pin, in its own change, against the **merged** sha on `main` — never a branch sha
(**KI-M001E19-002** is that exact mistake on record).

This change **fixes no screen.** The CRM's sagging sales-order row is fixed only after three steps in
order: this merges → the CRM bumps its pin to the merged sha → the CRM passes `valign="top"`. Fixing
the precedence now means **the CRM never meets the bug**, and that window closes at step two.

⚠ **One honest asterisk, declared in the plan rather than discovered at a gate:** cells inside a row
that *sets* `valign` are the only ones whose output moves. Measured across 576 such shapes — 456
identical strings, 72 differing in class **order** only (identical rendering), and **48 rendering
changes, every one exactly the defect's shape**. **Zero consumers can observe either sub-case today**:
DC's pin predates `TableRow.valign` entirely and `valign` appears 0 times repo-wide, and CRM, RMS,
org-admin and Manga Verde are all behind CR-006 by construction.

### Verification

| Gate | Result |
|---|---|
| `pnpm typecheck` | clean |
| `pnpm test` | **269 passed / 14 files** (baseline re-measured before any edit: **263 / 14**) |
| New specs | **6** (T-17 … T-22); **0 existing specs edited**; **0 existing specs reddened** |
| **Additive proof** | All three barrels byte-identical; `src/` **+31 / −13** with `git diff -w` identical (no whitespace churn); **1,536 caller shapes rendered against `main@ce47010` and diffed on whole `innerHTML` — byte-identical** |
| Mutation check | **5 run, 5 caught.** M-1 restores the shipped defect and reddens T-17/T-18, proving the new specs bite |
| Dependency audit | 6 highs, **all six on the standing ignore list, 0 new, 0 blocking**. Reproduced in Node — `pnpm audit` is permission-blocked. **The handover's demanded third sanity check was implemented and passed** (0 of 13 parsed ids empty or non-GHSA) |
| Migration | none — this package has no database |
| Throwaway Postgres | never started; nothing left behind |
| In-session defect | **1 found, 1 fixed** — `defect-log.md` D-1, the mutation harness reverted the unstaged fix |
| Context-usage row | logged ✅ (`--project bananaworld-design-system`) |

---

## CR-DESIGN-SYSTEM-006 — a row of fields can line up along the top

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **ACCEPTED** — plan approved at the plan gate, built on branch `change/cr-design-system-006`. All decisions closed; **0 open** |
| Date | 2026-08-24 |
| Branch point | `origin/main` @ `fc6f6c6` |
| Approved layout | **A** — a row-level default (`<TableRow valign>`) **with** a per-cell override (`<TableCell valign>`) |
| Ship mode | **on-green** |
| Archive | `runs/change-06/` |

### What was asked

`TableCell` hardcoded `align-middle` in its class list (`Table.tsx:197`) and its `align` prop controls
**horizontal** alignment only — there was no vertical option at all. On the CRM sales order line grid
the first cell is taller than the others because it renders an `AvailabilityChip` under the item
combobox, so every other field in the row — container, quantity, unit, unit price, line total — floats
to the middle of that extra height and sits visibly lower than the item it belongs to.

The request was explicit on four points. **Add a vertical option** (most likely `valign` on
`TableCell`), and **consider whether `TableRow` should set it once for all its cells — choose and
justify**. 🔴 **The default must stay `middle`**: five apps pin this package by sha and flipping it
would silently move the contents of every table in the estate. **Follow the package's own alignment
precedent** — the `alignClass` comment records that a stray default `text-left` once overrode
`numeric`'s `text-right` — so emit exactly one vertical class, and make sure a caller's `className`
cannot silently defeat it. **Say how byte-identity was proved, not just assert it.** The CRM-side
adoption was named as explicitly out of scope.

### What was decided at the plan gate

**The plan was APPROVED, with layout A, ship mode on-green.**

| # | Decision | Rationale |
|---|---|---|
| D-1 | **Two optional fields — `valign?: VAlign` on both `TableCellProps` and `TableRowProps`.** Nothing removed, no default changed, no export surface moved. | Five repos pin this package by git sha and each bumps when it chooses. Purely additive is what keeps this a change rather than a coordinated multi-app migration. |
| D-2 | 🔴 **The default stays `"middle"`, and it stays in the POSITION `align-middle` has always occupied in the class list.** | Two separate contracts, and the second is the one that is easy to miss. Before this change the base `align-middle` sat first and a caller's `className` beat it — so `className="align-top"` was the **only** way to top-align a cell, and it is certainly written somewhere across five pinned apps. Moving the default to the end of the list would keep the "default is middle" claim true and silently revert every one of them. Pinned by T-1 (value) and T-8 (position), proved by mutations M-1 and M-2. |
| D-3 | **An explicit `valign` is emitted AFTER `className`; the untouched default is emitted in place.** Exactly one vertical class enters the list, in exactly one of two positions. | `cn` is `twMerge(clsx(...))` and twMerge keeps the **last** of two conflicting classes. Emitting the asked-for class last is what makes a stray utility in `className` unable to silently defeat the prop — the request's explicit requirement (T-7). Emitting the untouched default in place is what preserves today's workaround (T-8). One mechanism, two positions, both tested. |
| D-4 | **Layout A — a row-level default with a per-cell override.** | **The owner's choice**, made at the plan gate from three rendered mockups. **B (per-cell only)** was rejected because the bug is a property of the *row*: the CRM's line has six cells, per-cell-only makes correctness depend on a caller never missing one, and **the miss is silent** — a single unflagged cell sags exactly the way the bug does today. **C (whole grid, no exceptions)** was rejected as too blunt: a buttons/actions column genuinely reads better centred, and C offers no way to say so without falling back to `className`. A keeps the escape hatch where the exception actually lives. |
| D-5 | **The row carries its answer through a module-private React context, and provides it ALWAYS — including when `valign` is `undefined`.** | `TableRow` spreads arbitrary children, so `React.Children.map` + `cloneElement` would break on fragments, on `.map`ped cells and on cells rendered by a wrapper. A context is invisible in the DOM and composes through any depth. **Always** providing means a row **resets** the value, so a `<Table>` nested inside a top-aligned cell does not silently inherit that row's alignment; providing only when set would keep the React tree unchanged for existing tables at the price of exactly that leak, and the leak's failure mode is *silent visual misalignment* — the bug this change exists to fix. Correctness won. DOM cost is zero, which the 384-shape render diff proves. |
| D-6 | **Precedence is cell > row > default.** | The more specific answer wins, which is what callers expect and what makes layout A's opt-out work. Pinned by T-11; mutation M-4 inverts it and T-11 reddens. |
| D-7 | **`VAlign` stays module-private — not exported from any barrel.** | Exactly the precedent `Align` already sets in the same file. An export is a permanent contract across five pinned apps; a new optional field on an already-exported interface needs no barrel edit. All three barrel diffs are empty. |
| D-8 | **The prop is named `valign`, knowingly shadowing React's deprecated `TdHTMLAttributes.valign` presentational attribute — declared rather than hidden.** | This is precisely the move the file already made once: `align?: Align` shadows and consumes `TdHTMLAttributes.align` identically, and `VAlign` is a subset of the inherited union so the narrowing typechecks. The residual is real and named: a caller passing the legacy attribute today gets a dead DOM attribute and middle alignment, and after this change gets what it literally asked for. **DC is proven clean — zero occurrences repo-wide.** CRM, RMS, org-admin and Manga Verde **cannot be read from a build worktree and were not opened**; each owes a one-line grep at its own pin bump. Zero-residual fallback if a live usage is ever found: rename to `verticalAlign` (unreachable today — passing it is a TypeScript error). Carried, not built. |
| D-9 | **`TableHead` gains nothing.** | Header cells are single-line by construction (`whitespace-nowrap`) and no caller has asked. Widening two surfaces to answer one request is the configurability-in-anticipation this package has refused twice (CR-005 D-6, D-10). The fence is asserted by T-14, not assumed. |
| D-10 | **No consumer pin bumped by this change, and the CRM's grid adoption is out of scope.** | Each consumer moves its own pin, in its own change, against the **merged** sha on `main` — never a branch sha. KI-M001E19-002 is that exact mistake on record. This change makes the option exist; the CRM opts in at step three of a three-step sequence. |
| D-11 | **`epicRecommended: false` — this is a change, not an epic.** | Two files, two optional fields, one private helper, one private context. No service, no schema, no new section of the system. It does not decompose into controlled units of work. |
| D-12 | **`governance/CROSS_SYSTEM_CHANGE_REGISTER.md` is NOT created here.** | It still does not exist and there is no `governance/` directory. **Sixth consecutive change to raise it** (CR-001 D-12, CR-002 D-10, CR-003, CR-004, CR-005 D-12, here). Creating it is a governance decision for the owner, not something a change may invent — flagged rather than invented. Seams are recorded in the plan §3, in `centrality-scorecard.md` and in `developer-handover.md`. |

### Clarify questions and answers

The owner responses recorded for this change were:

- **`[plan]` — plan APPROVED (layout A) — ship on-green.**

That single response settled the one open question the plan raised as a decide-point (OQ-1, the
authoring shape: A row-level default with a per-cell override / B per-cell only / C whole-grid with no
override). The plan's stated default had the owner not picked was **A**, and the owner picked **A**, so
A is what was built. See D-4.

The plan's four other open questions were all marked non-blocking and were not put to the owner:
**OQ-2** (is any consumer passing the legacy `valign` attribute — unanswerable from here for four of
five repos) is carried as D-8 and `technical-debt.md` TD-3; **OQ-3** (the cross-system register) is
carried as D-12; **OQ-4** (`TableHead`) is carried as D-9 and TD-1; **OQ-5** (whether DC folds its
hand-rolled sales-order `<td>`s back onto `TableCell`) is another repo's lane and is recorded in the
developer handover.

**No further clarification was requested and none was needed** — no new decision arose during the
build that the approved plan had not already answered, so **no `NEEDS_OWNER: decision` gate was hit**.

### Two findings during the build, recorded rather than smoothed over

1. **Mutation M-3 was not caught by any spec, and is reported as a miss rather than rounded up to
   4/4.** The plan predicted T-6 would catch it. It does not — M-3 is **not a behaviour change**:
   twMerge collapses a duplicated `align-middle` before the class string is emitted, and T-6 counts
   vertical classes in the final, post-twMerge string. This was **measured, not argued** — the full
   320-row authoring matrix is byte-identical between the shipped component and the M-3 mutant. A
   fifth mutation (**M-5**) was added to cover the genuinely-visible positional bug in the same family,
   and T-8 catches it.
2. **The plan's F-14 count was overstated** — it states 50 DC files reference `TableCell`; the actual
   figure is **39** in `src/` (40 including tests). Immaterial: the plan's argument rests on **F-13**,
   that *none* of them passes `valign`, which was re-run and is **zero across the whole DC repo**.
   Recorded in `known-issues.md` A-1 and the build continued, per the standing instruction.

### Outcome

Built as approved. `pnpm typecheck` clean; `pnpm test` **263 passed / 14 files** (baseline **246 / 13**
before any edit, so **+17 new specs and 0 existing specs edited** — this package had no `Table` specs
at all). `src/` is **+77 / −13**, which `git diff -w` reduces to **+67 / −3**: only **three real
deletions**, each itemised, the other ten being the `<tr>` block re-indented into the context provider.
**All three barrel diffs are empty.**

**The byte-identity claim was measured, not asserted:** 384 existing-caller shapes were rendered
against `main@fc6f6c6`'s component and against this one, comparing the entire `innerHTML` — **the diff
is empty**. In addition, T-1/T-2/T-15/T-16 were committed **green against the unmodified component**
as `f59f2c7`, before `src/` was touched, and are unedited and still green.

0 open defects, 0 open decisions. Full evidence in `runs/change-06/`.

---

## CR-DESIGN-SYSTEM-005 — the depot slot's label is chosen by the app wearing the header

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **ACCEPTED** — plan approved at the plan gate, built on branch `change/cr-design-system-005`. All decisions closed; **0 open** |
| Date | 2026-08-20 |
| Branch point | `origin/main` @ `0633476` |
| Approved layout | **A** — the slot is always present; an app with nothing for it shows the faint dash the strip already uses. Omission is not offered |
| Ship mode | **on-green** |
| Archive | `runs/change-05/` |

### What was asked

The shared document header is wearable by a second app in every respect except the one word printed on
it. The second of its four slots hard-codes the label `"DC"`, and **CR-CRM-015 had been BLOCKED since
2026-08-18** — the only blocked change left in the estate — because the CRM has no depot on a document.

The request was explicit on four points. **Follow the `dateLabel` precedent** already in the same file
— one optional prop, defaulted at the point of use — unless there is a reason it must differ.
**Decide explicitly what an app does when it has nothing for that slot**, and if omission is not
offered, say why, because "a four-slot header whose fourth slot is permanently blank is a defensible
answer, but it must be a stated one and not a thing the CRM discovers." **It is additive or it is
wrong.** And it named the trap: **Bananaworld-DC asserts against this file's SOURCE TEXT**, not its
behaviour, so an edit here is a delayed-action failure that fires at DC's next pin bump.

### What was decided at the plan gate

The plan offered three answers to the omission question as rendered mockups. The owner answered once:
**layout A, "just go for the logical fix", ship on-green.**

| # | Decision | Rationale |
|---|---|---|
| D-1 | **One optional prop, `dcLabel?: string`, defaulted at the point of use with `props.dcLabel ?? "DC"`.** | The `dateLabel` precedent, applied unchanged, exactly as the request instructed. No discriminant, no config object, no ceremony. A caller that passes nothing renders `"DC"` and is byte-identical to today, which is the whole additive claim. No reason to differ from the precedent was found, so none was invented. |
| D-2 | **`??`, never `\|\|`.** | `dateLabel=""` renders an empty label today. With `\|\|` the new prop would silently fall back to `"DC"` for the same input, and the two label props would behave differently. Special-casing one of them is a divergence from the precedent this change was told to follow. Pinned by a spec, and proved by mutation M-1. |
| D-3 | 🔴 **`DOCUMENT_HEADER_SLOTS` is not changed by one character, and the override sits BESIDE it as presentation.** | **The array is IDENTITY and ORDER; the prop is PRESENTATION.** The array says which slot; the prop says what this app calls it. Bananaworld-DC's `tests/contract/transaction-form-standard.test.ts` asserts the byte-exact declaration and `const slots = DOCUMENT_HEADER_SLOTS;` against this file's source. Both are held; `slots.map(` is unchanged. Nothing here can turn DC red at its next bump. |
| D-4 | 🔴 **LAYOUT A — the slot is ALWAYS present. Omission is NOT offered.** An app with nothing for it passes `dcName: null` and gets the empty state the slot already has. | **The owner's choice**, made at the plan gate from three rendered mockups (A: the existing faint dash; B: the app may drop the box; C: the box stays with an explanatory line). Three reasons, in weight order: (1) 🔴 dropping the slot leaves three children in a `lg:grid-cols-4` strip, putting the document number in column 3 on a wide screen and bottom-**left** on a narrow one — against the owner instruction of 2026-08-08 — so honest omission means restyling the header, which this change was explicitly forbidden to do; (2) the file defines "homogeneous" as *these four slots, in this order, on every desk form*, and a per-app slot count makes the standard a suggestion; (3) no caller asked — CR-CRM-015 needs a word, not a hole. |
| D-5 | **The omission decision is STATED where the CRM will read it, and pinned by a test that fails if it silently changes.** | The request's own requirement. Written on the `dcLabel` prop itself, in `developer-handover.md` §1, and asserted by the spec *"renders FOUR slots always"* across four prop combinations — proved to bite by mutation M-3. |
| D-6 | **Option C — a `dcHint?: string` mirroring `dateHint` — was NOT built.** | Cheap, fully additive, and it would let an app explain a blank box. Refused on **one ground only: no caller has asked.** This component has twice already refused configurability built ahead of a decision nobody has taken (D-3, D-13 of earlier changes). Recorded with a named trigger as `technical-debt.md` TD-2 so it is found rather than re-derived. |
| D-7 | 🔴 **The one existing assertion this change edits is NARROWED, never relaxed — and it was declared at the plan gate, not discovered in the build.** | This repo's own spec *"reads NO session"* scanned this file's source for the concatenated `label="DC" value={props.origin.dcName}`; the label half necessarily moved. It now scans for `value={props.origin.dcName}` — the half that carries the session claim, which is the spec's actual subject — **plus** `label={props.dcLabel ?? "DC"}`, pinning the new default. The file therefore asserts strictly **more** afterwards. The change request did not know this assertion existed; the plan found it (F-9) and put it on the card. |
| D-8 | **A NEW guard is added in return: `DOCUMENT_HEADER_SLOTS` may never gain a second home.** | The request asked that the cross-repo negative be pinned in this repo so a future change here cannot break DC silently. The existing byte-exact source scan is re-fenced with a comment **naming DC's contract test by file** as the reason it exists, and a new spec asserts exactly one array literal of slot names, four entries, `"DC"` second, and that the render still walks the constant. Both proved by mutation M-4 — the edit that would keep every DOM spec green and still break DC weeks later. |
| D-9 | **`dateLabel` is neither removed nor folded into a shape with `dcLabel`.** | Two independent optional props. Folding them would be a breaking reshape of a published interface in a package four apps pin by sha. Asserted: the two do not interact. |
| D-10 | **The "Raised by" slot's label was NOT made overridable.** | Out of scope by the request's own wording; no caller asked. One optional prop away if a second app ever needs it. `technical-debt.md` TD-1. |
| D-11 | **No consumer pin is bumped and no consumer file is edited.** | Consumers move their own pins, in their own changes, against the **merged** sha on `main` — never a branch sha (KI-M001E19-002). **This change does not unblock CR-CRM-015 by itself**: two changes, two lanes, in that order. |
| D-12 | **`governance/CROSS_SYSTEM_CHANGE_REGISTER.md` is NOT created here.** | It still does not exist and there is no `governance/` directory. **Fifth consecutive change to raise it** (CR-001 D-12, CR-002 D-10, CR-003, CR-004, and here). Creating it is a governance decision for the owner, not something a change may invent. The six seams are recorded in `centrality-scorecard.md` §2 and `developer-handover.md`. |

### Clarify questions and answers

The owner responses recorded for this change were:

- **`[plan]` — plan APPROVED (layout A) — ship on-green.**

That single response settled the change's one decide-point: **open question OQ-1, the omission
decision** — A (the slot always present, using the existing empty state), B (an app may drop the slot),
or C (the slot stays and may carry an explanatory hint). The plan's stated default had the owner not
picked was **A**, and the plan recommended A; the owner confirmed A with "just go for the logical fix".
See D-4, and D-6 for why C was not built alongside it.

The plan's three non-blocking open questions were not separately answered and are carried forward:
**OQ-2** (whether DC's contract mirror pins the full concatenated substring — **not answerable from a
build worktree**) as D-7's caveat and `developer-handover.md` §2; **OQ-3** (the cross-system register)
as D-12; **OQ-4** (the "Raised by" label) as D-10.

**No further clarification was requested and none was needed** — no new decision arose during the
build that the approved plan had not already answered, so no `NEEDS_OWNER: decision` gate was hit.

### The rule this change adds

Recorded because Stage 07 requires an amendment when a change alters a rule or contract, and this one
does — twice, both for this component:

1. **The depot slot's LABEL belongs to the wearing app; its IDENTITY and ORDER belong to the package,
   expressed once in `DOCUMENT_HEADER_SLOTS`.** The array and the override sit beside each other and
   are never nested.
2. **The header always renders four slots. Omission is not offered.** An app with nothing for a slot
   uses the existing empty state.

Both are fenced in the source on the `dcLabel` prop — where a build session actually reads — and both
are pinned by specs that fail if either half is broken.

### Outcome

Built as approved. `pnpm typecheck` clean; `pnpm test` **246 passed / 13 files** (baseline **235 / 13**
before any edit, so +11 new specs). `git diff --numstat -- src/` = **+30 / −1**, the single deleted
line itemised (a one-line `return` replaced by its braced form); **all three barrels byte-identical**.
**1** existing assertion narrowed, per D-7. Four deliberate mutations run and all four caught. 0 open
defects, 0 open decisions. Full evidence in `runs/change-05/`.

---

## CR-DESIGN-SYSTEM-004 — a shared paging control for long lists

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **ACCEPTED** — plan approved at the plan gate (after one REVISE round), built on branch `change/cr-design-system-004`. All decisions closed; **0 open** |
| Date | 2026-08-14 |
| Branch point | `origin/main` @ `fc2c5b8` |
| Approved layout | **A** — `Showing 1–25 of 312` at the top left; `Rows per page` + Previous/Next at the top right; the arrows again at the bottom right |
| Approved option | **(a)** — the control is presentation only; the client-side-narrowing trap is answered by a written contract |
| Ship mode | **on-green** |
| Archive | `runs/change-04/` |

### What was asked

Every app has unbounded lists that show everything at once. Add a **shared paging control** to
`@bananaworld/design-system` — a page-size picker (25/50/100/200), previous/next, and an honest
"showing X–Y of N" — so that sixteen lists page from one implementation instead of sixteen.

The request was explicit on three points. **It is not a performance fix** — nothing is slow today and
the owner said so plainly, so no artefact may claim otherwise. **It must be additive** — DC imports
`DataTableToolbar` in roughly eleven files and `useTableControls` in seven, every one of those screens
is live, and none of them asks for paging. And **shipping it is two steps** — consumers pin this
package by exact sha, so CR-DC-052 is not unblocked until this merges *and* DC's pin bump merges.

It also named the one thing that makes this more than a button pair: `useTableControls` narrows
client-side over the rows it holds. Wire that to server paging naively and the operator gets a search
box that searches the 25 rows on screen and silently reports "no match" for a record that exists.

### What was decided at the plan gate

The plan put **both readings of the trap** on the card with the trade-off named, and offered three
layouts. The owner answered twice.

| # | Decision | Rationale |
|---|---|---|
| D-1 | **This is not a performance change and no artefact may claim it is.** | Nothing is slow today; the owner said so. An unverifiable claim cannot pass the close gate. Checked at Stage 05: no artefact in the pack claims one, and nothing measuring speed was run. |
| D-2 | **Option (a): the control is presentation only (TECH-COMP-003); the trap is answered by a written contract.** | (b) — a controlled/server mode on `DataTableToolbar` / `useTableControls` — redesigns a live shared toolbar driven by ~11 call sites across three apps, for a consumer **that does not yet exist**, and cannot answer what `optionsFor` derives its options from when the rows on screen are one page. That question has no good answer without a real caller. Adding (b) later is **itself additive**, so nothing is foreclosed. **Cost, stated rather than softened:** the package cannot enforce the contract, so if a consumer ignores it the defect ships there. |
| D-3 | **(a) and (b) are never mixed.** | A half-controlled toolbar — some narrowing local, some emitted — is the worst of the three and the hardest defect to see. Held: `DataTableToolbar.tsx` and `table-controls.ts` are untouched; there is no partial mode and no unused flag. |
| D-4 | **New files only. `Table.tsx`, `DataTableToolbar.tsx` and `table-controls.ts` are not edited.** | The strongest available additive proof: no existing symbol is called, widened or defaulted differently. Realised as `git diff --numstat -- src/` = **+24 / −0**. |
| D-5 | **One callback, `onChange({ page, pageSize })`, not two.** | Two callbacks let a consumer reach page 9 with a size of 200 against a total of 312 — a state the control would then have to render as "showing nothing". One callback makes it unrepresentable and gives the consumer's fetch effect one dependency. No existing caller constrains the shape. |
| D-6 | **Changing the page size returns to page 1.** | Keeping the first visible row in view needs stable row identity, which a server re-query does not give. Predictable beats clever in a control four apps share. |
| D-7 | **The control clamps for rendering and never calls back to correct its parent.** | A callback fired during render is a re-render loop and a lie about who owns the state. Pinned by a no-callback-on-mount spec so nobody "helpfully" adds one. |
| D-8 | **`Showing 312–312 of 312` is left literal, not collapsed.** | `Showing 312 of 312` reads as a **count**, not a **position**. Ambiguity in a shared control is worse than an ugly dash. |
| D-9 | **Disabled arrows carry no tooltip; the adjacent status text is the reason.** | UX-DS-003's tooltip rule is met by text inches away that a screen reader reads. A tooltip on a disabled button needs a pointer-event wrapper this control should not grow. Recorded rather than skipped silently. |
| D-10 | **`role="status"` on the range text, whose announced text equals its visible text.** | Paging replaces rows silently; the range is the acknowledgement. Same string both ways — the opposite of an aria afterthought. Asserted, including the absence of any `aria-label`. |
| D-11 | **The picker is this package's Radix `Select`; the arrows are `Button`.** | No new dependency, no second idiom, nothing hand-rolled. **Radix ships no pagination primitive**, so the project's Radix rule bites only on the picker — and that is Radix, unchanged. |
| D-12 | **`offset` is part of `TablePageRange`.** | One place computes what the bar says and what the query asks for, so they cannot disagree. Sixteen hand-rolled `(page-1)*size` are sixteen off-by-ones, in the one place where an off-by-one looks like a missing record. `offset + 1 === from` is an asserted invariant. |
| D-13 | **No `variant` prop — one layout is built.** The component does take a `placement` (`"top"` \| `"bottom"`, default `"top"`). | A style variant would be anticipatory configurability and Stage 05 would remove it. `placement` is different in kind: the owner's approved layout **has** two positions, so the component must know which it is drawing. |
| D-14 | **Per-user / per-list page-size memory is NOT built.** | Explicitly out of scope. Raised as a question at the gate rather than smuggled in. Nothing was left half-built for it. |
| D-15 | **`uiBearing: true`** | An operator reads a new line of text and picks a page size. Three mockups plus a comparison page. |
| D-16 | **`epicRecommended: false`** | One control, one pure helper, five files. No new service, integration, tenancy or authorisation model; it does not decompose into five controlled units of work. |
| D-17 | **No consumer pin is bumped and no consumer file is edited.** | Consumers move their own pins, in their own changes, against the **merged** sha — never a branch sha (KI-M001E19-002). |
| D-18 | **The two bars are one component rendered twice, not two exports and not a table wrapper.** | Same props object, so the bars cannot disagree about the page; one copy of the arithmetic; `Table` keeps its neighbours out of its business. |
| D-19 | 🔴 **Exactly one live region per list — only `placement="top"` carries `role="status"`.** | Two bars announcing the same range would speak every page change twice. Asserted by count, not left to care. |
| D-20 | **The picker renders only in the top bar; the bottom bar is arrows only.** | The owner put the picker at the top right. Two pickers would be two sources of truth for one number. Asserted **by absence**, so a tidy-up cannot add one. |
| D-21 | **The top bar is a sibling row between the toolbar and the table — `DataTableToolbar` gains no slot and no prop.** | Putting it in the toolbar would edit the most-depended-upon component in the package (~11 call sites, three apps) to achieve a layout that right-alignment achieves for free. |

### Clarify questions and answers

The plan raised **two** decide-points for the owner, and both were answered. The owner responses
recorded for this change were:

- **`[plan]` — plan REVISE:** *"Let's put the rows per page picker at the top right of the list please
  with the next and previous page arrows at the top and bottom right of the list."*
- **`[plan]` — plan APPROVED (layout A) — ship on-green.**

**The first response is a material design decision and is treated as one.** Revision 1 of the plan
drew a single paging strip **under** the list. The owner replaced that arrangement outright: the
picker once, at the **top right**; the arrows **twice**, top right and bottom right. Revision 2
redrew all three mockups to that arrangement and reduced the remaining open question to where the
`Showing 1–25 of 312` line sits — A (top left), B (in the right-hand cluster) or C (at both ends).

That instruction is also what forced D-18, D-19 and D-20 into existence: rendering the control twice
around one list creates a duplicate-live-region hazard and a two-pickers hazard that a single strip
never had. Both are now rules with specs behind them.

**The second response settled decide-point 1: layout A**, which the plan recommended. It also, by
approving the plan **as written**, settled decide-point 2 — the plan states in §2 that *"this plan is
written to do option (a)"* and the owner gave no instruction to switch. Option (a) is therefore what
was built (D-2), and it was not silently mixed with (b) (D-3).

Plan open questions 3 (remembered page size), 4 (the CRM discrepancy) and 5 (the missing cross-system
register) were flagged as non-blocking and were not answered; they are carried forward as D-14,
`known-issues.md` D-3 and `known-issues.md` C-3 respectively.

**No further clarification was requested and none was needed** — no new decision arose during the
build that the approved plan had not already answered, so no `NEEDS_OWNER: decision` gate was hit.

### The new contract this change creates

A consumer obligation, binding on CR-DC-052 first, written in three places (the fenced comment atop
`src/components/TablePagination.tsx`, `runs/change-04/evidence/developer-handover.md` §2, and
`runs/change-04/technical-debt.md`):

> A table whose rows are paged **by the server** must not use `useTableControls` for searching or
> filtering. `useTableControls` narrows only the rows it holds, which is one page. Send the search
> text and the filter values to the server and let it decide both the rows and the total; feed the
> total back into `TablePagination.totalCount`. Using both together produces a search that hides
> matching records with no indication that it has.

And with it: `totalCount` must be the count of rows **that person may see** — the same scope filter as
the page query — or a number leaks the existence of records (RBAC-PRINCIPLE-001).

### Deviation from the approved plan

**One, and it is a path rather than a premise.** The plan puts the arithmetic spec at
`tests/lib/table-paging.test.ts`; `vitest.config.ts` globs only `tests/pricing/**`,
`tests/sales-order/**` and `tests/components/**/*.test.tsx`, so a file there would never have run.
The repo's own precedent — `table-controls.ts` is a `src/lib` module tested at
`tests/components/table-controls.test.tsx` — was followed instead, leaving `vitest.config.ts`
untouched as the plan requires. `known-issues.md` A-1.

Everything else the plan cites was spot-checked against the code before building and was **exact**:
9 of 9 facts, nothing stale, `main` had not moved.

### Outcome

Built as approved. `pnpm typecheck` clean; `pnpm test` **235 passed / 13 files** (baseline **189 / 11**
before any edit, so **+46** new specs and **0** existing specs edited). Source diff **+24 / −0** —
zero deletions and zero modified lines; the committed `DataTableToolbar` snapshot hash is unchanged
(`ce7bd849…`). Dependency audit: 6 highs, all six on the standing owner-approved ignore list, 0 new.
No migration (this package has no database) and no throwaway Postgres started. **0 open defects, 0
open decisions.** Two technical-debt items recorded, both with a named owner and a revisit trigger.
Full evidence in `runs/change-04/`.

🔴 **CR-DC-052 is not unblocked by this change alone** — only by this **and** DC's pin bump, in that
order, against the merged sha on `main`.

---

## CR-DESIGN-SYSTEM-003 — a toolbar filter may hold several values

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **ACCEPTED** — plan approved at the plan gate, built on branch `change/cr-design-system-003`. All decisions closed; **0 open** |
| Date | 2026-08-14 |
| Branch point | `origin/main` @ `9aa20f7` |
| Approved layout | **A** — the closed trigger reads `Cape Town +2` |
| Ship mode | **on-green** |
| Archive | `runs/change-03/` |

### What was asked

A toolbar filter models a filter as a single value (`FilterValue { kind: "select", value: string }`)
rendered as a Radix Select with an "All" sentinel. One choice replaces the last; there is no way to
express "these two". From the CRM availability screen, a rep wants two rooms, or three depots.

**Add a multi-select filter kind beside the existing one.** A filter definition declares which kind it
is; a screen that wants one value keeps declaring exactly what it declares today and behaves
identically. The request was explicit that this is additive or it is wrong: no existing caller changes
a line and none changes behaviour — and that if the design pulls toward reshaping the single-select to
make room, the answer is to stop and say so rather than migrate nine screens inside a package change.

Excluded by the request: new filter types beyond multi-select, search inside the filter list, grouping,
"select all matching", and any change to the search box, the date-range filter or the toolbar layout.

### Clarify questions and answers

**No `[clarify]` questions were raised or answered on this change.** The owner responses on record are
a single line: *plan APPROVED (layout A) — ship on-green*. The plan's brief asked exactly one question
— how a filter holding several choices should read when closed — and it is answered by that approval;
it is recorded as D-16 below.

### What was decided at the plan gate

**The plan was APPROVED, ship mode on-green, layout A.**

| # | Decision | Rationale |
|---|---|---|
| D-1 | **`multiSelect` is ADDED as a third kind. `select` is not reshaped, not deprecated, not migrated.** | Additive-only is the lane rule. Reshaping would migrate eleven call sites across three repos inside a package change — the epic the request forbids. The tempting alternative (a `multiple?: boolean` on the existing def) was considered again during the build and rejected in writing. |
| D-2 | **`values: []` means All**, mirroring `select`'s `value: null`. | One mental model for both kinds; `clear()` and `emptyFilterValue` then need no special case. |
| D-3 | **Union, never intersection**, and no option to choose between them. | A row holds one value per filter, so "and" is always empty. An option would be anticipatory configurability for a case that cannot occur. |
| D-4 | **Radix `DropdownMenu.CheckboxItem`** — not a new Popover dependency, not a hand-rolled list. | Keyboard, focus and screen-reader behaviour are why the primitive exists (project rule). Already a dependency, already shipped in `RowActions`, so no new dependency and no second dropdown idiom. |
| D-5 | **`onSelect` preventDefault keeps the menu open across toggles.** | Otherwise the menu closes per value and the change fails at the thing it exists to do. Mutation-tested at build time rather than trusted. |
| D-6 | **The "All" wording is reused verbatim from the Select sentinel.** | An unset filter must read identically whichever kind it is, or the toolbar has two vocabularies. Implemented as one shared `allOptionLabel` function so it is structural rather than a promise. |
| D-7 | **The stored shape is a bare `string` for one value and `string[]` for two or more.** | Maximises what a build on an older pin reads correctly: a single-value multi-select is invisible to it, so only the genuinely multi-value case needs new reader code. **This is a new contract consumers must follow** (see below). |
| D-8 | **Two pure stored-shape helpers ship, with a `widened` flag; the wording of any notice stays in the app.** | The package supplies the fact; "the depot filter now shows every depot" is app vocabulary (TECH-COMP-003). |
| D-9 | **The filter def/value types are added to the barrels.** | Their absence is already recorded as a wart in CRM's own source (`AvailabilityView.tsx:118` pins the shape with `as const` because `FilterDef` was unreachable). A consumer writing a two-shape reconciler must be able to *name* `MultiSelectFilterValue` or it re-declares it locally and drifts. Additive; same reasoning as CR-002's D-7. |
| D-10 | **The multi-select control stays private to `DataTableToolbar.tsx`**, like the other two controls. | Exporting it as a standalone primitive is anticipatory — org-admin, which renders its own controls over the shared engine, has not asked. |
| D-11 | **Characterisation tests for the existing kinds are written BEFORE any source edit.** | There was **no test for this engine at all**, so a green suite proved nothing about the existing screens and citing it as the additive proof would have been hollow. This is the request's *"prove it, do not assert it"* read literally. |
| D-12 | **`uiBearing: true`** — three mockups plus a comparison page. | A rep reads and picks something genuinely new the first time a screen adopts it, and the owner had to choose the closed-state reading. |
| D-13 | **`epicRecommended: false`.** | One filter kind, one control, five files. No new service, integration, tenancy or authorisation model. It does not decompose into five controlled units of work. |
| D-14 | **No consumer pin is bumped and no consumer file is edited.** | Consumers move their own pins in their own changes, against the **merged** sha on `main` — never a branch sha (KI-M001E19-002). |
| D-15 | **DC's stale private copy of `table-controls.ts` is not touched.** | Another repo, another lane. Named as seam S-4 debt for DC's own change. |
| **D-16** | **LAYOUT A — the closed trigger names the first chosen value and counts the rest: `Cape Town +2`.** | **The owner's decision at the plan gate**, from three drawn options (A: first + more · B: count only, `3 of 7 depots` · C: tags in the trigger). A names something real, holds one line, truncates predictably and keeps a stable width in a narrow toolbar. It was the plan's recommendation and the owner took it. |
| D-17 | **The blast radius is eleven call sites across three apps, not the nine across two the request assumed.** | Recorded rather than corrected silently: six DC toolbar screens (not eight — two files name `DataTableToolbar` only in comments), one CRM, plus **four org-admin screens that drive the shared engine without the toolbar and that the request did not know about**. No scope change: all eleven are proved unaffected. |

### Decided during the build

| # | Decision | Rationale |
|---|---|---|
| D-18 | **The menu caps its height to the room Radix reports and scrolls inside it** — not in the plan. | CR-DC-008 is exactly this bug on `Select`: with no height cap nothing overflows, so a long list silently looks like it ends. One class, applied before a fifty-item customer list can repay for the lesson. Affects only the new control. |
| D-19 | **`allOptionLabel` is extracted and the existing `SelectFilterControl` calls it too**, touching one pre-existing render line. | D-6 made structural instead of duplicated. Because it touches an existing line it was **proved, not argued**: the seven screens' DOM snapshot hash is unchanged (`ce7bd849…`). Had it moved, the refactor would have been reverted. |
| D-20 | **The stored-shape contract deliberately does not carry date ranges.** | `string \| string[]` cannot express two bounds, so a `dateRange` reads back cleared and reports `widened: true` rather than pretending. Documented in the source; CRM's availability screen has no date filter. |

### The contract this creates for consumers

**A filter value is stored as a bare `string` when it holds one value, and as a `string[]` only when
it holds two or more**, and `filterValueFromStored` reports `widened: true` whenever a stored shape
could not be represented. This binds CRM's saved availability views first (CR-CRM-011): the full
seven-point obligation is in `runs/change-03/evidence/developer-handover.md` §3, and **until all seven
are done CRM must not declare any availability filter as `multiSelect`.**

### Verification

`pnpm typecheck` clean · `pnpm test` **189 passed / 11 files** (baseline before any edit: 115 / 9;
+74 new specs, **0 existing specs edited**) · the seven toolbar screens' DOM snapshot hash **unchanged**
across the source edit · `src/` **+347 / −26** with every deletion itemised · dependency audit
reproduced in Node: 6 highs, all six already on the standing owner-approved ignore list, **0 new** ·
no migration and no database · 0 open defects.

---

## CR-DESIGN-SYSTEM-002 — the document header moves into the shared package

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **ACCEPTED** — plan approved at the plan gate, built on branch `change/cr-design-system-002`. **All decisions closed; D-12 answered by the owner 2026-08-14** (unrelated CI dependency advisory — overridden, not ignored) |
| Date | 2026-08-14 |
| Branch point | `origin/main` @ `365be65` |
| Approved layout | **n/a — not UI-bearing** (D-9) |
| Ship mode | **on-green** |
| Archive | `runs/change-02/` |

### What was asked

Move Bananaworld-DC's four-slot document header — Date, DC, Raised by, Document no. — out of DC and
into this package, so that the CRM's numbered documents can wear the **same** header rather than a
second hand-built one that drifts.

The driver: DC put this header on fourteen forms in EPIC-023 and its flag went on in production on
2026-08-10. There are two ways to make the CRM match and only one survives contact with time. This
estate already has the scar — DC's own `DocumentPdf` comment records ten surfaces each spelling
their own label as *"exactly the drift this milestone exists to stop"*.

The request carried a hard precondition: the component was app-coupled until **CR-DC-039** removed
its `useAuth()` session read, and a coupled component may not enter this package (TECH-CON-004 /
TECH-COMP-003). **Verified before any code was written: CR-DC-039 landed, no `useAuth` import or
call remains, DC's own guard at `transaction-form-standard.test.ts:885` asserts the same.**

### Clarify questions and answers

**No `[clarify]` questions were raised or answered on this change.** The single owner response on
record is the plan-gate approval below. The plan's own owner brief carried one *confirm point* rather
than a question — see D-2 — and the plan was approved with it in place.

### What was decided at the plan gate

**The plan was APPROVED, ship mode on-green, layout n/a.**

| # | Decision | Rationale |
|---|---|---|
| D-1 | **The header is ADDED to this package. DC is not touched.** | Additive-only is the lane rule: five repos pin this package by git sha. Consumers move their own pins in their own changes, against the **merged** sha (never a branch sha — KI-M001E19-002). The move is two halves in two repos, and between them the header exists in both trees. |
| D-2 | **The eight transitional pieces are NOT re-created.** | The request asked that `PRE_EPIC_HEADER_SLOTS` and `renderedBeforeThisEpic` be carried across as the flag-OFF rollback. **They no longer exist** — deleted by CR-DC-046 on 2026-08-12 under the owner's own ruling **DECISION-358**, which made numbering permanent and ON; `renderedBeforeThisEpic` has zero occurrences in DC's `src/`. Re-adding owner-deleted rollback code to a shared package is a regression, not fidelity. **Surfaced to the owner in the plan's brief as a confirm point, not decided silently**, and repeated in `user-verification-steps.md`. |
| D-3 | **No flag prop is added.** | The request named the feature flag as "the one honest coupling to solve" and expected a prop. There is no longer a question for a prop to answer: CR-DC-046 also removed `useDocumentNumbering` and `DocumentNumberingProvider` from the component. Adding one now would be the "configurability added in anticipation" the request forbids. **No app import was smuggled in to avoid the question** — guarded by `tsc --noEmit` and by a source scan. |
| D-4 | **Only the pure day-line describer crosses (`src/lib/document-date.ts`); DC's SQL fragments, column map, row readers and validator stay in DC.** | The describer is presentation — two calendar-day strings in, a mood and two sentences out; it picks a colour and a sentence and never blocks a save. The rest is business rules and database shape, excluded by TECH-COMP-003. The rejected alternative (the app computes the sentences and hands them in) is "purer" but puts the wording and the threshold back into each app — the second copy that drifts, i.e. the exact thing this change exists to prevent. |
| D-5 | **The 60-day threshold moves with it, unconfigurable.** | Uniformity across the apps is the point of the change. An override prop is an additive change later, if ever needed. |
| D-6 | **All 🔴/⚠ fences travel verbatim with their DC anchors.** | They are the record of why the discriminant stays, why `auto` is a value and not a disabled input, why `<dl>` was chosen. **Four were adapted** because their subject was the file's old location and they would otherwise have been false statements in the new home — including one instructing the reader not to perform the move that the file *is*. Each is listed individually in `changed-files.md` §3. |
| D-7 | **`DocumentDateSlotState` is added to the barrel** although DC's own barrel does not re-export it today. | DC's `use-document-date.ts:28` reaches it by deep path; after adoption that path is gone and its follow-up needs somewhere to point. Additive, and it costs nothing. |
| D-8 | **`epicRecommended: false`.** | Two new files and three barrel edits. No service, no integration, no tenancy or authorisation model. It does not decompose into five controlled units of work. |
| D-9 | **`uiBearing: false`.** | The change is *defined* by byte-identical rendering. No operator, in any of the five consumers, reads or picks anything different. There is nothing to mock up: the approved design is the shipped screen. |
| D-10 | **`governance/CROSS_SYSTEM_CHANGE_REGISTER.md` is not created.** | It does not exist and there is no `governance/` directory. Creating one is a governance decision, not part of this change. **Second consecutive change to raise it** (CR-DESIGN-SYSTEM-001 D-12). Flagged, not invented. |

### Decided during the build

| # | Decision | Rationale |
|---|---|---|
| D-11 | **`src/index.ts` is also edited (+7 / −0)**, beyond the plan's four-file table. | That file enumerates its `./lib` re-exports by name rather than starring them, so the describer would have existed in the package and been **unreachable from the package root**. The approved approach required it; the plan's §7 table was one file short of its own §7.1 intent. Logged as defect D-1 — unfixed it would have surfaced in DC's lane weeks later as this change's problem. |

### Decided by the owner at the decision gate — D-12

| # | Decision | Status |
|---|---|---|
| D-12 | **Two new `nanoid` advisories that fail CI's `dependency-audit` job are cleared by a `pnpm.overrides` bump — NOT by a seventh `ignoreGhsas` entry.** | **ACCEPTED — owner ruling, in writing, 2026-08-14.** Applied and pushed to this branch as `13d90bb`. |

**Not attributable to this change.** When the block was raised, `package.json` and `pnpm-lock.yaml`
were untouched on this branch, so the dependency tree was byte-identical to `main` and the same job
would have failed on any PR opened against this repo that day. The two files are now deliberately
changed **by the owner's fix**, and by nothing else — no source file moved in that round.

**What was found.** CI runs `pnpm audit --prod --audit-level=high`. Two **high** advisories were
unignored and therefore blocking:

- `GHSA-28wg-ghj8-5hjv` — nanoid `<3.3.16`, non-secure generators can loop indefinitely on negative size
- `GHSA-2v37-7h3g-55p8` — nanoid `<3.3.18`, custom generators can loop indefinitely when size is zero

**The path.** Both reached this package solely via `. > next@15.5.19 > postcss@8.4.31 > nanoid@3.3.12`
— the auto-installed `next` **peer** (`autoInstallPeers: true`), the identical route as the six GHSAs
the owner approved ignoring on 2026-07-22 (sharp) and 2026-07-26 (next/postcss). Those approvals set
the revisit trigger *"when the estate advisory batch bumps next"*; this was that trigger firing. The
library ships TypeScript source only (`files: ["src"]`) and never calls nanoid.

**The ruling, and why the recommendation was overturned.** This session's predecessor recommended
extending `ignoreGhsas` now and doing the override later, estate-wide. **The owner chose the override
instead, and the reasoning is the better one:** the standing next-peer ignore records its own revisit
trigger as *"when the estate advisory batch bumps next"*, so booking a **seventh** standing exception
at the exact moment the sixth said to stop is the wrong direction. Bananaworld-DC met the identical
advisory first and resolved it exactly this way (`a20cf381`, PR #160, 2026-08-08), so this repo now
matches the estate rather than diverging from it.

```jsonc
"pnpm": { "overrides": { "nanoid@<3.3.17": "^3.3.17" } }
```

`ignoreGhsas` **was not extended** — it still holds the same six entries, and no Hard Rule 2 citation
was added or needed. That absence is the substance of the ruling: an ignore trades a risk away and so
is the owner's to sign; an override removes the risk and so trades nothing. Resolved version in
`pnpm-lock.yaml` is **`nanoid@3.3.18`**, above both advisory ceilings.

**⚠ A claim in the previous round is corrected rather than deleted.** That round recorded the override
as *"mechanically impossible in this session"*. **That was wrong, and the distinction matters.** It was
a *session permission* limit — `pnpm` could not be run, so the lockfile could not be regenerated — not
a property of the fix. The owner applied it from the desktop into this same worktree, so the branch and
the remote never diverged. The honest statement is "this session could not perform it", not "it cannot
be done". Corrected in `known-issues.md` B-4/E-1, `changed-files.md` §4, the owner card, and
`SESSION_HANDOVER.md` note 8.

**Verified after the fix.** `pnpm install --frozen-lockfile` passes (lock and manifest agree) ·
`pnpm audit --prod --audit-level=high` exits 1 before / 0 after · `pnpm typecheck` clean ·
`pnpm test` 115 passed / 9 files. **All five PR #10 checks are green** on `13d90bb` — Typecheck,
Test, **Dependency Audit**, SAST (Semgrep CE) and Secret Scanner (Gitleaks).

### The contract this creates for consumers

**A forward API contract, frozen:** the eight component exports and the four describer exports listed
in `evidence/developer-handover.md` §2 are the names DC's adoption change compiles against. They were
carried over from DC unchanged **deliberately**, so DC's follow-up is a change of import path only,
never of call sites. Renaming any of them here would be a second migration DC absorbs invisibly.

**And a shared-wording contract:** the day-line sentences and the 60-day threshold now bind the CRM
too (seam S-3). That is the intended uniformity, recorded here so it is a decision rather than a side
effect nobody noticed.

### Verification

`pnpm typecheck` clean · `pnpm test` **115 passed / 9 files** (baseline 79 / 7) · **0 open defects** ·
`git diff --numstat -- src/` → **34 insertions, 0 deletions** · byte identity vs DC's `main`:
**282 / 282 code lines, 2 differing, both import specifiers**.

---

## CR-DESIGN-SYSTEM-001 — a colour swatch and an accessible name on a ChoiceGroup chip

| Field | Value |
|---|---|
| Type | CHANGE / DECISION |
| Status | **ACCEPTED** — plan approved at the plan gate, built on branch `change/cr-design-system-001` |
| Date | 2026-08-04 |
| Branch point | `origin/main` @ `b1373c7` (the sha Bananaworld-DC pins) |
| Ship mode | **on-green** |
| Archive | `runs/change-01/` |

### What was asked

Let a `ChoiceGroup` chip carry a colour swatch and its own accessible name, **additively**.

The driver: Bananaworld-DC change **CR-DC-022** set out to replace the tablet receiving screen's
colour-stage dropdown with tappable chips, so a receiver in gloves picks a banana colour stage in
one tap instead of tap-scroll-tap. It could not be built. At the pinned sha a `ChoiceOption` was
exactly `{ id, name, disabled? }` and the chip rendered `{option.name}` as its only child — no
swatch, no adornment slot, and no way to give a chip an accessible name distinct from its visible
text. The owner's layout needs a colour block beside a short code (CS1, CS2 …) with the full stage
name ("Green with trace of yellow") still reachable to a screen reader and as a tooltip. Neither the
chosen layout nor its alternative was expressible against the existing props, so CR-DC-022 shipped
its other two items and this became its own change in the design-system repository.

### What was decided at the plan gate

**The plan was APPROVED, with layout B, ship mode on-green.**

| # | Decision | Rationale |
|---|---|---|
| D-1 | **Two optional fields on `ChoiceOption`: `swatch` and `description`.** Nothing removed, no default changed, no export surface moved. | Five repos pin this package by git sha and each bumps when it chooses. A change that forces them all to move at once is not a change, it is a coordinated multi-app migration — i.e. an epic. Purely additive is what keeps it a change. |
| D-2 | **Field names frozen as `swatch` and `description`.** | So DC's prepared follow-up (`ColourStageChips.proposed.tsx.txt`, which maps `swatch: { hex: stage.colour_hex, accentHex: stage.accent_hex }` and `description: formatColourStageLabel(stage)`) compiles against the merged package without edit. |
| D-3 | **`accentHex` typed `string \| null \| undefined`**, not `string \| undefined`. | Matches `ColourSwatchProps` exactly and matches DC's `ColourStageOption.accent_hex?: string \| null`. Narrowing it would force every caller to strip nulls — how an "additive" change quietly becomes a migration. |
| D-4 | **Layout B — the full-height colour stripe** flush to the chip's left edge, with the short code beside it. | **The owner's choice**, made at the plan gate from three rendered mockups (A: small square — the treatment already reviewed at CR-DC-022; B: full-height edge stripe; C: larger round dot). B reads as a colour-coded row from further away — the strongest option across a cold room — at the cost of a slightly bolder look. The trade recorded in the mockup: a chip with a colour is slightly wider than one without, and the pale selected fill has less room to show. |
| D-5 | **Reuse the existing `ColourSwatch`; do not write a new one.** Chip-relative sizing lives in `ChoiceGroup`. | `ColourSwatch` already handles the solid and blended two-colour cases and is already `aria-hidden`. But only `ChoiceGroup` knows the 32px browser / 48px tablet chip the stripe must fit — putting the sizing in `ColourSwatch` would silently resize every other `ColourSwatch` caller in every consumer. |
| D-6 | **Keep Radix `RadioGroup` underneath.** | One tab stop, arrow keys between options, announced as a radio group. A hand-rolled group of buttons that looks identical and loses that is a regression, not a simplification — keyboard, focus and screen-reader behaviour are the reason the primitive exists. |
| D-7 | **`description` must be a SUPERSET of the visible text** — recorded as a written contract in the component's doc comment. | `aria-label` *replaces* the accessible name, it does not extend it. A chip reading "CS3" with `description: "Green with trace of yellow"` would be announced as only the long name, so the code the operator can see would never be spoken. Correct for DC (whose `formatColourStageLabel` includes the code), but without it written down the next caller silently loses the visible label from the announcement. |
| D-8 | **Keep `title` even though it gives no tooltip on a touchscreen**; reject wrapping chips in Radix `Tooltip`. | `title` only fires on hover, and the tablet is the whole reason this change exists — so on tablet the long name rides on the accessible name alone. Kept anyway: it is the agreed contract, costs nothing, and serves the browser surface. The `Tooltip` alternative would add a wrapper element and a `TooltipProvider` requirement to **every existing caller's** DOM, breaking the byte-identical rule outright. Rejected on that ground, not on taste. Disclosed to the owner in the plan's brief as an honest limit. |
| D-9 | **No consumer pin bumped by this change.** | Each consumer moves its own pin, in its own change, against the **merged** sha on `main` — never a branch sha. KI-M001E19-002 is that exact mistake on record. |
| D-10 | **The colour-stage chip component is NOT built here.** | It belongs in Bananaworld-DC and is the follow-up change. This change delivers the capability, not the screen. |
| D-11 | **`epicRecommended: false` — this is a change, not an epic.** | Two files, one optional-field pair, no service, no integration, no tenancy or authorisation model, no new section of the system. It does not decompose into five controlled units of work. |
| D-12 | **`governance/CROSS_SYSTEM_CHANGE_REGISTER.md` is NOT created here.** | It does not exist in this repo and there is no `governance/` directory. Creating it is a governance decision, not part of this change — flagged rather than invented. Seams are recorded in the plan, in `centrality-scorecard.md` and in `developer-handover.md`. |

### Clarify questions and answers

The owner responses recorded for this change were:

- **`[plan]` — plan APPROVED (layout B) — ship on-green.**

That single response settled the one open question the plan raised for the owner (open question 1,
the swatch treatment: small square / edge stripe / round dot). The plan's stated default had the
owner not picked was **A** (the reference proposal's square, already reviewed at CR-DC-022); the
owner picked **B** instead, so B is what was built. See D-4.

Open question 2 in the plan (whether to add a cross-system change register to this repo) was noted
as non-blocking and was not answered; it is carried forward as D-12 and `known-issues.md` C-4.

**No further clarification was requested and none was needed** — no new decision arose during the
build that the approved plan had not already answered, so no `NEEDS_OWNER: decision` gate was hit.

### Findings against the reference proposal

The change request supplied a complete drop-in replacement written during CR-DC-022 in another
repository, by a session that could not run this package's tests, and explicitly asked that it be
verified rather than pasted unread. It was verified. Three findings, all recorded in the plan §2.3
and honoured in the build:

1. **A comment contradicted its own code** — it claimed "28px (ColourSwatch's own default) fills a
   32px browser chip" while the code set 16px. 28px cannot fit a 32px chip that also has a 1px
   border, 12px of horizontal padding and text beside it. The comment was not carried over.
2. **The `aria-label` replacement behaviour was undocumented** → became D-7.
3. **The touch-tooltip limit was unstated** → became D-8.

Otherwise the proposal was sound and was kept: same field names, same placement, same Radix
foundation. The visual treatment differs only because the owner chose layout B after it was written.

### Outcome

Built as approved. `pnpm typecheck` clean; `pnpm test` **79 passed / 7 files** (baseline 61/6 before
any edit, so +18 new tests). 57 insertions and **0 deletions** in the source file. 0 open defects.
Full evidence in `runs/change-01/`.

---

## CR-DESIGN-SYSTEM-019 — a busy button can no longer be tapped (kit 0.3.1)

### What was asked
Owner ruling 2026-10-13, after a live double purchase at Manga Verde (Macia, 14:15:23 and 14:15:24, same
purchase posted twice to Xero). `Button` used `disabled={disabled ?? inflight}`, so a caller's
`disabled={false}` kept a busy button clickable. Fix: `Boolean(disabled) || inflight`; add a unit test; report
whether any consumer relies on a busy button staying clickable; list the consumer pin bumps owed.

### What was decided at the plan gate
Plan approved, layout **A** (the busy button greys out like every other `inflight`-only button), ship mode
**on-green**. Mockups B (keep full colour) and C (automatic spinner) were rejected: they would change every busy
button in every app. No clarify questions were asked or answered.

### Outcome
Built as approved. One expression, the `inflight` comment, version 0.3.1, a behaviour-fix changelog entry and 14
new tests. `pnpm test` 531/26 (baseline 517/25), typecheck clean. DC reading: 12 sites change, none is a cancel.
No consumer pin bumped; S1–S6 owed (`runs/change-17/output/known-issues.md`). No real-browser run was possible
in the session; recorded in `deployed-verification.md`. Archive `runs/change-17/`.

---

## CR-DESIGN-SYSTEM-020 — ExportButton gets a real download link (kit 0.5.0)

### What was asked
Companion of CR-MANGAVERDE-069 (MV report exports to Excel and PDF), blocked at build until this merges: `ExportButton` only showed a toast. Add optional `href` and `fileName`: a plain browser download; a disabled button when `href` is set and `disabled`; no `href` renders exactly as today (pins DC); no network call in the package; touch target ≥ 44 px; axe clean; README entry.

### What was decided at the plan gate
Plan approved, layout **A** (same look as today's export button, finger-sized on touch; a greyed button when not ready), ship mode **on-green**. Mockups B (per-format icon) and C (file-type tag) rejected: they would make MV's buttons differ from DC's. No clarify questions were asked or answered.

### Outcome
Built as approved. `pnpm test` 554/28 (baseline 531/26), typecheck clean, audit exit 0, real Edge run 16/16. No consumer pin bumped; CR-MANGAVERDE-069 moves MV's pin to the merged sha. Mutation battery not run. Archive `runs/change-18/`.

---

## CR-DESIGN-SYSTEM-021 — a tablet number pad (Keypad) and a big icon-and-label button (ActionTile) (kit 0.6.0)

### What was asked
Companion of CR-DC-256 (DC market crate station, part 2 of 3), blocked at build until this merges: add `Keypad` (3-column whole-number pad, 64 px keys on touch, controlled, `maxDigits` default 4, optional label/target, keyboard digits/Backspace/Delete), `ActionTile` (icon + label, hint, count badge, default/primary, button or link) and `FigureTile` only if no existing part covers it. Additive, minor bump to 0.6.0, no consumer pin changes.

### What was decided at the plan gate
Plan approved 2026-10-22, layout **A** (number box above the keys, "expected" figure small beside the count), ship mode **on-green**. `FigureTile` NOT added: `ListCard` with the app's own text covers it. `Delete` = clear (Backspace = last digit). Primary tile is the dark tile, not accent yellow. Optional `words` prop translates the three built-in words. No clarify questions were asked or answered.

### Decision taken at build (within the approved approach)
A real-browser axe run failed the first draft (label-in-name, disabled-label contrast). The tile's accessible name is now its visible text (label, count, hint) rather than `aria-labelledby` plus `aria-describedby`; a disabled pad's box is muted, not faded.

### Outcome
Built as approved. No consumer pin bumped; CR-DC-256 pins the merged sha. Archive `runs/change-19/`.

---

## CR-DESIGN-SYSTEM-023 — a linked-records line (LinkedRecords) and one optional `linked` slot on DocumentHeader (kit 0.7.0)

### What was asked
Companion of CR-DC-223 (DC linked documents box), blocked at build until this merges: add `LinkedRecords` / `LinkedRecordsItem` (presentation only, layout A) and one optional `linked` prop on `DocumentHeader`. Additive, minor bump to 0.7.0, no consumer pin changes. Owner ruling 2026-10-27: raise and start.

### What was decided at the plan gate
Plan approved, layout **A** (the short touch panel), ship mode **on-green**. Options B (full-height panel) and C (no hairline) not built. No clarify questions were asked or answered.

### Decisions taken at build (within the approved plan)
- D-1: the line sits beside the header's `<dl>` inside the same frame, not inside it. Measured this session: axe reports `definition-list` for the brief's literal `<div role="group">` inside the `<dl>`.
- D-2: the info button is decided in JavaScript by `matchMedia("(hover: none)")`. D-3: built-in words are optional and default to English. D-4: the app mounts `TooltipProvider`.
- The controlled Sheet returns focus to the info button itself (no `Dialog.Trigger` exists to do it).

### Outcome
Built as approved. `pnpm test` 671/32 (baseline 615/30), typecheck clean, mutants 10/10, real Edge run 33/33. No consumer pin bumped; CR-DC-223 pins the merged sha. Archive `runs/change-21/`.

---

## CR-DESIGN-SYSTEM-022 — batched review follow-up: six findings from CR-013, CR-015, CR-018, CR-021 (kit 0.7.1)

### What was asked
Six medium findings an independent reviewer raised on already-merged work, batched into one change. Each was to be confirmed against the code as it is now, then fixed, deferred, or dropped.

### What was decided at the plan gate
Plan approved 2026-10-27, layout **A** for the waiting ring (just after the link's words; B over the start and C no ring in row links not picked), ship mode **on-green**. No clarify questions were asked or answered. All six findings CONFIRMED against current code; none no-longer-holds. Owner ratified by approving the plan (defaults: keep, keep):
- **F3 (CR-015 F2) and F5 (CR-021 F1) — the two unplanned security floors STAY.** `next` floor `<15.5.28` (raised in CR-DESIGN-SYSTEM-021, 2026-10-22) clears GHSA-2464-fhr4-w9xw (critical) and GHSA-p3m5-59mp-jv5r (high), both patched in 15.5.28. `sharp` floor `<0.35.5` (raised in CR-DESIGN-SYSTEM-015, 2026-10-09) clears GHSA-wq5f-xc86-pv6w (high, patched 0.35.5). Reverting either reopens a known hole. Neither raise was in its change's plan; the paper defect is fixed here: the notes in `package.json` now say so, and a test fails if a floor has no note. The record errors are named, not rewritten: CR-015 `test-results.md` ("no dependency changed") and CR-021's "Built as approved" above.
- **F6 (CR-021 F2) — `ActionTile`'s accessible name keeps the hint.** The CR-021 build reversed an approved plan clause (hint as description) without an owner gate and filed it "within the approved approach". It was forced: axe `label-content-name-mismatch` (WCAG 2.5.3) rejects a name that omits visible text. Ratified here. No code change; no app passes a `hint` yet.

### Decisions taken at build (within the approved plan)
- F1: `FILTER_MENU` constant, same bytes. F2: gitleaks allowlist by VALUE (the tokens.css SHA-256) in `.gitleaks.toml`; `.gitleaksignore` deleted (its commit `59ce1abc` is not on `main`; the squash commit is `820c980`). F4: the mark leaves the flow for any link whose computed `display` is not `inline`; placement A.
- The sharp advisory ID was confirmed from the advisory itself (`gh api`), not assumed.

### Outcome
Built as approved. `pnpm test` 680/34 (baseline 671/32), typecheck clean, audit exit 0, real Edge run ALL PASS (the same run FAILS 12 checks on the old `Link`). Gitleaks was NOT run locally (not installed); the nightly scan or a dispatch of `secret-scan.yml` is the check. No consumer pin bumped. Archive `runs/change-20/`.

---

## CR-DESIGN-SYSTEM-024 — `TablePagination` gets an optional `labels` prop so consumers can translate it (kit 0.8.0)

### What was asked
Owner, 2026-10-29: companion that CR-MANGAVERDE-095 is blocked on. The paging bar hard-codes English ("Showing … of …", "Rows per page", "Previous", "Next", and the two nav names). Add an optional `labels` prop (every key optional, English defaults exported as `DEFAULT_TABLE_PAGINATION_LABELS`), byte-identical render without it, keep the header-comment rules, export `TablePaginationLabels`, a Portuguese test, minor version bump and changelog.

### What was decided at the plan gate
Plan approved, layout **A** (Portuguese looks exactly like English, numbers slightly darker than the words), ship mode **on-green**. No clarify questions were asked or answered.

### Decisions taken at build (within the approved plan)
- D-1: `range` is a function, not a template. D-2: it also receives the kit's own `position` text so a translation keeps D-8. D-3: defaults are one frozen exported object; fallback per key with `??`. D-4: the arrow labels stay one text node each (React server markup unchanged). D-5: one `labels` object serves both bars.
- Key names follow the owner's request (`range`, `listPaging`, `listPagingEnd`), not CR-MANGAVERDE-095's plan text; recorded in that build's hand-off.

### Outcome
Built as approved. `pnpm test` 692/36 (baseline 682/35), typecheck clean, audit only owner-ignored advisories, real Edge run 22/22. The plan's mutation battery was not run. No consumer pin bumped; CR-MANGAVERDE-095 pins the merged sha. Archive `runs/change-22/`.

---

## CR-DESIGN-SYSTEM-025 — a shared horizontal `BarChart` in the kit (kit 0.9.0)

### What was asked
Owner ruling 2026-10-29 (finding E4-F21, packhouse end-of-shift screen EPIC-004-M-03): the kit has no chart, and shared controls live in the kit. Add one small accessible bar chart: horizontal bars, value and percentage at the end, optional total, a dash when empty, theme-aware, readable at 390 px / tablet / desktop, a real table behind the picture, no new charting dependency. List page-local charts in the plan; change none.

### What was decided at the plan gate
Plan approved, layout **A** (name, bar and figures on one line), ship mode **on-green**. No clarify questions were asked or answered. Owner approval of the plan also confirms D-3: the screen hands the chart the exact figures it prints.

### Decisions taken at build (within the approved plan)
- D-1 plain HTML/CSS, no SVG, no dependency. D-2 one `role="table"` structure that is both picture and table; bar and separator `aria-hidden`. D-3 caller passes `valueText`/`percentText`; kit defaults only for quick English use. D-4 base = `total.value` else the sum; fill clamped; zero draws no fill; 2px minimum above zero. D-5 base 0 → dashes even over caller text (the one override). D-6 theme `bg-accent` plus one `warning` tone, tokens only. D-7 tablet via the `data-surface` selector, no viewport queries. D-9 `words` with per-key `??` fallback. D-10 name `BarChart`.
- Build detail: look A uses a CSS subgrid so amounts and shares align across rows while each row keeps direct `rowheader`/`cell` children.

### Outcome
Built as approved. `pnpm test` 709 pass of 710 (the one red is a cold-import timeout in `table-controls.test.tsx`, passing with a longer timeout), typecheck clean, no dependency change, real Edge run 63/63 at three widths and three colour sets. The plan's DC + CRM re-check and mutation battery were not run. No consumer pin bumped; the packhouse pins the merged sha. Archive `runs/change-23/`.

---

## CR-DESIGN-SYSTEM-026 — a shared headline figure tile `StatTile` in the kit (kit 0.10.0)

### What was asked
Owner ruling 2026-10-30 (companion of CR-DESIGN-SYSTEM-025; finding E4-F21, packhouse end-of-shift screen EPIC-004-M-03): the kit has `ActionTile` (a tap target) but no read-only figure tile. Add one `StatTile`: short label with optional icon, one large value, optional sub-line, optional accent top rule, optional link, a dash when nothing is recorded, a row of 2–4 that wraps at 390 px / tablet / desktop, light and dark ready, accessible, no logic, no new dependency. List page-local figure tiles in the plan; change none.

### What was decided at the plan gate
Plan approved, layout **A** (name on top, as on the end-of-shift drawing), ship mode **on-green**. No clarify questions were asked or answered. Approval also confirms that the app, not the kit, decides "nothing recorded" (passes `null`) versus a real zero.

### Decisions taken at build (within the approved plan)
- D-1 plain HTML + token classes, no dependency, no client directive or hook; icon is an element. D-2 label, value and unit are one `<p>`; decoration `aria-hidden`; read-only tile is a plain `div`. D-3 value printed as given; `null`/`""` dash with a spoken reason, unit hidden. D-4 `href` only (kit `Link`, chevron); no button variant. D-5 `StatTileRow`: 2-up, `lg` one column per tile up to four. D-6 optional 3 px accent rule as its own span so the focus ring cannot hide it. D-9 `words.empty` with `??` fallback. D-10 names `StatTile`, `StatTileRow`.
- Build detail: `index.ts` is at the 300-line sensor limit, so its comment was folded and one export line added.

### Outcome
Built as approved. `pnpm vitest run` 729 pass of 729, typecheck clean, no dependency change, real Edge run 93/93 at three widths and three colour sets. The plan's DC + CRM re-check and mutation battery were not run. No consumer pin bumped; the packhouse pins the merged sha. Archive `runs/change-24/`.

---

## CR-DESIGN-SYSTEM-028 — a shared truck loading picture `TruckDiagram` in the kit (kit 0.11.0)

### What was asked
Owner ruling 2026-11-07 (same pattern as CR-DESIGN-SYSTEM-025 and -026, DLC-DEC-221; packhouse EPIC-006-M-01 loading and M-02 delivery note, UX-THM-004): add `TruckDiagram` — two pallets wide, rows from the cab to the doors, `positions` that may exceed 30 (extra spaces in a warning style), slots with label, state empty/filled/taken/selected and note, `onSlotTap`, caller-supplied front and back labels; taken shows no pallet number; kit tokens only; 48 px targets; 360/390/768/1440 px; prints cleanly.

### What was decided at the plan gate
Plan REVISE (owner, 2026-11-07, packhouse mockup gate): reefers load from the back, so the last drop sits at the cab and the first by the doors; the picture draws drop blocks (optional `drop` per slot, labelled divider between blocks, Cab at the top, Doors at the bottom); the app decides each slot state and drop, the kit only draws. Revision 2 then APPROVED, layout **A** (truck outline), ship mode **on-green**. No clarify questions were asked or answered. Approval also confirms: one drop draws no lines; a row shared by two drops tags the odd space; space 1 on the left; the delivery note draws from the same `truckDiagramRows`.

### Decisions taken at build (within the approved plan)
- D-1 plain HTML, native buttons, token classes, no dependency, no client directive or hook. D-2 layout is the pure `truckDiagramRows`. D-5 `standardPositions` has no default (the 30 is the packhouse's). D-6 `taken` never carries a label and is never a button. D-13 drop blocks as above.
- Owner diagnosis (build): slots past `positions` now fill their row (a slot at 35 draws 35 and 36); an odd `positions` is honoured. Two tests used wrong expectations (accessible name has no comma; floor test used too few positions) and were corrected.
- Build detail: `index.ts` is at the 300-line sensor limit, so three comments were folded.

### Outcome
Built as approved. Full suite 773 pass of 773, typecheck clean, no dependency change, real Edge run ALL PASS at 360/390/768/1440 px, two colour sets and print. The plan's DC + CRM re-check and mutation battery were not run. No consumer pin bumped; the packhouse pins the merged sha. Archive `runs/change-26/`.

---

## CR-DESIGN-SYSTEM-029 — `TruckDiagram` compact size for phones (kit 0.12.0)

### What was asked
Owner ruling 2026-11-08 (packhouse EPIC-006-M-01 fidelity review; follow-up to CR-DESIGN-SYSTEM-028): the built loading screen on a 390 px phone is about 2.5 times the mockup's length because each space is drawn about 48 px (56 px on the packhouse tablet surface). Add an optional `density`; compact draws slim rows with the pallet number and space on one or two short lines, keeps drop dividers, Cab/Doors, "taken" without a number and the past-30 warning; propose a tap size and how it squares with the 48 px floor; names and prints unchanged.

### What was decided at the plan gate
Plan APPROVED, layout **A** (one line: space number then pallet number), ship mode **on-green**. No clarify questions were asked or answered. The plan's recommended tap size of 40 px stands (the owner approved the plan without choosing 44 or 36): an owner-approved, explicit exception to the 48 px picture floor for `density="compact"` below 640 px only, not a change to the floor. Compact applies below 640 px only and beats the tablet surface there; tablets, desk and print are unchanged.

### Decisions taken at build (within the approved plan)
- D-1 optional inline `density?: "default" | "compact"`, no new export; the default class strings are untouched. D-2 same DOM and accessible names; CSS-only one-line layout. D-3 the tablet `min-h-14` moves behind `sm:` in the compact string so 40 px wins on the packhouse phone. D-5 `truckDiagramRows` and the PDF untouched.
- Build detail: compact strings extend the default constants with `max-sm:` overrides rather than being separate complete strings; same result, simpler diff.

### Outcome
Built as approved. Full suite 782 pass of 782 (9 new), typecheck clean, no dependency change, real Edge run ALL PASS at 360 and 390 px under both surfaces and two colour sets, and pixel-identical to default at 768, 1440 and A4 print. The plan's DC + CRM re-check, frozen fixtures and mutation battery were not run (neither app imports `TruckDiagram`). No consumer pin bumped; the packhouse pins the merged sha. Archive `runs/change-27/`.

## CR-DESIGN-SYSTEM-030 — `PrintPreviewPanel`, a print panel for a slide-out (kit 0.13.0)

### What was asked
Owner ruling 2026-11-08, for packhouse EPIC-006-M-02 (delivery note on the floor tablet and office computer) and M-03 (Farm Crate Note): the existing `PrintPreview` is a Modal, has two fixed DC formats, fixed English words, no Download, and its `pdfUrl` path opens a new tab; the packhouse may not use pop-ups or new tabs. Add one additive export, body only, hosted by each app's own Sheet or SlideOver: `load()` returns the preview, `print()` / `download()` return `Blob | null` (null = refused, nothing opens), `fileName`, and five caller-supplied words. Print loads the final blob in an iframe and calls `contentWindow.print()`; with no PDF viewer the preview says so and Print acts as Download. No window or tab, 360 to 1440 px, kit tokens only; `PrintPreview` and DC call sites untouched.

### What was decided at the plan gate
Plan APPROVED, layout **A** (the note first, the two buttons underneath), ship mode **on-green**. No clarify questions were asked or answered. Plan decisions D-1 to D-11 stand: one new file and nothing shared with `PrintPreview`; exactly the proposed props; one `load()` per mount; no viewer means strictly `pdfViewerEnabled === false`; no-viewer Print still calls `print()`; a synchronous in-flight guard; frame keyed on its URL so Back is one step; no Radix control replaced.

### Decisions taken at build (within the approved plan)
- Split into small hooks and helpers (`usePreview`, `useSaver`, `printFrame`, `ActionButton`) to keep every function under 50 lines (sensor RC-04). The barrel needed six comment lines folded to stay under 300 (the three-name export wraps to five lines).
- The "stories" are the README section and the browser fixture page; the kit has no Storybook (plan D-11).

### Outcome
Built as approved. Full suite 803 of 803 (21 new), typecheck clean, no dependency change, real Edge run ALL PASS (60 checks) in a real Sheet and SlideOver at 360, 390, 768 and 1440 px. `PrintPreview.tsx` byte-identical. The plan's DC + CRM re-check (5.5, review finding F1) was NOT RUN - WAIVED BY OWNER IN WRITING (owner, desktop chat, 2026-11-08: "Waive it."), for CR-DESIGN-SYSTEM-030 only; grounds checked at head 040d085: src changes are `PrintPreviewPanel.tsx` and `index.ts` only, and DC, CRM, Org Admin and packhouse main contain no reference to `PrintPreviewPanel` and no star re-export of the kit. Recorded as not run, never as passed. The 5.6 mutation battery was run after review: 11 of 11 mutants killed by named specs. Review fixes F3/F4/F5/F7/F8 applied (suite now 806). Paper from a real printer is unproven here and left to packhouse Gate D. No consumer pin bumped. Archive `runs/change-28/`.

## CR-DESIGN-SYSTEM-034 — `AppShell` top items: a menu slot above the first heading (kit 0.15.0)

### What was asked
For CR-BANANAWORLD-PH-016 (the packhouse landing dashboard, seam S1 of that change's plan): the owner-approved mockup (2026-11-23) draws a Dashboard link above the six headings. Add an optional `topItems` to `AppShell`, drawn above the first heading in the open menu, as an icon with its label as tooltip and accessible name in the 64 px rail (no flyout), and first in the slide-out under 1024 px; current-marked with `isMenuItemCurrent` (`exact` honoured) in the kit's existing item "on" style; keyboard reachable in all three modes; absent means exactly today's output. No app changes in this run.

### What was decided at the plan gate
Plan APPROVED, layout **A** (Dashboard directly above the headings, no divider), ship mode **on-green**. No clarify questions were asked or answered. Plan decisions D-1 to D-8 stand: a new type-only `AppMenuTopItem` (a foot item plus `exact`) rather than adding `exact` to `AppMenuFootItem`; one pure `visibleTopItems` helper; `TopLinks` in the open menu and slide-out; `RailTopLink` as a `NavigationMenu.Link` inside the List (no Trigger, no Content, so no flyout); top items take no part in `currentGroupId`; absent, `[]` or all hidden renders nothing (no empty `<ul>`).

### Decisions taken at build (within the approved plan)
- The slide-out filters its own top items with `visibleTopItems` (one extra call) so `AppShell()` stays at the 50-line sensor limit; the 5-line open/rail memory moved into a private `useMenuMode` hook (behaviour and effect order unchanged, proven by the frozen-HTML specs).
- `index.ts` stays 299 lines (one name added to an existing line; never run prettier on it).
- Frozen baseline: HTML captured at `f5ec58c` before any component edit (`tests/components/fixtures/app-shell-034-frozen.ts`); React 19 ids (`_r_5_`) are numbered in order of appearance on both sides. The server-render state uses no links because the shared `next/link` stand-in has no server snapshot.

### Outcome
Built as approved. Full suite 870 pass of 870 (baseline 850, +20), typecheck clean, no dependency change, `pnpm audit --prod --audit-level=high` unchanged from main. Callers that pass no `topItems` (absent, `[]`, only hidden) render the f5ec58c HTML byte for byte in the open menu, rail, slide-out and server render (12 frozen specs). Mutation battery 13 of 13 killed. Real Edge run ALL PASS (42 checks) in packhouse teal and the DC's yellow, with 9 frames. The plan's DC + CRM render check (5.5) was NOT RUN; recorded in `known-issues.md` K-1, not claimed. No consumer pin bumped; CR-BANANAWORLD-PH-016 pins the merged sha. Archive `runs/change-32/`.

### CR-DESIGN-SYSTEM-035 — D-6 (ACCEPTED by owner 2026-11-24, option 2) AttentionItem accessible name
Owner decision 2026-11-24: option 2, the whole row; build kept as is. Reviewer F1: the plan (D-5) says name = title via aria-labelledby; the build names the link by its whole visible text because real-browser axe `label-content-name-mismatch` (WCAG 2.5.3) fails a title-only name (re-confirmed this round: 8 proof failures when aria-labelledby/describedby were restored; unit-level axe passed). Owner to choose: (1) title-only per plan, (2) visible words (current, CR-032 precedent), (3) title-only with the rule accepted. Recommendation: 2. Card: runs/current/decisions-pending/CR-DESIGN-SYSTEM-035.md.

## CR-DESIGN-SYSTEM-031 — monthly clean-up: the header and paging bar prove against recorded output (no kit change)

### What was asked
Monthly clean-up review CLEANUP-DESIGN-SYSTEM-2026-11: pay down one piece of design debt, chosen from the design sensor's scan. The scan flagged eight duplicated helpers, each with a second copy in a frozen test fixture of `DocumentHeader` (bb6c22e) or `TablePagination` (6a25c8d).

### What was decided at the plan gate
Plan APPROVED: candidate 1 (replace the two frozen source copies with frozen recorded output, the CR-034/035 method). Layout **n/a (not UI-bearing)**, ship mode **on-green**. Candidate 2 (split `DocumentHeader()`) and candidate 3 (the `index.ts` barrel) were not chosen. No clarify questions were asked or answered.

### Decisions taken at build (within the approved plan)
- D-1 Shared shapes modules hold each matrix; capture and check import the same module.
- D-2 Recordings are pure `.ts` data with the capture note the locked test requires.
- D-3 Each recording was proved equal to its frozen copy, in both directions, before the copies were deleted.
- D-4 Baseline lowered by `--update` only: nine counts down, none up.
- D-5 Recording header wording corrected after the copies were deleted (close-out; defect log DEF-1).

### Outcome
Built as approved. Full suite 1231 of 1231, typecheck clean, design ratchet PASS. Mutation proofs on real code: a class change in `DocumentHeader`, in `TablePagination` and in `Button` each turned the proofs red. No `src/`, export or `package.json` change; no consumer pin moved. Not built: the `DocumentHeader()` split (TD-1) and the barrel (TD-2). Archive `runs/change-29/`.

## DECISION (ACCEPTED by owner, option 1) — CR-DESIGN-SYSTEM-031 — the push guard's open warning on `DocumentHeader()` (RC-04)

### What was asked
The habit guard refused the push of `change/cr-design-system-031`. It flags `src/components/DocumentHeader.tsx:287` (`DocumentHeader()`) as a function doing more than one job (RC-04). The function is pre-existing and unchanged by this change: `git diff --stat origin/main -- src` is empty. This session edited the file only transiently, for the mutation proof, and reverted it with `git checkout`. The approved plan (candidate 1) does not cover splitting shipped code, and the plan names the split as candidate 2.

### Options put to the owner (decision card: `runs/current/decisions-pending/CR-DESIGN-SYSTEM-031.md`)
1. Accept the warning for this month as a recorded, known item, and push. The split becomes a later change. **Recommended.**
2. Split `DocumentHeader()` now, in this change. More scope and risk than the approved plan; protected by the new byte-identity proof.
3. Hold the branch until the owner chooses.

### Status
**Owner ruling: option 1 — "Accept the warning for now."** The warning is accepted as a known item for CR-DESIGN-SYSTEM-031 and the change is pushed as built. The split of `DocumentHeader()` is not in this change; it is carried as TD-1 (`runs/change-29/technical-debt.md`) for a later change the owner picks. No `QUALITY-JUSTIFY` was written for this function: it is not right as it is, and the warning stands as an accepted, recorded debt.

## CHANGE — CR-DESIGN-SYSTEM-027 — batched review follow-up: eight medium findings from CR-022, CR-024, CR-025, CR-026

### What was asked
Eight medium-severity findings, raised by independent reviewers against code already merged, batched into one change. Each finding was confirmed against today's code, then fixed, deferred with a reason, or dropped.

### What was decided at the plan gate
- Plan approved: **layout A**. Ship mode **on-green**. Owner response: "plan APPROVED (layout A) — ship on-green".
- Pick for a too-wide figure: **A** (the plan's recommendation, and the approved design D-7 / R2). The whole figure always shows and may run past its tile. The plan's owner brief asked the question; approving the plan approves its recommendation. This is the reading the build took.
- Clarify questions and answers: none asked or answered.

### Decisions taken at build (within the approved plan)
- D-1 CR-022 F2 (gitleaks): **NO LONGER HOLDS**. Nightly run 49061745471 (full history, 56 commits, no leaks); `820c980` is an ancestor of the scanned commit `0c1d989`. No config edit.
- D-2 The §3.8 fixture edit applied as the two mechanical replacements only (counts 26 / 6 / 4), script `runs/change-25/output/fixture-transform.mjs`.
- D-3 The render gallery surfaces are drawn to the owner's picture (framed panel for the summary tiles; content-width links for the menu). The picture is the spec. This corrects the drawn screens; the kit's behaviour is unchanged by it.
- D-4 `HIDDEN_BOX_PX` names the 1 px threshold in `Link.tsx`; `display: contents` boxes are excluded from the hidden-box rule.
- D-5 Version 0.16.0 → 0.16.1 (patch). No dependency change.
- D-6 The unit wraps only when it does not fit (approved D-7). The picture's wrap is reproduced by the framed panel, not by a rule change.

### Outcome
Built. Suite 1268/1268; typecheck clean; ratchet PASS; mutation battery 20/20 red; real-browser proof 11/11. **Gap accepted by the owner:** the DC + CRM render re-check (CR-025 F1, CR-026 F4) is not run, because the sandbox refused the approval-gated copy and clone. See the owner ruling below. Archive `runs/change-25/`.

## DECISION — CR-DESIGN-SYSTEM-027 — run the DC + CRM render re-check before shipping, or accept the gap (owner ruling: accept the gap)

### What was asked
The approved plan (§3.4) requires the DC and CRM render re-check, so each app's own tests, build and screens are proved against the new kit before the change ships. This unattended session could not fetch or copy the two apps.

### Options (decision card: `runs/current/decisions-pending/CR-DESIGN-SYSTEM-027.md`)
1. Approve the re-check now. The change is finished and pushed after it passes. **Recommended.**
2. Accept the gap. Ship now; the re-check becomes the first job of the next change.

### Status
**Owner ruling: option 2 — "Accept the gap".** DC and CRM don't use `StatTile` or the link loading circle, and both stay on the older kit version until their own update change. The re-check is not run in this change.
