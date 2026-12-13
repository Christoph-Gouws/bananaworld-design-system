# Stage 04 — test results — CR-DESIGN-SYSTEM-031

Final tree: commit `14b7c07` (on `change/cr-design-system-031`, off `origin/main` 96fdf08). Command: `pnpm vitest run --pool=threads --maxWorkers=2 --testTimeout=60000`.

## Commands and counts

| Check | Before any build (ef15c67, locked tests only) | Final tree (14b7c07) |
|---|---|---|
| `pnpm vitest run` (full suite) | 52 files: 3 failed (the locked files), 49 passed. Tests: 21 failed, 1022 passed, 187 skipped (the locked recording specs could not load their recordings in `beforeAll`, so their tests were skipped) | **52 of 52 files pass. 1231 of 1231 tests pass, 0 failed, 0 skipped** |
| `pnpm typecheck` (`tsc --noEmit`) | clean | clean |
| `tsc --noEmit --noUnusedLocals --noUnusedParameters` | not run before | clean across the project |
| `node scripts/quality/design-ratchet.mjs --changed-since origin/main` | PASS (19 counts) | **PASS** — no count higher than the baseline (11 counts); no over-the-line function grew |
| `node scripts/quality/design-ratchet.mjs --update` | — | lowered 9 counts: `copies:DocumentDateSlot`, `copies:DocumentNumberSlot`, `copies:HeaderSlot`, `copies:UndoDate`, `copies:dateBorder`, `copies:moodBorder`, `copies:positionLabel`, `copies:slotMood` (2 → 0 each), `open:RC-02` (8 → 0) |
| `pnpm audit:deps` (`pnpm audit --prod --audit-level=high`) | not run | 3 moderate advisories, 0 high. The gate threshold is high, so it passes. No dependency changed. |
| `pnpm format:check` | not run | fails on 85 `src/` files. **Pre-existing and out of scope**: `src/` is byte-identical to `origin/main`, so the result is the same there (see known-issues K-4). |
| `pnpm lint` | — | no `lint` script exists in `package.json`; not run (K-5). |

## Acceptance criteria (from the locked tests, verdict per criterion)

| # | Criterion | Verdict | Evidence |
|---|---|---|---|
| AC-1 | The header recording holds exactly the 90 shapes (6 numbers × 5 dates × 3 extras), whole `<dl>` headers, ids normalised | **MET** | `cr-design-system-031-recorded-output.test.tsx` AC-1 ×2 green; `DocumentHeader.linked.test.tsx` key-count assertion green |
| AC-2 | The paging recording holds the 84 base shapes (server and client whole `<nav>`), plus exactly one opened listbox | **MET** | `recorded-output` AC-2 ×2 green |
| AC-3 | Without `linked` (absent / undefined / null) the live header is byte-identical to the recording, for every shape | **MET** | `recorded-output` AC-3 (90 cases) green; `DocumentHeader.linked.test.tsx` byte-identical block (30 `it`s, each over 3 extras × 3 linked variants) green |
| AC-4 | Without `labels`, live paging server markup and client DOM equal the recording across 420 comparisons; the opened listbox equals the recorded one | **MET** | `recorded-output` AC-4 green; `TablePagination.labels.test.tsx` byte-identical block (420, asserted) and listbox test green |
| AC-5 | The recordings are pure data (no imports); a one-class change in `Input` or `Button` turns the proofs red where they draw it | **MET** | purity tests green; `recording-catches-primitive-change` (mock-based) green; real-code mutation runs recorded below |
| AC-6 | Both frozen copies are deleted; no file in `tests/` or `src/` imports them; both specs read the recordings | **MET** | `frozen-copies-retired.test.ts` AC-6 ×4 green |
| AC-7 | The shipped helpers are still defined under `src/` (rule sites marked *leave*) | **MET** | `frozen-copies-retired` AC-7 ×9 green |
| AC-8 | `copies:*` for the eight helpers is 0 and `open:RC-02` is 0 in the baseline | **MET** | `frozen-copies-retired` AC-8 ×9 green; `quality/design-baseline.json` diff |
| AC-9 | Nothing a consumer imports moved: `package.json` `files` and `exports` unchanged; no recording or shapes module under `src/` | **MET** | `frozen-copies-retired` AC-9 ×2 green; `git diff --stat origin/main -- src package.json` is empty |

## Plan proofs (CR-DESIGN-SYSTEM-031 plan, "Proof the builder must produce")

| Proof | Verdict | Detail |
|---|---|---|
| Full suite green, test count stated before and after | **MET** | 1231/1231 final. Before: 1022 passed, 21 failed, 187 skipped (locked files). The count rose by 1 because of the 90-key assertion the plan asked for; the temporary faithfulness spec was removed as planned. |
| `tsc` clean; ratchet PASS with the lowered baseline committed | **MET** | see table above; baseline in commit `14b7c07` |
| Mutation (a): one class changed in live `DocumentHeader.tsx` → header proof red | **MET** | Changed `rounded-lg` → `rounded-xl` on the `<dl>` root. `recorded-output` AC-3 cases failed, e.g. `n0-d0-e0`, `n0-d3-e0`, `n0-d1-e1` (the run listed at least 12 failing header shapes; the total was not captured). Reverted with `git checkout`. |
| Mutation (b): one class changed in live `TablePagination.tsx` → paging proof red | **MET** | Changed the status `text-fg-muted` → `text-fg`. 2 tests failed (`recorded-output` AC-4 and `TablePagination.labels` byte-identical). Reverted. |
| Mutation (c): one class changed in `Input.tsx` or `Button.tsx` → the new proof red, where the old frozen-copy proof would have stayed green | **MET (Button)** | Changed `Button.tsx` `rounded-md` → `rounded-lg`. `recorded-output` AC-4 failed (`page 1/size 25/total 312/top/undefined/undefined is not in the recording`) and `TablePagination.labels` byte-identical failed. The old frozen copy imported the live `Button` (`git show 96fdf08:tests/fixtures/TablePagination.at-6a25c8d.tsx` line 19), so its proof could not see this change. `Input` was not changed in a real run; the locked `recording-catches` AC-5 covers `Input` by mock and is green. Reverted. |
| `git diff --stat origin/main -- src package.json` is empty | **MET** | verified (empty output) |
| Additive / consumer proof | **MET** | No `src/` byte, export, default, or `package.json` field changed. The read-only DC copy: `src/` and `package.json` contain no reference to `frozen-bb6c22e` or `at-6a25c8d` (see known-issues K-3 for the narrowed search). No consumer pin moved. |

## Manual verification

**N/A — not UI-bearing.** The approved layout is `n/a (not UI-bearing)`. No control, column, screen, panel, badge or message changed. The rendered markup of the header and the paging bar is byte-identical before and after (proved above), so there is nothing new to see in a browser. No manual steps are owed.

## QA verdict

Overall QA verdict: PASS
