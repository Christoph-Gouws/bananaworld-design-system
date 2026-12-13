# CR-DESIGN-SYSTEM-031 — Monthly clean-up (CLEANUP-DESIGN-SYSTEM-2026-11): retire the two frozen source copies

Checked `quality/design-baseline.json` on this branch (off `96fdf08`) and grepped every definition: still 8 `copies:*` counts, all eight from `tests/components/fixtures/DocumentHeader.frozen-bb6c22e.tsx` and `tests/fixtures/TablePagination.at-6a25c8d.tsx`, both still imported by a live test. The problem is still there.

<!-- OWNER-BRIEF-START -->
**What this is.** This is the monthly tidy-up of the shared screen kit. Nothing that staff see will change in any app.

**The top three candidates:**
1. **Swap two old copies we keep for checking.** We keep frozen old copies of two screen parts: the top band of a document and the page-turning bar on lists. They exist so we can prove nothing moved. But they borrow today's buttons and boxes, so a change to a button would slip past them unnoticed. I'd replace them with a saved record of exactly what those parts drew, the method we already use on newer parts. This clears every duplicate the monthly scan flagged. **I recommend this one.** It's safe, it makes our checks stronger, and the apps aren't touched at all.
2. Break the document top band into smaller pieces. It's the largest busy part, but the work is bigger and the warehouse app depends on it every day.
3. Tidy the kit's main list of contents. It's one line over the size limit, so the gain is small.

**Please decide:** confirm option 1, or pick 2 or 3.

**Not included:** two similar older copies the scan didn't flag. I'll note them for a later month.

**Risks:** none for staff. If the saved record were captured wrongly, a check could pass when it shouldn't. The build proves the record matches the old copies before it deletes them.
<!-- OWNER-BRIEF-END -->

---

## 1. Candidates considered (checked against the code, not just the scan)

| # | Candidate | What the code shows today | Verdict |
|---|---|---|---|
| 1 | **The 8 "duplicated helpers"** (`HeaderSlot`, `DocumentDateSlot`, `UndoDate`, `dateBorder`, `slotMood`, `moodBorder`, `DocumentNumberSlot`, `positionLabel`) | Every second copy lives in a **test fixture**: a frozen source copy of `DocumentHeader.tsx` @ `bb6c22e` (CR-023) and of `TablePagination.tsx` @ `6a25c8d` (CR-024). They are not a live inconsistency, because no consumer can import them. They **do** carry a real weakness, though: they import **today's** `Input`, `Button`, `Select*`, `cn`, `describeDocumentDate`, `tablePageRange` (fixture lines `DocumentHeader.frozen-bb6c22e.tsx:54,63`, `TablePagination.at-6a25c8d.tsx:11-26`). A change to `Button` or `Input` therefore moves BOTH sides of the byte-identity proof at once, and the proof cannot see it. The later precedent (CR-034 `app-shell-034-frozen.ts`, CR-035 `stat-tile-035-frozen.ts`) records frozen **HTML strings** instead, and those are truly frozen. | **Recommended.** It clears all 8 `copies:*` keys and `open:RC-02` 8→0, makes two proofs strictly stronger, and touches zero `src/` bytes. |
| 2 | `src/components/DocumentHeader.tsx` (619 lines, hotspot, RC-05) | The size is genuine. Splitting it means moving the private slot functions into sibling files. It is shipped code that DC renders on every document screen. The proof would be the very frozen copy candidate 1 retires (better done after 1). | Second choice. More risk, and it is better sequenced after #1. |
| 3 | `src/components/index.ts` (301 lines, 15 commits/90 d, RC-05) | A barrel of re-exports. It is 1 line over and grows by design with every new component. Splitting it risks the export surface (lane rule) for no behavioural gain. A `QUALITY-JUSTIFY RC-05` would be the honest outcome. | Third. The gain is low. |

`Combobox.tsx` (418 lines, 1 commit/90 d) is not a hotspot in practice. The 5 `QUALITY-JUSTIFY` waivers (`DataTableToolbar.tsx:40,126`, `GridFilterRow.tsx:39`, `Table.tsx:39`, `table-controls.ts:35`) are all in files outside the hotspot list. None needs a second look this month.

**The copies do not disagree.** In each pair, the fixture copy is the earlier version of the live one. Their rendered output is proved equal today by `DocumentHeader.linked.test.tsx:80-94` (90 shapes × 3 `linked`-absent variants) and `TablePagination.labels.test.tsx:76-126` (420 comparisons + the opened listbox). Any textual drift is the intended `linked` / `labels` addition. So there is no behaviour choice for the owner to make, only the pick among candidates.

## 2. The plan (candidate 1)

**Goal.** Replace the two frozen *source* copies with frozen *recorded output* (the CR-034/035 pattern). Prove the recording is faithful **before** deleting the copies. Then lower the design baseline.

### Step 1: record, and prove the recording (commit 1)
1. New `tests/components/fixtures/document-header-bb6c22e-shapes.tsx`. It holds the matrix now inline in `DocumentHeader.linked.test.tsx:19-62` (`ORIGIN`, `NUMBERS`, `DATES`, `EXTRAS`, `LINKED_ABSENT`), a stable key per shape (`n{ni}-d{di}-e{ei}`), and the `normalised()` / `markup()` helpers. Capture and check share this one module (the `app-shell-034-render.tsx` precedent), so they can never drift apart.
2. New `tests/fixtures/table-pagination-6a25c8d-shapes.tsx`. It holds `CELLS`, `PLACEMENTS`, `pageSizes`/`className` variants, `normaliseIds`, a stable key per base shape, and the listbox props.
3. Generate the recorded data **from the existing frozen copies** (a one-off capture run, the way CR-034/035 captured theirs):
   - `tests/components/fixtures/document-header-bb6c22e-html.ts`: `Record<key, string>`, 90 entries (client `innerHTML`, id-normalised).
   - `tests/fixtures/table-pagination-6a25c8d-html.ts`: for each of the 84 base shapes, `{ server: renderToString, client: normalised innerHTML }`, plus `listbox`, the normalised opened-listbox `outerHTML` for `{page:2,pageSize:25,totalCount:312}`.
   - Header comment on each: "captured from the frozen copy at <sha>, CR-DESIGN-SYSTEM-031. Never edit by hand."
4. **Faithfulness check, run in this commit only:** a temporary spec asserts `frozenCopy(shape) === RECORDED[key]` for every key, in both directions (no missing or extra key). It must pass green, and its output is kept in evidence. The spec is then removed in step 2 together with the copies it reads.

### Step 2: switch over, delete, lock in (commit 2)
5. `DocumentHeader.linked.test.tsx`: the byte-identity block compares `markup(<DocumentHeader … {...linked}/>)` with `RECORDED[key]`. Same loops and the same `it` titles/count. The `FrozenHeader` import goes. A key-count assertion (`Object.keys(RECORDED).length === 90`) stops the matrix from silently shrinking.
6. `TablePagination.labels.test.tsx`: the matrix compares the live `renderToString` and client DOM against `RECORDED[key].server/.client`. The listbox test compares against `RECORDED.listbox`. The `compared` count stays `CELLS.length*3*2*2*LABEL_SHAPES.length` (420). The `TablePaginationAt6a25c8d` import goes.
7. Delete `tests/components/fixtures/DocumentHeader.frozen-bb6c22e.tsx` and `tests/fixtures/TablePagination.at-6a25c8d.tsx`.
8. `node scripts/quality/design-ratchet.mjs --update`. Expected: the 8 `copies:*` keys are dropped and `open:RC-02` goes 8 → 0. `unparseable` may also fall if either fixture was one of the 2; the builder reports what actually moved and does not guess here.

### Proof the builder must produce
- Full suite green (`--pool=threads --maxWorkers=2 --testTimeout=60000`), with the test count stated before and after. The count stays the same except for the removed temporary faithfulness spec.
- `tsc` clean. `design-ratchet.mjs --changed-since origin/main` PASS, with the lowered baseline committed.
- **Mutation proof (not committed):** (a) change one class in live `DocumentHeader.tsx` → the header proof goes red; (b) same in live `TablePagination.tsx` → red; (c) change one class in `src/components/Input.tsx`, or `Button.tsx` → the new proof goes **red**, where the old frozen-copy proof would have stayed green. (c) is the point of the change and must be shown.
- `git diff --stat origin/main -- src package.json` is **empty**.

### Additive / consumer proof
No `src/` byte, no export, no default and no `package.json` field changes. There is no version bump and no changelog entry (CR-017 precedent: "no kit change"). The callers checked are DC, CRM, RMS, org-admin and packhouse. None of them can import `tests/`: `package.json` `exports` and the barrels expose only `src/`. So every existing caller is unaffected by construction. The builder confirms this by grepping the read-only DC copy for `frozen-bb6c22e|at-6a25c8d` (expect none). No consumer pin moves.

### Files expected to touch
| File | Action |
|---|---|
| `tests/components/fixtures/document-header-bb6c22e-shapes.tsx` | new |
| `tests/components/fixtures/document-header-bb6c22e-html.ts` | new (generated data) |
| `tests/fixtures/table-pagination-6a25c8d-shapes.tsx` | new |
| `tests/fixtures/table-pagination-6a25c8d-html.ts` | new (generated data) |
| `tests/components/DocumentHeader.linked.test.tsx` | edit |
| `tests/components/TablePagination.labels.test.tsx` | edit |
| `tests/components/fixtures/DocumentHeader.frozen-bb6c22e.tsx` | delete |
| `tests/fixtures/TablePagination.at-6a25c8d.tsx` | delete |
| `quality/design-baseline.json` | lowered by `--update` only |

### Debt carried (goes to `runs/change-NN/technical-debt.md` at build)
- `tests/components/fixtures/ExportButton.frozen-1fefb6c.tsx` and `tests/components/fixtures/Link.frozen-820c980.tsx` have the same weakness (they import live internals) but are not counted by the sensor. They are candidates for a later monthly clean-up, using the same method.
- Candidates #2 and #3 above.

### Open questions
None technical. The owner's pick among the three candidates is the only decision.

## Cross-app intersection map
**None.** The change touches only `tests/` and the design baseline. No shared record, no handoff, and no export surface are involved. No consumer reads or writes anything this changes. The project has no `governance/CROSS_SYSTEM_CHANGE_REGISTER.md` (standing item, handover #14), and there is nothing to record.

## Rule sites
No business rule changes.

The monthly-review rules still require every copy of each flagged helper to be listed:

| Helper | Site | Action | Reason |
|---|---|---|---|
| `HeaderSlot` | `src/components/DocumentHeader.tsx:387` | leave | the shipped component |
| `HeaderSlot` | `tests/components/fixtures/DocumentHeader.frozen-bb6c22e.tsx:353` | **change** (file deleted) | replaced by recorded HTML |
| `DocumentDateSlot` | `src/components/DocumentHeader.tsx:436` | leave | shipped |
| `DocumentDateSlot` | `tests/components/fixtures/DocumentHeader.frozen-bb6c22e.tsx:402` | **change** (deleted) | as above |
| `UndoDate` | `src/components/DocumentHeader.tsx:497` | leave | shipped |
| `UndoDate` | `tests/components/fixtures/DocumentHeader.frozen-bb6c22e.tsx:463` | **change** (deleted) | as above |
| `dateBorder` | `src/components/DocumentHeader.tsx:511` | leave | shipped |
| `dateBorder` | `tests/components/fixtures/DocumentHeader.frozen-bb6c22e.tsx:477` | **change** (deleted) | as above |
| `slotMood` | `src/components/DocumentHeader.tsx:523` | leave | shipped |
| `slotMood` | `tests/components/fixtures/DocumentHeader.frozen-bb6c22e.tsx:489` | **change** (deleted) | as above |
| `moodBorder` | `src/components/DocumentHeader.tsx:532` | leave | shipped |
| `moodBorder` | `tests/components/fixtures/DocumentHeader.frozen-bb6c22e.tsx:498` | **change** (deleted) | as above |
| `DocumentNumberSlot` | `src/components/DocumentHeader.tsx:539` | leave | shipped |
| `DocumentNumberSlot` | `tests/components/fixtures/DocumentHeader.frozen-bb6c22e.tsx:505` | **change** (deleted) | as above |
| `positionLabel` | `src/components/TablePagination.tsx:236` | leave | shipped |
| `positionLabel` | `tests/fixtures/TablePagination.at-6a25c8d.tsx:125` | **change** (deleted) | as above |
| (importer) | `tests/components/DocumentHeader.linked.test.tsx:11` | **change** | switches to recorded HTML |
| (importer) | `tests/components/TablePagination.labels.test.tsx:16` | **change** | switches to recorded HTML |
| (similar) | `tests/components/fixtures/ExportButton.frozen-1fefb6c.tsx`, `Link.frozen-820c980.tsx` | leave | not flagged; carried as debt |

The copies do not disagree in behaviour. The passing byte-identity specs prove that each pair renders the same output today.

Search terms used (excluding `runs/`): `function (dateBorder|DocumentDateSlot|DocumentNumberSlot|HeaderSlot|moodBorder|positionLabel|slotMood|UndoDate)\b`, `frozen-bb6c22e|at-6a25c8d`, `FROZEN|frozen` under `tests/`, `QUALITY-JUSTIFY` under `src/` and `tests/`.

## Design data map
Not UI-bearing: nothing an operator reads or picks changes, and no mockups are drawn.

## Elements with no source
None.
