# CR-DESIGN-SYSTEM-031 — independent acceptance tests (notes)

Written from the approved plan (`CR-DESIGN-SYSTEM-031.md`, candidate 1: replace the two frozen source copies with frozen recorded output). No build code was read or existed. These tests are locked: the builder makes them pass and does not edit them.

## Acceptance criteria as derived from the plan

The plan has no numbered AC list, so these are taken from its steps, its "Proof the builder must produce" section and its additive section:

| AC | What the owner was promised (plan reference) |
|---|---|
| AC-1 | The header recording `tests/components/fixtures/document-header-bb6c22e-html.ts` holds all 90 shapes, keyed `n{ni}-d{di}-e{ei}`. Each entry is a normalised client `innerHTML`. The file opens with the capture note (§2 step 3; step 5 key-count) |
| AC-2 | The paging-bar recording `tests/fixtures/table-pagination-6a25c8d-html.ts` holds all 84 base shapes as `{ server, client }`, plus one `listbox`. The file opens with the capture note (§2 step 3) |
| AC-3 | Today's `DocumentHeader`, with `linked` absent, undefined or null, draws exactly the recorded markup for every shape (§2 step 5; "nothing staff see changes") |
| AC-4 | Today's `TablePagination` draws exactly the recorded server and client markup for each of the 5 "no labels" shapes. That is 420 comparisons, plus the opened listbox (§2 step 6) |
| AC-5 | The recordings are truly frozen: a one-class change in the shared `Input` or `Button` turns the proof red. This is the plan's mutation proof (c), "the point of the change" |
| AC-6 | Both frozen source copies are deleted. Nothing imports them, including the temporary faithfulness spec. Both byte-identity specs now read the recordings (§2 steps 5–7) |
| AC-7 | Rule sites marked `leave`: every shipped helper is still defined in `src/` (Rule sites table) |
| AC-8 | The design baseline is lowered: the 8 `copies:*` keys are gone or 0, and `open:RC-02` is 0 (§2 step 8) |
| AC-9 | Additive: no export, published-file or consumer-reachable surface moves (Additive / consumer proof) |

## Test → criterion

| File | Test | Proves |
|---|---|---|
| `tests/components/cr-design-system-031-recorded-output.test.tsx` | AC-1 the recording holds exactly the 90 shapes … none missing, none extra | AC-1 (and the plan's key-count guard) |
| same | AC-1 every recorded shape is a whole header (the `<dl>` is the root) with its ids already normalised | AC-1 |
| same | AC-3 `n{ni}-d{di}-e{ei}`: without `linked` (absent / undefined / null) the header is byte-identical to the recording (90 tests, 270 renders) | AC-3 |
| same | AC-2 the recording holds the 84 base shapes …, each with server and client markup | AC-2 |
| same | AC-2 the recording holds exactly one opened 'Rows per page' listbox, ids normalised | AC-2 |
| same | AC-4 without `labels` (…) server markup AND client DOM equal the recording — 420 comparisons. Also checks that live and recorded shapes match one for one | AC-4 |
| same | AC-4 the opened 'Rows per page' listbox … is exactly the recorded one | AC-4 |
| `tests/components/cr-design-system-031-recording-catches-primitive-change.test.tsx` | AC-5 `{key}`: with one class changed in Input, this shape no longer matches / still matches the recording (90 tests). The 54 shapes that draw the kit `Input` (editable number or editable date) must differ. The other 36 must still be equal, so the check is precise and not just noisy | AC-5 (mutation proof c, Input) |
| same | AC-5 with one class changed in Button, none of the 84 live shapes (server or client) matches any recorded one | AC-5 (mutation proof c, Button) |
| `tests/lib/cr-design-system-031-frozen-copies-retired.test.ts` | AC-6 the two frozen source copies are deleted | AC-6 |
| same | AC-6 no file in tests/ or src/ still imports either retired copy (the temporary faithfulness spec is gone too) | AC-6, plan step 4/7 |
| same | AC-6 the header / paging-bar byte-identity spec now reads the recording | AC-6, steps 5–6 |
| same | AC-1/AC-2 `<recording>` exists; opens with the capture note (captured, sha, CR-DESIGN-SYSTEM-031, never edit by hand) | AC-1, AC-2 |
| same | AC-5 `<recording>` is pure data: it imports nothing | AC-5 (the structural half: nothing live can move it) |
| same | AC-1/AC-2 the shared shapes module `<path>` exists | §2 steps 1–2 |
| same | AC-8 `copies:<helper>` is no longer counted (×8); AC-8 open:RC-02 is 0 | AC-8 |
| same | AC-7 the shipped `<helper>()` is still defined under src/ (×8) | AC-7 / Rule sites `leave` rows |
| same | AC-9 published files still src only, every export entry unchanged; AC-9 no recording or shapes module under src/ | AC-9 |

## How the tests find the recordings (for the builder)

- The two recording modules are loaded by a runtime relative path (`await import(spec)`), so these files typecheck before the modules exist. They do not depend on what you name the exports:
  - **Header:** exactly one exported `Record<string, string>` whose keys are `n{ni}-d{di}-e{ei}`, with ni 0–5, di 0–4 and ei 0–2, in the existing matrix order of `NUMBERS` / `DATES` / `EXTRAS`.
  - **Paging bar:** every `{ server: string, client: string }` value found directly inside an exported object (84 in total), plus one string under a key or export whose name contains `listbox`.
- Normalisation must be exactly today's helpers: `normalised()` for the header and `normaliseIds()` for the paging bar. `server` is the raw `renderToString` output.
- The data files must contain no `import`, `require` or re-export. The `*-shapes.tsx` modules may import whatever they need.
- The mutation file mocks `src/components/Input` and `src/components/Button` with a wrapper that appends the class `cr031-mutated`. Nothing in `src/` needs to change for this.

## What could not be tested, and why

- **`git diff --stat origin/main -- src package.json` is empty.** A test cannot see git. AC-3, AC-4, AC-7 and AC-9 cover what a consumer would see; the zero-byte claim stays a builder evidence item.
- **Mutation proofs (a) and (b), editing live `DocumentHeader.tsx` / `TablePagination.tsx`.** The existing and edited byte-identity specs, plus AC-3 and AC-4 here, already go red on any change to the live components. Editing `src/` from a test is not possible.
- **The temporary faithfulness spec (step 4) passing before deletion.** It lives only in commit 1, so it is a builder evidence item. AC-3 and AC-4 give the end-state equivalent: today's components equal the recording, and today's components are proven equal to the old copies at `96fdf08`.
- **The read-only DC grep for `frozen-bb6c22e|at-6a25c8d`.** The sibling copy is not in CI. AC-9 checks the structural reason instead: nothing under `src/`, the only published path, carries those names.
- **The ExportButton / Link frozen fixtures being left in place (carried debt).** Deliberately not asserted. A locked "must still exist" test would block the later monthly clean-up the plan schedules for them.
- **The other baseline counts not rising, and `unparseable` moving.** CI's Design Ratchet job already enforces "no count higher". The plan says the builder reports what moved in `unparseable` and does not guess, so no figure is asserted.
- **Test count before and after, and `tsc` clean.** These are builder run evidence, not observable behaviour.
